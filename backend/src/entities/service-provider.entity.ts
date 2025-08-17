import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  OneToOne,
  JoinColumn,
  OneToMany,
} from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { User } from './user.entity';
import { Slot } from './slot.entity';

export enum ServiceType {
  ELECTRICIAN = 'electrician',
  CARPENTER = 'carpenter',
  CAR_WASHER = 'car_washer',
}

@Entity('service_providers')
export class ServiceProvider {
  @ApiProperty({ description: 'Service provider unique identifier' })
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ApiProperty({ description: 'Reference to user account' })
  @Column('uuid')
  userId: string;

  @ApiProperty({ enum: ServiceType, description: 'Type of service provided' })
  @Column({
    type: 'enum',
    enum: ServiceType,
  })
  serviceType: ServiceType;

  @ApiProperty({ description: 'Hourly rate in currency units' })
  @Column('decimal', { precision: 10, scale: 2 })
  hourlyRate: number;

  @ApiProperty({ description: 'Provider rating (0-5)', required: false })
  @Column('decimal', { precision: 3, scale: 2, default: 0.0 })
  rating: number;

  @ApiProperty({ description: 'Whether provider is currently active' })
  @Column({ default: true })
  isActive: boolean;

  @ApiProperty({ description: 'Provider registration timestamp' })
  @CreateDateColumn()
  createdAt: Date;

  // Relations
  @OneToOne(() => User, (user) => user.serviceProvider)
  @JoinColumn({ name: 'userId' })
  user: User;

  @OneToMany(() => Slot, (slot) => slot.provider)
  slots: Slot[];
}
