import { Column, CreateDateColumn, Entity, Index, PrimaryGeneratedColumn } from 'typeorm';

export type AttemptStatus = 'in_progress' | 'passed' | 'failed';

@Entity('attempts')
export class Attempt {
  @PrimaryGeneratedColumn('uuid') id: string;
  @Index() @Column('uuid') organizationId: string;
  @Index() @Column('uuid') trainingId: string;
  @Index() @Column('uuid') workerId: string;
  @Column({ type: 'varchar', length: 12, default: 'in_progress' }) status: AttemptStatus;
  @Column({ type: 'timestamptz' }) consentAt: Date;
  @Column({ type: 'varchar', nullable: true }) userAgent: string | null;
  @Column({ type: 'varchar', nullable: true }) ip: string | null;
  @CreateDateColumn({ type: 'timestamptz' }) startedAt: Date;
  @Column({ type: 'timestamptz', nullable: true }) completedAt: Date | null;
  @Column({ type: 'int', nullable: true }) score: number | null;
  @Column({ type: 'int', nullable: true }) maxScore: number | null;
}
