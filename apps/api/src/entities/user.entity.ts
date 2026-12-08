import { Column, CreateDateColumn, Entity, Index, PrimaryGeneratedColumn } from 'typeorm';

@Entity('users')
export class User {
  @PrimaryGeneratedColumn('uuid') id: string;
  /** El correo identifica al cliente; siempre en minúsculas. */
  @Index({ unique: true }) @Column() email: string;
  @Column({ select: false }) passwordHash: string;
  @Index() @Column('uuid') organizationId: string;
  @Column({ type: 'varchar', length: 20, default: 'technician' }) role: string;
  @CreateDateColumn({ type: 'timestamptz' }) createdAt: Date;
}
