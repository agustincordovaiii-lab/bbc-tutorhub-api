import {
  Check, Column, CreateDateColumn, Entity, JoinColumn, OneToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Booking } from '../bookings/booking.entity';

@Entity('feedback')
@Check('"rating" BETWEEN 1 AND 5')
export class Feedback {
  @PrimaryGeneratedColumn('uuid', { name: 'feedback_id' })
  id: string;

  @OneToOne(() => Booking, { nullable: false, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'booking_id' })
  booking: Booking;

  @Column({ type: 'smallint' })
  rating: number;

  @Column({ type: 'text', nullable: true })
  comment: string | null;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;
}