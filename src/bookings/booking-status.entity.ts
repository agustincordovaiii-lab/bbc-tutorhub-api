import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity('booking_status')
export class BookingStatus {
  @PrimaryGeneratedColumn('increment', { type: 'smallint', name: 'booking_status_id' })
  id: number;

  @Column({ name: 'status_name', type: 'varchar', length: 20, unique: true })
  name: string;
}