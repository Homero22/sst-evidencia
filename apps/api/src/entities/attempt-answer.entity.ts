import { Column, CreateDateColumn, Entity, Index, PrimaryGeneratedColumn } from 'typeorm';

@Entity('attempt_answers')
@Index(['attemptId', 'scenarioId'], { unique: true })
export class AttemptAnswer {
  @PrimaryGeneratedColumn('uuid') id: string;
  @Index() @Column('uuid') organizationId: string;
  @Index() @Column('uuid') attemptId: string;
  @Column('uuid') scenarioId: string;
  @Column({ type: 'jsonb' }) answer: unknown;
  @Column({ type: 'int' }) points: number;
  @Column() correct: boolean;
  @Column({ type: 'int' }) elapsedMs: number;
  @CreateDateColumn({ type: 'timestamptz' }) answeredAt: Date;
}
