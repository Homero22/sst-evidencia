import { Column, CreateDateColumn, Entity, Index, PrimaryGeneratedColumn } from 'typeorm';

@Entity('users')
export class User {
  @PrimaryGeneratedColumn('uuid') id: string;
  /** El correo identifica al cliente; siempre en minúsculas. */
  @Index({ unique: true }) @Column() email: string;
  /** Nulo si la cuenta solo entra con Google. */
  @Column({ type: 'varchar', nullable: true, select: false }) passwordHash: string | null;
  @Index({ unique: true }) @Column({ type: 'varchar', nullable: true }) googleSub: string | null;
  @Column({ type: 'varchar', nullable: true }) name: string | null;
  @Column({ type: 'varchar', nullable: true }) picture: string | null;
  @Index() @Column('uuid') organizationId: string;
  @Column({ type: 'varchar', length: 20, default: 'technician' }) role: string;
  @CreateDateColumn({ type: 'timestamptz' }) createdAt: Date;
}
