import { Module } from '@nestjs/common';
import { BookingsController } from '../controllers/bookings.controller';
import { SlotsModule } from './slots.module';

@Module({
  imports: [SlotsModule],
  controllers: [BookingsController],
})
export class BookingsModule {}
