import { Column, CreateDateColumn, Entity, Index, PrimaryGeneratedColumn } from 'typeorm';

@Entity('certificates')
export class Certificate {
  @PrimaryGeneratedColumn('uuid') id: string;
  @Index() @Column('uuid') organizationId: string;
  @Index({ unique: true }) @Column('uuid') attemptId: string;
  /** Código público que se codifica en el QR de verificación. */
  @Index({ unique: true }) @Column() code: string;
  @Column({ type: 'varchar', nullable: true }) pdfUrl: string | null;
  @CreateDateColumn({ type: 'timestamptz' }) issuedAt: Date;
}
