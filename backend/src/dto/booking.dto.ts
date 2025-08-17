import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsUUID, IsOptional, IsObject, IsEnum, IsEmail, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { BookingStatus } from '../entities/booking.entity';

export class CreateCustomerDto {
  @ApiProperty({ description: 'Customer name' })
  @IsString()
  name: string;

  @ApiProperty({ description: 'Customer email' })
  @IsEmail()
  email: string;

  @ApiPropertyOptional({ description: 'Customer phone' })
  @IsOptional()
  @IsString()
  phone?: string;
}

export class BookSlotRequestDto {
  @ApiProperty({ description: 'Slot ID to book' })
  @IsString()
  @IsUUID()
  slotId: string;

  @ApiProperty({ description: 'Customer ID making the booking (optional - will be created if not exists)' })
  @IsOptional()
  @IsString()
  @IsUUID()
  customerId?: string;

  @ApiProperty({ description: 'Customer information (required if customerId not provided)' })
  @ValidateNested()
  @Type(() => CreateCustomerDto)
  customer: CreateCustomerDto;

  @ApiPropertyOptional({ description: 'Additional service details' })
  @IsOptional()
  @IsObject()
  serviceDetails?: any;
}

export class CustomerInfoDto {
  @ApiProperty({ description: 'Customer ID' })
  id: string;

  @ApiProperty({ description: 'Customer name' })
  name: string;

  @ApiProperty({ description: 'Customer email' })
  email: string;

  @ApiPropertyOptional({ description: 'Customer phone' })
  phone?: string;
}

export class ProviderInfoDto {
  @ApiProperty({ description: 'Provider ID' })
  id: string;

  @ApiProperty({ description: 'Provider name' })
  name: string;

  @ApiProperty({ description: 'Service type' })
  serviceType: string;

  @ApiProperty({ description: 'Hourly rate' })
  hourlyRate: number;

  @ApiProperty({ description: 'Provider rating' })
  rating: number;
}

export class SlotInfoDto {
  @ApiProperty({ description: 'Slot ID' })
  id: string;

  @ApiProperty({ description: 'Slot start time' })
  startTime: string;

  @ApiProperty({ description: 'Slot end time' })
  endTime: string;

  @ApiProperty({ description: 'Slot price' })
  price: number;

  @ApiProperty({ description: 'Slot duration in hours' })
  duration: number;
}

export class SlotSummaryDto {
  @ApiProperty({ description: 'Slot ID' })
  id: string;

  @ApiProperty({ description: 'Provider name' })
  providerName: string;

  @ApiProperty({ description: 'Service type' })
  serviceType: string;

  @ApiProperty({ description: 'Start time' })
  startTime: string;

  @ApiProperty({ description: 'End time' })
  endTime: string;

  @ApiProperty({ description: 'Price' })
  price: number;

  @ApiProperty({ description: 'Provider rating' })
  rating: number;
}

export class BookingDetailsDto {
  @ApiProperty({ description: 'Booking unique identifier' })
  id: string;

  @ApiProperty({ description: 'Customer information' })
  customer: CustomerInfoDto;

  @ApiProperty({ description: 'Provider information' })
  provider: ProviderInfoDto;

  @ApiProperty({ description: 'Slot information' })
  slot: SlotInfoDto;

  @ApiProperty({ enum: BookingStatus, description: 'Current booking status' })
  status: BookingStatus;

  @ApiProperty({ description: 'Total amount for the booking' })
  totalAmount: number;

  @ApiProperty({ description: 'Booking creation timestamp' })
  bookedAt: string;

  @ApiPropertyOptional({ description: 'Booking confirmation timestamp' })
  confirmedAt?: string;

  @ApiPropertyOptional({ description: 'Booking cancellation timestamp' })
  cancelledAt?: string;
}

export class BookSlotResponseDto {
  @ApiProperty({ description: 'Booking unique identifier' })
  bookingId: string;

  @ApiProperty({ 
    enum: ['success', 'conflict', 'unavailable'],
    description: 'Booking status'
  })
  status: 'success' | 'conflict' | 'unavailable';

  @ApiProperty({ description: 'Response message' })
  message: string;

  @ApiPropertyOptional({ description: 'Booking details if successful' })
  booking?: BookingDetailsDto;

  @ApiPropertyOptional({ description: 'Alternative slots if original was unavailable' })
  alternativeSlots?: SlotSummaryDto[];
}

export class GetCustomerBookingsQueryDto {
  @ApiPropertyOptional({ 
    enum: BookingStatus,
    description: 'Filter bookings by status'
  })
  @IsOptional()
  @IsEnum(BookingStatus)
  status?: BookingStatus;
}
