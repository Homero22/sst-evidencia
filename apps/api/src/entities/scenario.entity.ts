import { Column, Entity, Index, PrimaryGeneratedColumn } from 'typeorm';

export type ScenarioKind = 'game' | 'question' | 'hazard_hunt';

@Entity('scenarios')
export class Scenario {
  @PrimaryGeneratedColumn('uuid') id: string;
  @Index() @Column('uuid') organizationId: string;
  @Index() @Column('uuid') trainingId: string;
  @Column({ type: 'int' }) position: number;
  @Column({ type: 'varchar', length: 20 }) kind: ScenarioKind;
  @Column() title: string;
  /** Peligro, opciones, eficacia (puntos) y feedback por opción. */
  @Column({ type: 'jsonb' }) content: Record<string, unknown>;
  @Column({ type: 'int', default: 1 }) maxPoints: number;
}
