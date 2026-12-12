import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity('payment_methods')
export class PaymentMethod {
  @PrimaryGeneratedColumn('increment', { type: 'smallint', name: 'method_id' })
  id: number;

  @Column({ name: 'method_name', type: 'varchar', length: 30, unique: true })
  name: string;
}