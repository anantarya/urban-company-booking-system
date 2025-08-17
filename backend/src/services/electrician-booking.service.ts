import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { BookingServiceInterface, SlotFilters, BookingValidationResult } from './booking-service.interface';
import { Slot } from '../entities/slot.entity';
import { User } from '../entities/user.entity';
import { ServiceType } from '../entities/service-provider.entity';

@Injectable()
export class ElectricianBookingService extends BookingServiceInterface {
  constructor(
    @InjectRepository(Slot)
    private slotRepository: Repository<Slot>,
  ) {
    super();
  }

  calculatePrice(duration: number, baseRate: number): number {
    // Electricians have a minimum 2-hour charge
    const billableDuration = Math.max(duration, 2);
    
    // Emergency hours (6 PM - 8 AM) have 50% surcharge
    const now = new Date();
    const hour = now.getHours();
    const isEmergencyHours = hour >= 18 || hour <= 8;
    
    const surchargeMultiplier = isEmergencyHours ? 1.5 : 1.0;
    
    return billableDuration * baseRate * surchargeMultiplier;
  }

  async validateBookingRules(slot: Slot, customer: User): Promise<BookingValidationResult> {
    const errors: string[] = [];
    const now = new Date();
    
    // Must book at least 2 hours in advance
    const hoursUntilSlot = (slot.startTime.getTime() - now.getTime()) / (1000 * 60 * 60);
    if (hoursUntilSlot < 2) {
      errors.push('Electrician services require at least 2 hours advance booking');
    }
    
    // Minimum duration is 2 hours
    const slotDuration = slot.duration;
    if (slotDuration < 2) {
      errors.push('Electrician services require minimum 2-hour booking');
    }
    
    // Maximum 8 hours per day
    if (slotDuration > 8) {
      errors.push('Electrician services limited to maximum 8 hours per booking');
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
      .andWhere('provider.serviceType = :serviceType', { serviceType: ServiceType.ELECTRICIAN })
      .andWhere('provider.isActive = :isActive', { isActive: true });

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

    // Sort by price and rating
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
      minDuration: 2, // 2 hours minimum
      maxDuration: 8, // 8 hours maximum
      advanceBookingHours: 2, // 2 hours in advance
      cancellationPolicyHours: 4, // 4 hours before start
    };
  }

  getEstimatedDuration(serviceDetails?: any): number {
    // Default 3 hours for electrical work
    // In a real app, this could be based on service details
    return serviceDetails?.complexity === 'simple' ? 2 : 
           serviceDetails?.complexity === 'complex' ? 6 : 3;
  }
}
