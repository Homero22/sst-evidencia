/** Estados de intento → texto e insignia (solo con los 3 colores del tema). */
export const ATTEMPT_STATUS: Record<string, { label: string; badge: string }> = {
  passed: { label: 'Aprobado', badge: 'badge-primary' },
  failed: { label: 'No aprobado', badge: 'badge-tertiary' },
  in_progress: { label: 'En curso', badge: 'badge-neutral' },
};

export const TEMPLATES = [
  { value: 'cazador-peligros', label: 'Cazador de peligros', topic: 'Identificación de peligros' },
  { value: 'jerarquia-controles', label: 'Jerarquía de controles', topic: 'Jerarquía de controles' },
];
