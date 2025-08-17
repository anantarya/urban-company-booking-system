import { Injectable } from '@nestjs/common';
import { BookingServiceInterface } from './booking-service.interface';
import { ElectricianBookingService } from './electrician-booking.service';
import { CarpenterBookingService } from './carpenter-booking.service';
import { CarWasherBookingService } from './car-washer-booking.service';
import { GeneralBookingService } from './general-booking.service';
import { ServiceType } from '../entities/service-provider.entity';

@Injectable()
export class BookingServiceFactory {
  constructor(
    private readonly electricianService: ElectricianBookingService,
    private readonly carpenterService: CarpenterBookingService,
    private readonly carWasherService: CarWasherBookingService,
    private readonly generalService: GeneralBookingService,
  ) {}

  /**
   * Creates the appropriate booking service based on service type
   */
  createBookingService(serviceType: string): BookingServiceInterface {
    switch (serviceType.toLowerCase()) {
      case ServiceType.ELECTRICIAN:
      case 'electrician':
        return this.electricianService;
        
      case ServiceType.CARPENTER:
      case 'carpenter':
        return this.carpenterService;
        
      case ServiceType.CAR_WASHER:
      case 'car_washer':
      case 'car-washer':
        return this.carWasherService;
        
      default:
        return this.generalService;
    }
  }

  /**
   * Get all available service types
   */
  getAvailableServiceTypes(): string[] {
    return Object.values(ServiceType);
  }

  /**
   * Get service requirements for a specific service type
   */
  getServiceRequirements(serviceType: string) {
    const service = this.createBookingService(serviceType);
    return {
      serviceType,
      requirements: service.getBookingRequirements(),
      estimatedDuration: service.getEstimatedDuration(),
    };
  }

  /**
   * Get all service requirements
   */
  getAllServiceRequirements() {
    return this.getAvailableServiceTypes().map(serviceType => 
      this.getServiceRequirements(serviceType)
    );
  }
}
