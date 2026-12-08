import { Column, CreateDateColumn, Entity, Index, PrimaryGeneratedColumn } from 'typeorm';

/** Solo se inserta; nunca se actualiza ni se borra. */
@Entity('audit_events')
export class AuditEvent {
  @PrimaryGeneratedColumn('uuid') id: string;
  @Index() @Column('uuid') organizationId: string;
  @Column() type: string;
  @Column({ type: 'uuid', nullable: true }) attemptId: string | null;
  @Column({ type: 'jsonb', default: {} }) payload: Record<string, unknown>;
  @Index() @CreateDateColumn({ type: 'timestamptz' }) createdAt: Date;
}
