import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  OneToMany,
  OneToOne,
} from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { ServiceProvider } from './service-provider.entity';
import { Booking } from './booking.entity';

export enum UserType {
  CUSTOMER = 'customer',
  PROVIDER = 'provider',
}

@Entity('users')
export class User {
  @ApiProperty({ description: 'User unique identifier' })
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ApiProperty({ description: 'User email address' })
  @Column({ unique: true, length: 255 })
  email: string;

  @ApiProperty({ description: 'User full name' })
  @Column({ length: 255 })
  name: string;

  @ApiProperty({ description: 'User phone number', required: false })
  @Column({ length: 20, nullable: true })
  phone: string;

  @ApiProperty({ enum: UserType, description: 'Type of user' })
  @Column({
    type: 'enum',
    enum: UserType,
  })
  userType: UserType;

  @ApiProperty({ description: 'Account creation timestamp' })
  @CreateDateColumn()
  createdAt: Date;

  // Relations
  @OneToOne(() => ServiceProvider, (provider) => provider.user)
  serviceProvider: ServiceProvider;

  @OneToMany(() => Booking, (booking) => booking.customer)
  bookings: Booking[];
}
