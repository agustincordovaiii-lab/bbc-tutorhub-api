import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity('roles')
export class Role {
  @PrimaryGeneratedColumn('increment', { type: 'smallint', name: 'role_id' })
  id: number;

  @Column({ name: 'role_name', type: 'varchar', length: 20, unique: true })
  name: string;
}