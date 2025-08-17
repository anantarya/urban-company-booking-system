import {
  Controller,
  Get,
  Query,
  HttpStatus,
  HttpException,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiQuery,
} from '@nestjs/swagger';
import { SlotBookingService } from '../services/slot-booking.service';
import { BookingServiceFactory } from '../services/booking-factory.service';
import {
  GetAvailableSlotsQueryDto,
  AvailableSlotsResponseDto,
  SlotResponseDto,
} from '../dto/slot.dto';
import { SlotFilters } from '../services/booking-service.interface';
import { Slot } from '../entities/slot.entity';

@ApiTags('slots')
@Controller('slots')
export class SlotsController {
  constructor(
    private readonly slotBookingService: SlotBookingService,
    private readonly bookingServiceFactory: BookingServiceFactory,
  ) {}

  @Get('available')
  @ApiOperation({ 
    summary: 'Get available slots',
    description: 'Retrieve available time slots with optional filtering'
  })
  @ApiResponse({
    status: 200,
    description: 'List of available slots retrieved successfully',
    type: AvailableSlotsResponseDto,
  })
  @ApiResponse({
    status: 400,
    description: 'Invalid query parameters',
  })
  async getAvailableSlots(
    @Query() query: GetAvailableSlotsQueryDto,
  ): Promise<AvailableSlotsResponseDto> {
    try {
      const filters: SlotFilters = {
        serviceType: query.serviceType,
        startDate: query.startDate ? new Date(query.startDate) : undefined,
        endDate: query.endDate ? new Date(query.endDate) : undefined,
        minPrice: query.minPrice,
        maxPrice: query.maxPrice,
        minRating: query.minRating,
        location: query.location,
        limit: query.limit || 20,
        offset: query.offset || 0,
      };

      const slots = await this.slotBookingService.getAvailableSlots(filters);
      const mappedSlots = slots.map(slot => this.mapSlotToDto(slot));

      // Calculate pagination info
      const page = Math.floor((query.offset || 0) / (query.limit || 20)) + 1;

      return {
        slots: mappedSlots,
        pagination: {
          page,
          limit: query.limit || 20,
          total: mappedSlots.length, // In a real app, you'd do a separate count query
        },
      };
    } catch (error) {
      throw new HttpException(
        'Failed to retrieve available slots',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Get('service-types')
  @ApiOperation({
    summary: 'Get available service types',
    description: 'Retrieve list of all available service types'
  })
  @ApiResponse({
    status: 200,
    description: 'Service types retrieved successfully',
    schema: {
      type: 'array',
      items: { type: 'string' }
    }
  })
  async getServiceTypes(): Promise<string[]> {
    return this.bookingServiceFactory.getAvailableServiceTypes();
  }

  @Get('service-requirements')
  @ApiOperation({
    summary: 'Get service requirements',
    description: 'Retrieve booking requirements for all service types'
  })
  @ApiQuery({ 
    name: 'serviceType', 
    required: false,
    description: 'Get requirements for specific service type'
  })
  @ApiResponse({
    status: 200,
    description: 'Service requirements retrieved successfully',
  })
  async getServiceRequirements(@Query('serviceType') serviceType?: string) {
    if (serviceType) {
      return this.bookingServiceFactory.getServiceRequirements(serviceType);
    }
    
    return this.bookingServiceFactory.getAllServiceRequirements();
  }

  /**
   * Map Slot entity to SlotResponseDto
   */
  private mapSlotToDto(slot: Slot): SlotResponseDto {
    return {
      id: slot.id,
      providerId: slot.providerId,
      providerName: slot.provider?.user?.name || 'Unknown Provider',
      serviceType: slot.provider?.serviceType || 'Unknown',
      startTime: slot.startTime.toISOString(),
      endTime: slot.endTime.toISOString(),
      price: Number(slot.price),
      rating: Number(slot.provider?.rating || 0),
      duration: slot.duration,
      isAvailable: slot.isAvailable,
    };
  }
}
