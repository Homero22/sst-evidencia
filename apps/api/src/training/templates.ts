import { CAZADOR_TALLER } from './hunt-template';
import { JERARQUIA_CONTROLES, ScenarioDef } from './template';

export const TEMPLATES: Record<string, { topic: string; durationMinutes: number; defs: ScenarioDef[] }> = {
  'cazador-peligros': { topic: 'Identificación de peligros', durationMinutes: 5, defs: CAZADOR_TALLER },
  'jerarquia-controles': { topic: 'Jerarquía de controles', durationMinutes: 5, defs: JERARQUIA_CONTROLES },
};
export type TemplateKey = keyof typeof TEMPLATES;
