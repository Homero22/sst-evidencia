import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity('organizations')
export class Organization {
  @PrimaryGeneratedColumn('uuid') id: string;
  @Column() name: string;
  @Column({ type: 'varchar', length: 13, nullable: true }) ruc: string | null;
  @Column({ type: 'int', default: 0 }) workerCount: number;
  @CreateDateColumn({ type: 'timestamptz' }) createdAt: Date;
}
