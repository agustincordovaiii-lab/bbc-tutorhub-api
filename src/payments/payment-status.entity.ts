import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity('payment_status')
export class PaymentStatus {
  @PrimaryGeneratedColumn('increment', { type: 'smallint', name: 'pay_status_id' })
  id: number;

  @Column({ name: 'status_name', type: 'varchar', length: 20, unique: true })
  name: string;
}