import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { User } from './user.entity';
import { Slot } from './slot.entity';

export enum BookingStatus {
  PENDING = 'pending',
  CONFIRMED = 'confirmed',
  CANCELLED = 'cancelled',
  COMPLETED = 'completed',
}

@Entity('bookings')
export class Booking {
  @ApiProperty({ description: 'Booking unique identifier' })
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ApiProperty({ description: 'Reference to customer' })
  @Column('uuid')
  customerId: string;

  @ApiProperty({ description: 'Reference to booked slot' })
  @Column('uuid')
  slotId: string;

  @ApiProperty({ enum: BookingStatus, description: 'Current booking status' })
  @Column({
    type: 'enum',
    enum: BookingStatus,
    default: BookingStatus.PENDING,
  })
  status: BookingStatus;

  @ApiProperty({ description: 'Total amount for the booking' })
  @Column('decimal', { precision: 10, scale: 2 })
  totalAmount: number;

  @ApiProperty({ description: 'Booking creation timestamp' })
  @CreateDateColumn()
  bookedAt: Date;

  @ApiProperty({ description: 'Booking confirmation timestamp', required: false })
  @Column({ type: 'timestamp', nullable: true })
  confirmedAt: Date;

  @ApiProperty({ description: 'Booking cancellation timestamp', required: false })
  @Column({ type: 'timestamp', nullable: true })
  cancelledAt: Date;

  // Relations
  @ManyToOne(() => User, (user) => user.bookings)
  @JoinColumn({ name: 'customerId' })
  customer: User;

  @ManyToOne(() => Slot, (slot) => slot.bookings)
  @JoinColumn({ name: 'slotId' })
  slot: Slot;
}
