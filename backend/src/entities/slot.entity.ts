import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
  OneToMany,
  Index,
} from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { ServiceProvider } from './service-provider.entity';
import { Booking } from './booking.entity';

@Entity('slots')
@Index(['providerId', 'startTime'], { unique: true })
export class Slot {
  @ApiProperty({ description: 'Slot unique identifier' })
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ApiProperty({ description: 'Reference to service provider' })
  @Column('uuid')
  providerId: string;

  @ApiProperty({ description: 'Slot start time' })
  @Column('timestamp')
  startTime: Date;

  @ApiProperty({ description: 'Slot end time' })
  @Column('timestamp')
  endTime: Date;

  @ApiProperty({ description: 'Price for this slot' })
  @Column('decimal', { precision: 10, scale: 2 })
  price: number;

  @ApiProperty({ description: 'Whether slot is available for booking' })
  @Column({ default: true })
  isAvailable: boolean;

  @ApiProperty({ description: 'Slot creation timestamp' })
  @CreateDateColumn()
  createdAt: Date;

  // Relations
  @ManyToOne(() => ServiceProvider, (provider) => provider.slots)
  @JoinColumn({ name: 'providerId' })
  provider: ServiceProvider;

  @OneToMany(() => Booking, (booking) => booking.slot)
  bookings: Booking[];

  // Computed properties for API responses
  get duration(): number {
    return (this.endTime.getTime() - this.startTime.getTime()) / (1000 * 60 * 60); // hours
  }
}
