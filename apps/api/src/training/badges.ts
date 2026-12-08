/**
 * Insignias que se otorgan al terminar un intento. Se calculan en el servidor y se guardan en el intento,
 * así forman parte de la evidencia (no dependen de lo que diga el celular).
 * Regla de diseño: premian precisión y aprendizaje, nunca solo la velocidad.
 */
export const BADGES = {
  entrenado: { label: 'Entrenado', description: 'Completó la misión de práctica antes de la evaluación.' },
  autonomo: { label: 'Autónomo', description: 'Resolvió la práctica sin usar pistas.' },
  'ojo-halcon': { label: 'Ojo de halcón', description: 'Encontró todos los peligros de la escena.' },
  'pulso-firme': { label: 'Pulso firme', description: 'Terminó la búsqueda sin falsas alarmas.' },
  'maestro-controles': { label: 'Maestro de controles', description: 'Eligió el control más efectivo en todos los casos.' },
  'a-la-primera': { label: 'A la primera', description: 'Aprobó en su primer intento.' },
} as const;
export type BadgeId = keyof typeof BADGES;

/** Estrellas: 0 si no aprueba; 1 al aprobar, 2 desde 85 %, 3 con nota perfecta. */
export const starsFor = (passed: boolean, percent: number) => (!passed ? 0 : percent >= 100 ? 3 : percent >= 85 ? 2 : 1);

export const badgeList = (ids: string[]) => ids.filter((id): id is BadgeId => id in BADGES).map((id) => ({ id, ...BADGES[id] }));
