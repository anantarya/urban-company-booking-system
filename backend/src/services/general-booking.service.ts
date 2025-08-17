import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { BookingServiceInterface, SlotFilters, BookingValidationResult } from './booking-service.interface';
import { Slot } from '../entities/slot.entity';
import { User } from '../entities/user.entity';

@Injectable()
export class GeneralBookingService extends BookingServiceInterface {
  constructor(
    @InjectRepository(Slot)
    private slotRepository: Repository<Slot>,
  ) {
    super();
  }

  calculatePrice(duration: number, baseRate: number): number {
    // Standard hourly rate calculation
    return duration * baseRate;
  }

  async validateBookingRules(slot: Slot, customer: User): Promise<BookingValidationResult> {
    const errors: string[] = [];
    const now = new Date();
    
    // Must book at least 1 hour in advance
    const hoursUntilSlot = (slot.startTime.getTime() - now.getTime()) / (1000 * 60 * 60);
    if (hoursUntilSlot < 1) {
      errors.push('Services require at least 1 hour advance booking');
    }
    
    // Minimum duration is 1 hour
    const slotDuration = slot.duration;
    if (slotDuration < 1) {
      errors.push('Services require minimum 1-hour booking');
    }
    
    // Maximum 10 hours per day
    if (slotDuration > 10) {
      errors.push('Services limited to maximum 10 hours per booking');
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
      .andWhere('provider.isActive = :isActive', { isActive: true });

    // Apply service type filter if specified
    if (filters.serviceType) {
      queryBuilder.andWhere('provider.serviceType = :serviceType', { 
        serviceType: filters.serviceType 
      });
    }

    // Apply other filters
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

    // Standard sorting
    queryBuilder
      .orderBy('provider.rating', 'DESC')
      .addOrderBy('slot.price', 'ASC')
      .addOrderBy('slot.startTime', 'ASC');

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
      minDuration: 1, // 1 hour minimum
      maxDuration: 10, // 10 hours maximum
      advanceBookingHours: 1, // 1 hour in advance
      cancellationPolicyHours: 2, // 2 hours before start
    };
  }

  getEstimatedDuration(serviceDetails?: any): number {
    // Default 2 hours for general services
    return serviceDetails?.estimatedHours || 2;
  }
}
