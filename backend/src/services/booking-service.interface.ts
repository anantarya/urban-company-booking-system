import { Slot } from '../entities/slot.entity';
import { User } from '../entities/user.entity';

export interface SlotFilters {
  serviceType?: string;
  startDate?: Date;
  endDate?: Date;
  minPrice?: number;
  maxPrice?: number;
  minRating?: number;
  location?: string;
  limit?: number;
  offset?: number;
}

export interface BookingValidationResult {
  isValid: boolean;
  errors: string[];
}

export abstract class BookingServiceInterface {
  /**
   * Calculate the price for a booking based on duration and base rate
   * Each service type can have different pricing rules
   */
  abstract calculatePrice(duration: number, baseRate: number): number;

  /**
   * Validate booking rules specific to the service type
   * e.g., minimum booking duration, advance booking requirements
   */
  abstract validateBookingRules(slot: Slot, customer: User): Promise<BookingValidationResult>;

  /**
   * Get available slots with service-specific filtering and sorting
   */
  abstract getAvailableSlots(filters: SlotFilters): Promise<Slot[]>;

  /**
   * Get service-specific booking requirements or constraints
   */
  abstract getBookingRequirements(): {
    minDuration: number; // in hours
    maxDuration: number; // in hours
    advanceBookingHours: number; // minimum hours in advance
    cancellationPolicyHours: number; // hours before start time
  };

  /**
   * Calculate estimated service completion time
   */
  abstract getEstimatedDuration(serviceDetails?: any): number;
}
