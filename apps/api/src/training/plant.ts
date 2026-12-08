/**
 * "Mi planta segura": mapa de progreso del trabajador. Cada zona corresponde a un tema de capacitación;
 * aprobar una capacitación de ese tema "arregla" la zona. Zonas sin capacitación en la empresa aparecen como "próximamente".
 * El orden y los ids deben coincidir con el dibujo en apps/web/src/app/worker/plant-map.ts.
 */
export const ZONES = [
  { id: 'taller', name: 'Taller', topic: 'Identificación de peligros' },
  { id: 'produccion', name: 'Producción', topic: 'Jerarquía de controles' },
  { id: 'bodega', name: 'Bodega', topic: 'Equipos de protección personal' },
  { id: 'electrico', name: 'Cuarto eléctrico', topic: 'Bloqueo y etiquetado' },
  { id: 'evacuacion', name: 'Salidas y evacuación', topic: 'Evacuación y emergencias' },
] as const;

export type ZoneState = 'fixed' | 'pending' | 'soon';
