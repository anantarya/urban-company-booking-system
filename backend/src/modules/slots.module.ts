import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Slot } from '../entities/slot.entity';
import { Booking } from '../entities/booking.entity';
import { User } from '../entities/user.entity';
import { ServiceProvider } from '../entities/service-provider.entity';
import { SlotsController } from '../controllers/slots.controller';
import { SlotBookingService } from '../services/slot-booking.service';
import { BookingServiceFactory } from '../services/booking-factory.service';
import { ElectricianBookingService } from '../services/electrician-booking.service';
import { CarpenterBookingService } from '../services/carpenter-booking.service';
import { CarWasherBookingService } from '../services/car-washer-booking.service';
import { GeneralBookingService } from '../services/general-booking.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([Slot, Booking, User, ServiceProvider]),
  ],
  controllers: [SlotsController],
  providers: [
    SlotBookingService,
    BookingServiceFactory,
    ElectricianBookingService,
    CarpenterBookingService,
    CarWasherBookingService,
    GeneralBookingService,
  ],
  exports: [
    SlotBookingService,
    BookingServiceFactory,
    TypeOrmModule,
  ],
})
export class SlotsModule {}
