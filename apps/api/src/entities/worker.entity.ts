import { Column, CreateDateColumn, Entity, Index, PrimaryGeneratedColumn } from 'typeorm';

@Entity('workers')
@Index(['organizationId', 'cedula'], { unique: true })
export class Worker {
  @PrimaryGeneratedColumn('uuid') id: string;
  @Index() @Column('uuid') organizationId: string;
  @Column({ length: 10 }) cedula: string;
  @Column() fullName: string;
  @CreateDateColumn({ type: 'timestamptz' }) createdAt: Date;
}
