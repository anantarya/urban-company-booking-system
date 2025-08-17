import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { BookingServiceInterface, SlotFilters, BookingValidationResult } from './booking-service.interface';
import { Slot } from '../entities/slot.entity';
import { User } from '../entities/user.entity';
import { ServiceType } from '../entities/service-provider.entity';

@Injectable()
export class CarWasherBookingService extends BookingServiceInterface {
  constructor(
    @InjectRepository(Slot)
    private slotRepository: Repository<Slot>,
  ) {
    super();
  }

  calculatePrice(duration: number, baseRate: number): number {
    // Car wash is typically flat rate, not hourly
    // Different packages: basic (1hr), premium (1.5hr), deluxe (2hr)
    
    let packageMultiplier = 1.0;
    if (duration <= 1) {
      packageMultiplier = 1.0; // Basic wash
    } else if (duration <= 1.5) {
      packageMultiplier = 1.4; // Premium wash
    } else {
      packageMultiplier = 1.8; // Deluxe wash
    }
    
    // Peak hours (8-10 AM, 5-7 PM) have slight premium
    const now = new Date();
    const hour = now.getHours();
    const isPeakHours = (hour >= 8 && hour <= 10) || (hour >= 17 && hour <= 19);
    const peakMultiplier = isPeakHours ? 1.2 : 1.0;
    
    return baseRate * packageMultiplier * peakMultiplier;
  }

  async validateBookingRules(slot: Slot, customer: User): Promise<BookingValidationResult> {
    const errors: string[] = [];
    const now = new Date();
    
    // Can book with just 1 hour advance notice
    const hoursUntilSlot = (slot.startTime.getTime() - now.getTime()) / (1000 * 60 * 60);
    if (hoursUntilSlot < 1) {
      errors.push('Car wash services require at least 1 hour advance booking');
    }
    
    // Duration constraints
    const slotDuration = slot.duration;
    if (slotDuration < 0.5) {
      errors.push('Car wash services require minimum 30 minutes');
    }
    
    if (slotDuration > 3) {
      errors.push('Car wash services limited to maximum 3 hours');
    }
    
    // Operating hours (6 AM - 10 PM)
    const startHour = slot.startTime.getHours();
    const endHour = slot.endTime.getHours();
    if (startHour < 6 || endHour > 22) {
      errors.push('Car wash services only available between 6 AM and 10 PM');
    }
    
    return {
      isValid: errors.length === 0,
      errors,
    };
  }

  async getAvailableSlots(filters: SlotFilters): Promise<Slot[]> {
    const queryBuilder = this.slotRepository
      .createQueryBuilder('slot')
      .leftJoinAndSelect('slot.provider', 'provider')
      .leftJoinAndSelect('provider.user', 'user')
      .where('slot.isAvailable = :isAvailable', { isAvailable: true })
      .andWhere('provider.serviceType = :serviceType', { serviceType: ServiceType.CAR_WASHER })
      .andWhere('provider.isActive = :isActive', { isActive: true })
      .andWhere('EXTRACT(HOUR FROM slot.startTime) >= :minHour', { minHour: 6 })
      .andWhere('EXTRACT(HOUR FROM slot.endTime) <= :maxHour', { maxHour: 22 });

    // Apply filters
    if (filters.startDate) {
      queryBuilder.andWhere('slot.startTime >= :startDate', { startDate: filters.startDate });
    }
    
    if (filters.endDate) {
      queryBuilder.andWhere('slot.endTime <= :endDate', { endDate: filters.endDate });
    }
    
    if (filters.minPrice) {
      queryBuilder.andWhere('slot.price >= :minPrice', { minPrice: filters.minPrice });
    }
    
    if (filters.maxPrice) {
      queryBuilder.andWhere('slot.price <= :maxPrice', { maxPrice: filters.maxPrice });
    }
    
    if (filters.minRating) {
      queryBuilder.andWhere('provider.rating >= :minRating', { minRating: filters.minRating });
    }

    // Sort by earliest available time first (convenience for car wash)
    queryBuilder
      .orderBy('slot.startTime', 'ASC')
      .addOrderBy('provider.rating', 'DESC')
      .addOrderBy('slot.price', 'ASC');

    // Pagination
    if (filters.limit) {
      queryBuilder.limit(filters.limit);
    }
    
    if (filters.offset) {
      queryBuilder.offset(filters.offset);
    }

    return queryBuilder.getMany();
  }

  getBookingRequirements() {
    return {
      minDuration: 0.5, // 30 minutes minimum
      maxDuration: 3, // 3 hours maximum
      advanceBookingHours: 1, // 1 hour in advance
      cancellationPolicyHours: 2, // 2 hours before start
    };
  }

  getEstimatedDuration(serviceDetails?: any): number {
    // Duration based on service package
    return serviceDetails?.package === 'basic' ? 1 : 
           serviceDetails?.package === 'premium' ? 1.5 : 
           serviceDetails?.package === 'deluxe' ? 2 : 1;
  }
}
