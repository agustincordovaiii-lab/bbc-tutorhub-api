import {
  Column, CreateDateColumn, Entity, JoinColumn, ManyToOne,
  PrimaryGeneratedColumn, UpdateDateColumn,
} from 'typeorm';
import { Booking } from '../bookings/booking.entity';
import { PaymentMethod } from './payment-method.entity';
import { PaymentStatus } from './payment-status.entity';

@Entity('payments')
export class Payment {
  @PrimaryGeneratedColumn('uuid', { name: 'payment_id' })
  id: string;

  @ManyToOne(() => Booking, { nullable: false, onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'booking_id' })
  booking: Booking;

  @ManyToOne(() => PaymentMethod, { nullable: false, onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'method_id' })
  method: PaymentMethod;

  @ManyToOne(() => PaymentStatus, { nullable: false, onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'pay_status_id' })
  status: PaymentStatus;

  @Column({ type: 'numeric', precision: 10, scale: 2 })
  amount: string;

  @Column({ name: 'paid_at', type: 'timestamptz', nullable: true })
  paidAt: Date | null;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt: Date;
}