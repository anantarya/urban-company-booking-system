import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString, IsNumber, IsDateString, Min, Max } from 'class-validator';
import { Type } from 'class-transformer';

export class GetAvailableSlotsQueryDto {
  @ApiPropertyOptional({ description: 'Service type filter' })
  @IsOptional()
  @IsString()
  serviceType?: string;

  @ApiPropertyOptional({ description: 'Start date for slot search' })
  @IsOptional()
  @IsDateString()
  startDate?: string;

  @ApiPropertyOptional({ description: 'End date for slot search' })
  @IsOptional()
  @IsDateString()
  endDate?: string;

  @ApiPropertyOptional({ description: 'Minimum price filter' })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  minPrice?: number;

  @ApiPropertyOptional({ description: 'Maximum price filter' })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  maxPrice?: number;

  @ApiPropertyOptional({ description: 'Minimum provider rating filter' })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  @Max(5)
  minRating?: number;

  @ApiPropertyOptional({ description: 'Location filter' })
  @IsOptional()
  @IsString()
  location?: string;

  @ApiPropertyOptional({ description: 'Number of results to return', default: 20 })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  @Max(100)
  limit?: number = 20;

  @ApiPropertyOptional({ description: 'Number of results to skip', default: 0 })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  offset?: number = 0;
}

export class SlotResponseDto {
  @ApiProperty({ description: 'Slot unique identifier' })
  id: string;

  @ApiProperty({ description: 'Provider ID' })
  providerId: string;

  @ApiProperty({ description: 'Provider name' })
  providerName: string;

  @ApiProperty({ description: 'Service type' })
  serviceType: string;

  @ApiProperty({ description: 'Slot start time' })
  startTime: string;

  @ApiProperty({ description: 'Slot end time' })
  endTime: string;

  @ApiProperty({ description: 'Slot price' })
  price: number;

  @ApiProperty({ description: 'Provider rating' })
  rating: number;

  @ApiProperty({ description: 'Slot duration in hours' })
  duration: number;

  @ApiProperty({ description: 'Whether slot is available' })
  isAvailable: boolean;
}

export class AvailableSlotsResponseDto {
  @ApiProperty({ type: [SlotResponseDto], description: 'List of available slots' })
  slots: SlotResponseDto[];

  @ApiProperty({
    description: 'Pagination information',
    example: { page: 1, limit: 20, total: 50 }
  })
  pagination: {
    page: number;
    limit: number;
    total: number;
  };
}
