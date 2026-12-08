import { Column, CreateDateColumn, Entity, Index, PrimaryGeneratedColumn } from 'typeorm';

@Entity('trainings')
export class Training {
  @PrimaryGeneratedColumn('uuid') id: string;
  @Index() @Column('uuid') organizationId: string;
  /** Usuario técnico (viene del módulo de auth existente; sin FK aquí). */
  @Column('uuid') createdByUserId: string;
  @Column() title: string;
  @Column() topic: string;
  /** Base legal; solo texto verificado contra la fuente oficial. */
  @Column({ type: 'text', nullable: true }) legalBasis: string | null;
  @Column({ type: 'int' }) durationMinutes: number;
  @Column({ type: 'int', default: 70 }) passThresholdPct: number;
  /** Token del enlace/QR público. */
  @Index({ unique: true }) @Column() accessToken: string;
  @Column({ default: true }) active: boolean;
  @CreateDateColumn({ type: 'timestamptz' }) createdAt: Date;
}
