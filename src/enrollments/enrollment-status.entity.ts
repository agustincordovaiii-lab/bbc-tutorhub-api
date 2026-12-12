import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity('enrollment_status')
export class EnrollmentStatus {
  @PrimaryGeneratedColumn('increment', { type: 'smallint', name: 'status_id' })
  id: number;

  @Column({ name: 'status_name', type: 'varchar', length: 20, unique: true })
  name: string;
}