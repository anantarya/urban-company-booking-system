import { Injectable, ConflictException, BadRequestException, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { Slot } from '../entities/slot.entity';
import { Booking, BookingStatus } from '../entities/booking.entity';
import { User, UserType } from '../entities/user.entity';
import { ServiceProvider } from '../entities/service-provider.entity';
import { BookingServiceFactory } from './booking-factory.service';
import { SlotFilters } from './booking-service.interface';

export interface BookingResult {
  success: boolean;
  booking?: Booking;
  message: string;
  conflictSlots?: Slot[];
}

export interface BookSlotRequest {
  slotId: string;
  customerId?: string;
  customerInfo: {
    name: string;
    email: string;
    phone?: string;
  };
  serviceDetails?: any;
}

@Injectable()
export class SlotBookingService {
  constructor(
    @InjectRepository(Slot)
    private slotRepository: Repository<Slot>,
    
    @InjectRepository(Booking)
    private bookingRepository: Repository<Booking>,
    
    @InjectRepository(User)
    private userRepository: Repository<User>,
    
    private dataSource: DataSource,
    private bookingServiceFactory: BookingServiceFactory,
  ) {}

  /**
   * Book a slot with proper concurrency control using database transactions
   */
  async bookSlot(request: BookSlotRequest): Promise<BookingResult> {
    const { slotId, customerId, customerInfo, serviceDetails } = request;

    return this.dataSource.transaction(async manager => {
      try {
        // Lock the slot row for update to prevent concurrent bookings
        const slot = await manager.findOne(Slot, {
          where: { id: slotId },
          lock: { mode: 'pessimistic_write' },
          relations: ['provider', 'provider.user'],
        });

        if (!slot) {
          throw new NotFoundException('Slot not found');
        }

        if (!slot.isAvailable) {
          // Get alternative slots
          const alternativeSlots = await this.findAlternativeSlots(slot, manager);
          return {
            success: false,
            message: 'Slot is no longer available',
            conflictSlots: alternativeSlots,
          };
        }

        // Get or create customer
        let customer: User;
        
        if (customerId) {
          // Try to find existing customer
          customer = await manager.findOne(User, {
            where: { id: customerId },
          });
          
          if (!customer) {
            // Customer not found, create new one with provided info
            customer = manager.create(User, {
              name: customerInfo.name,
              email: customerInfo.email,
              phone: customerInfo.phone,
              userType: UserType.CUSTOMER,
            });
            customer = await manager.save(customer);
          }
        } else {
          // No customerId provided, create new customer
          customer = manager.create(User, {
            name: customerInfo.name,
            email: customerInfo.email,
            phone: customerInfo.phone,
            userType: UserType.CUSTOMER,
          });
          customer = await manager.save(customer);
        }

        // Get service-specific booking service
        const bookingService = this.bookingServiceFactory.createBookingService(
          slot.provider.serviceType
        );

        // Validate booking rules
        const validationResult = await bookingService.validateBookingRules(slot, customer);
        if (!validationResult.isValid) {
          throw new BadRequestException(
            `Booking validation failed: ${validationResult.errors.join(', ')}`
          );
        }

        // Calculate final price
        const duration = slot.duration;
        const finalPrice = bookingService.calculatePrice(duration, slot.provider.hourlyRate);

        // Create booking atomically
        const booking = manager.create(Booking, {
          customerId: customer.id,
          slotId,
          status: BookingStatus.PENDING,
          totalAmount: finalPrice,
        });

        const savedBooking = await manager.save(booking);

        // Update slot availability atomically
        await manager.update(Slot, slotId, { isAvailable: false });

        // Reload booking with all relations for response
        const bookingWithRelations = await manager.findOne(Booking, {
          where: { id: savedBooking.id },
          relations: ['customer', 'slot', 'slot.provider', 'slot.provider.user']
        });

        return {
          success: true,
          booking: bookingWithRelations,
          message: 'Slot booked successfully',
        };

      } catch (error) {
        // Transaction will automatically rollback
        console.error('Booking error:', error);
        
        if (error instanceof NotFoundException || 
            error instanceof BadRequestException ||
            error instanceof ConflictException) {
          throw error;
        }
        
        // Log the full error for debugging
        console.error('Unexpected booking error:', {
          message: error.message,
          stack: error.stack,
          name: error.constructor.name
        });
        
        throw new ConflictException(`Failed to book slot: ${error.message}`);
      }
    });
  }

  /**
   * Confirm a pending booking
   */
  async confirmBooking(bookingId: string): Promise<Booking> {
    return this.dataSource.transaction(async manager => {
      const booking = await manager.findOne(Booking, {
        where: { id: bookingId },
        lock: { mode: 'pessimistic_write' },
        relations: ['customer', 'slot', 'slot.provider'],
      });

      if (!booking) {
        throw new NotFoundException('Booking not found');
      }

      if (booking.status !== BookingStatus.PENDING) {
        throw new BadRequestException('Only pending bookings can be confirmed');
      }

      booking.status = BookingStatus.CONFIRMED;
      booking.confirmedAt = new Date();

      return manager.save(booking);
    });
  }

  /**
   * Cancel a booking and release the slot
   */
  async cancelBooking(bookingId: string): Promise<Booking> {
    return this.dataSource.transaction(async manager => {
      const booking = await manager.findOne(Booking, {
        where: { id: bookingId },
        lock: { mode: 'pessimistic_write' },
        relations: ['slot'],
      });

      if (!booking) {
        throw new NotFoundException('Booking not found');
      }

      if (booking.status === BookingStatus.COMPLETED) {
        throw new BadRequestException('Completed bookings cannot be cancelled');
      }

      if (booking.status === BookingStatus.CANCELLED) {
        throw new BadRequestException('Booking is already cancelled');
      }

      // Check cancellation policy
      const now = new Date();
      const hoursUntilSlot = (booking.slot.startTime.getTime() - now.getTime()) / (1000 * 60 * 60);
      
      // Get service-specific cancellation policy
      const bookingService = this.bookingServiceFactory.createBookingService(
        booking.slot.provider.serviceType
      );
      const requirements = bookingService.getBookingRequirements();
      
      if (hoursUntilSlot < requirements.cancellationPolicyHours) {
        throw new BadRequestException(
          `Cancellation requires at least ${requirements.cancellationPolicyHours} hours notice`
        );
      }

      // Update booking status
      booking.status = BookingStatus.CANCELLED;
      booking.cancelledAt = new Date();

      // Release the slot
      await manager.update(Slot, booking.slotId, { isAvailable: true });

      return manager.save(booking);
    });
  }

  /**
   * Get available slots with service-specific filtering
   */
  async getAvailableSlots(filters: SlotFilters) {
    // If service type is specified, use service-specific logic
    if (filters.serviceType) {
      const bookingService = this.bookingServiceFactory.createBookingService(filters.serviceType);
      return bookingService.getAvailableSlots(filters);
    }

    // Otherwise use general service
    const generalService = this.bookingServiceFactory.createBookingService('general');
    return generalService.getAvailableSlots(filters);
  }

  /**
   * Get booking details with related entities
   */
  async getBookingDetails(bookingId: string): Promise<Booking> {
    const booking = await this.bookingRepository.findOne({
      where: { id: bookingId },
      relations: [
        'customer', 
        'slot', 
        'slot.provider', 
        'slot.provider.user'
      ],
    });

    if (!booking) {
      throw new NotFoundException('Booking not found');
    }

    return booking;
  }

  /**
   * Get customer bookings
   */
  async getCustomerBookings(customerId: string, status?: BookingStatus): Promise<Booking[]> {
    const queryBuilder = this.bookingRepository
      .createQueryBuilder('booking')
      .leftJoinAndSelect('booking.slot', 'slot')
      .leftJoinAndSelect('slot.provider', 'provider')
      .leftJoinAndSelect('provider.user', 'user')
      .where('booking.customerId = :customerId', { customerId });

    if (status) {
      queryBuilder.andWhere('booking.status = :status', { status });
    }

    return queryBuilder
      .orderBy('booking.bookedAt', 'DESC')
      .getMany();
  }

  /**
   * Find alternative slots when booking fails
   */
  private async findAlternativeSlots(
    originalSlot: Slot, 
    manager: any, 
    limit: number = 5
  ): Promise<Slot[]> {
    const filters: SlotFilters = {
      serviceType: originalSlot.provider.serviceType,
      startDate: originalSlot.startTime,
      endDate: new Date(originalSlot.startTime.getTime() + 24 * 60 * 60 * 1000), // Next 24 hours
      maxPrice: originalSlot.price * 1.2, // Within 20% of original price
      limit,
    };

    return this.getAvailableSlots(filters);
  }
}
