import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Param,
  Body,
  Query,
  HttpStatus,
  HttpException,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiParam,
} from '@nestjs/swagger';
import { SlotBookingService } from '../services/slot-booking.service';
import {
  BookSlotRequestDto,
  BookSlotResponseDto,
  BookingDetailsDto,
  GetCustomerBookingsQueryDto,
} from '../dto/booking.dto';
import { Booking } from '../entities/booking.entity';

@ApiTags('bookings')
@Controller('bookings')
export class BookingsController {
  constructor(
    private readonly slotBookingService: SlotBookingService,
  ) {}

  @Post('book')
  @ApiOperation({
    summary: 'Book a slot',
    description: 'Create a new booking for the specified slot'
  })
  @ApiResponse({
    status: 201,
    description: 'Slot booked successfully',
    type: BookSlotResponseDto,
  })
  @ApiResponse({
    status: 400,
    description: 'Invalid booking request',
  })
  @ApiResponse({
    status: 409,
    description: 'Slot no longer available',
  })
  async bookSlot(@Body() request: BookSlotRequestDto): Promise<BookSlotResponseDto> {
    try {
      const result = await this.slotBookingService.bookSlot({
        slotId: request.slotId,
        customerId: request.customerId,
        customerInfo: request.customer,
        serviceDetails: request.serviceDetails,
      });

      if (result.success) {
        return {
          bookingId: result.booking.id,
          status: 'success',
          message: result.message,
          booking: this.mapBookingToDetailsDto(result.booking),
        };
      } else {
        return {
          bookingId: null,
          status: 'unavailable',
          message: result.message,
          alternativeSlots: result.conflictSlots?.map(slot => ({
            id: slot.id,
            providerName: slot.provider?.user?.name || 'Unknown',
            serviceType: slot.provider?.serviceType || 'Unknown',
            startTime: slot.startTime.toISOString(),
            endTime: slot.endTime.toISOString(),
            price: Number(slot.price),
            rating: Number(slot.provider?.rating || 0),
          })),
        };
      }
    } catch (error) {
      if (error.status) {
        throw error; // Re-throw HTTP exceptions
      }
      
      throw new HttpException(
        'Failed to book slot',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Get(':id')
  @ApiOperation({
    summary: 'Get booking details',
    description: 'Retrieve detailed information about a specific booking'
  })
  @ApiParam({ name: 'id', description: 'Booking ID' })
  @ApiResponse({
    status: 200,
    description: 'Booking details retrieved successfully',
    type: BookingDetailsDto,
  })
  @ApiResponse({
    status: 404,
    description: 'Booking not found',
  })
  async getBookingDetails(@Param('id') id: string): Promise<BookingDetailsDto> {
    try {
      const booking = await this.slotBookingService.getBookingDetails(id);
      return this.mapBookingToDetailsDto(booking);
    } catch (error) {
      if (error.status) {
        throw error;
      }
      
      throw new HttpException(
        'Failed to retrieve booking details',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Put(':id/confirm')
  @ApiOperation({
    summary: 'Confirm a booking',
    description: 'Confirm a pending booking'
  })
  @ApiParam({ name: 'id', description: 'Booking ID' })
  @ApiResponse({
    status: 200,
    description: 'Booking confirmed successfully',
    type: BookingDetailsDto,
  })
  @ApiResponse({
    status: 404,
    description: 'Booking not found',
  })
  @ApiResponse({
    status: 400,
    description: 'Booking cannot be confirmed',
  })
  async confirmBooking(@Param('id') id: string): Promise<BookingDetailsDto> {
    try {
      const booking = await this.slotBookingService.confirmBooking(id);
      return this.mapBookingToDetailsDto(booking);
    } catch (error) {
      if (error.status) {
        throw error;
      }
      
      throw new HttpException(
        'Failed to confirm booking',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Delete(':id/cancel')
  @ApiOperation({
    summary: 'Cancel a booking',
    description: 'Cancel an existing booking and release the slot'
  })
  @ApiParam({ name: 'id', description: 'Booking ID' })
  @ApiResponse({
    status: 200,
    description: 'Booking cancelled successfully',
    type: BookingDetailsDto,
  })
  @ApiResponse({
    status: 404,
    description: 'Booking not found',
  })
  @ApiResponse({
    status: 400,
    description: 'Booking cannot be cancelled',
  })
  async cancelBooking(@Param('id') id: string): Promise<BookingDetailsDto> {
    try {
      const booking = await this.slotBookingService.cancelBooking(id);
      return this.mapBookingToDetailsDto(booking);
    } catch (error) {
      if (error.status) {
        throw error;
      }
      
      throw new HttpException(
        'Failed to cancel booking',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Get('customer/:customerId')
  @ApiOperation({
    summary: 'Get customer bookings',
    description: 'Retrieve all bookings for a specific customer'
  })
  @ApiParam({ name: 'customerId', description: 'Customer ID' })
  @ApiResponse({
    status: 200,
    description: 'Customer bookings retrieved successfully',
    type: [BookingDetailsDto],
  })
  async getCustomerBookings(
    @Param('customerId') customerId: string,
    @Query() query: GetCustomerBookingsQueryDto,
  ): Promise<BookingDetailsDto[]> {
    try {
      const bookings = await this.slotBookingService.getCustomerBookings(
        customerId,
        query.status,
      );
      
      return bookings.map(booking => this.mapBookingToDetailsDto(booking));
    } catch (error) {
      throw new HttpException(
        'Failed to retrieve customer bookings',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  /**
   * Map Booking entity to BookingDetailsDto
   */
  private mapBookingToDetailsDto(booking: Booking): BookingDetailsDto {
    return {
      id: booking.id,
      customer: {
        id: booking.customer?.id || booking.customerId,
        name: booking.customer?.name || 'Unknown Customer',
        email: booking.customer?.email || '',
        phone: booking.customer?.phone,
      },
      provider: {
        id: booking.slot?.provider?.id || '',
        name: booking.slot?.provider?.user?.name || 'Unknown Provider',
        serviceType: booking.slot?.provider?.serviceType || 'Unknown',
        hourlyRate: Number(booking.slot?.provider?.hourlyRate || 0),
        rating: Number(booking.slot?.provider?.rating || 0),
      },
      slot: {
        id: booking.slot?.id || booking.slotId,
        startTime: booking.slot?.startTime?.toISOString() || '',
        endTime: booking.slot?.endTime?.toISOString() || '',
        price: Number(booking.slot?.price || 0),
        duration: booking.slot?.duration || 0,
      },
      status: booking.status,
      totalAmount: Number(booking.totalAmount),
      bookedAt: booking.bookedAt.toISOString(),
      confirmedAt: booking.confirmedAt?.toISOString(),
      cancelledAt: booking.cancelledAt?.toISOString(),
    };
  }
}
