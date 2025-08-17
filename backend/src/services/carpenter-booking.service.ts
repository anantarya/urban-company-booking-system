import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { BookingServiceInterface, SlotFilters, BookingValidationResult } from './booking-service.interface';
import { Slot } from '../entities/slot.entity';
import { User } from '../entities/user.entity';
import { ServiceType } from '../entities/service-provider.entity';

@Injectable()
export class CarpenterBookingService extends BookingServiceInterface {
  constructor(
    @InjectRepository(Slot)
    private slotRepository: Repository<Slot>,
  ) {
    super();
  }

  calculatePrice(duration: number, baseRate: number): number {
    // Carpenters have a minimum 3-hour charge
    const billableDuration = Math.max(duration, 3);
    
    // Weekend work has 25% surcharge
    const now = new Date();
    const dayOfWeek = now.getDay();
    const isWeekend = dayOfWeek === 0 || dayOfWeek === 6; // Sunday or Saturday
    
    const surchargeMultiplier = isWeekend ? 1.25 : 1.0;
    
    // Bulk discount for long projects (>6 hours)
    const bulkDiscount = billableDuration > 6 ? 0.9 : 1.0;
    
    return billableDuration * baseRate * surchargeMultiplier * bulkDiscount;
  }

  async validateBookingRules(slot: Slot, customer: User): Promise<BookingValidationResult> {
    const errors: string[] = [];
    const now = new Date();
    
    // Must book at least 24 hours in advance for carpentry
    const hoursUntilSlot = (slot.startTime.getTime() - now.getTime()) / (1000 * 60 * 60);
    if (hoursUntilSlot < 24) {
      errors.push('Carpentry services require at least 24 hours advance booking');
    }
    
    // Minimum duration is 3 hours
    const slotDuration = slot.duration;
    if (slotDuration < 3) {
      errors.push('Carpentry services require minimum 3-hour booking');
    }
    
    // Maximum 12 hours per day
    if (slotDuration > 12) {
      errors.push('Carpentry services limited to maximum 12 hours per booking');
    }
    
    // No night work (before 7 AM or after 7 PM)
    const startHour = slot.startTime.getHours();
    const endHour = slot.endTime.getHours();
    if (startHour < 7 || endHour > 19) {
      errors.push('Carpentry services only available between 7 AM and 7 PM');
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
      .andWhere('provider.serviceType = :serviceType', { serviceType: ServiceType.CARPENTER })
      .andWhere('provider.isActive = :isActive', { isActive: true })
      .andWhere('EXTRACT(HOUR FROM slot.startTime) >= :minHour', { minHour: 7 })
      .andWhere('EXTRACT(HOUR FROM slot.endTime) <= :maxHour', { maxHour: 19 });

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

    // Sort by rating first, then by price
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
      minDuration: 3, // 3 hours minimum
      maxDuration: 12, // 12 hours maximum
      advanceBookingHours: 24, // 24 hours in advance
      cancellationPolicyHours: 12, // 12 hours before start
    };
  }

  getEstimatedDuration(serviceDetails?: any): number {
    // Default 4 hours for carpentry work
    // Complex projects take longer
    return serviceDetails?.projectType === 'repair' ? 3 : 
           serviceDetails?.projectType === 'installation' ? 6 : 
           serviceDetails?.projectType === 'custom' ? 8 : 4;
  }
}
