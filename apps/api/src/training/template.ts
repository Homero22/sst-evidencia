/**
 * Plantilla "Jerarquía de controles". Sin cifras ni artículos legales (pendientes de verificar).
 * points = eficacia de la opción; la mejor opción de cada escenario es la de mayor puntaje.
 */
interface Opt { id: string; label: string; points: number; feedback: string }
interface Def { kind: 'game' | 'question'; title: string; content: { icon?: string; hazard?: string; prompt: string; options: Opt[] } }

// rows: [label, feedback] en orden: eliminación, sustitución, ingeniería, administrativo, EPP.
const gm = (title: string, icon: string, hazard: string, prompt: string, rows: [string, string][]): Def => ({
  kind: 'game', title,
  content: {
    icon, hazard, prompt,
    options: rows.map(([label, feedback], i) => ({ id: String.fromCharCode(97 + i), label, feedback, points: [10, 7, 6, 4, 2][i] })),
  },
});

const q = (title: string, prompt: string, options: [string, boolean, string][]): Def => ({
  kind: 'question', title,
  content: { prompt, options: options.map(([label, ok, feedback], i) => ({ id: String.fromCharCode(97 + i), label, feedback, points: ok ? 1 : 0 })) },
});

export const JERARQUIA_CONTROLES: Def[] = [
  gm('Ruido en el taller', '🔊', 'Una máquina cortadora genera ruido molesto todo el día.', 'Elige la mejor medida para controlar este peligro.', [
    ['Eliminar la operación: comprar el material ya cortado', 'La mejor opción: si el peligro desaparece, nadie se expone.'],
    ['Cambiar por una máquina más silenciosa', 'Buena opción: reduce el peligro en la fuente, pero no lo elimina.'],
    ['Encerrar la máquina en una cabina acústica', 'Control de ingeniería: aísla a las personas del peligro.'],
    ['Rotar al personal para limitar el tiempo de exposición', 'Control administrativo: depende de que la gente cumpla; el ruido sigue ahí.'],
    ['Entregar protectores auditivos', 'EPP: es la última barrera y no baja el ruido; úsalo cuando lo anterior no basta.'],
  ]),
  gm('Solvente en limpieza', '🧪', 'Se limpian piezas con un solvente cuyos vapores son nocivos.', 'Elige la mejor medida para controlar este peligro.', [
    ['Eliminar el paso que requiere solvente', 'La mejor opción: sin el químico no hay exposición.'],
    ['Cambiar a un limpiador a base de agua', 'Sustitución: reemplaza el peligro por otro menor.'],
    ['Instalar extracción localizada de vapores', 'Ingeniería: captura el vapor antes de que lo respiren.'],
    ['Escribir un procedimiento y señalizar el área', 'Administrativo: ayuda, pero no quita el vapor.'],
    ['Dar respirador y guantes', 'EPP: protege a quien lo usa, pero el vapor sigue en el ambiente.'],
  ]),
  gm('Corte en la sierra', '🪚', 'Una sierra abierta puede cortar las manos de quien la opera.', 'Elige la mejor medida para controlar este peligro.', [
    ['Comprar las piezas ya cortadas al proveedor', 'La mejor opción: se elimina la tarea peligrosa.'],
    ['Usar una herramienta menos riesgosa para ese corte', 'Sustitución: baja la severidad del peligro.'],
    ['Instalar guarda fija y paro de emergencia', 'Ingeniería: pone una barrera física entre la persona y la sierra.'],
    ['Capacitar y dar permiso de operación solo a personal autorizado', 'Administrativo: reduce errores, pero la sierra sigue expuesta.'],
    ['Entregar guantes y careta', 'EPP: última barrera; no impide el contacto con la hoja.'],
  ]),
  q('Nivel más eficaz', '¿Cuál es el nivel MÁS eficaz de la jerarquía de controles?', [
    ['Equipo de protección personal', false, 'El EPP es el último nivel.'],
    ['Eliminación del peligro', true, 'Correcto: si el peligro no existe, no hay riesgo.'],
    ['Señalización', false, 'La señalización es un control administrativo.'],
  ]),
  q('Rol del EPP', '¿Qué papel tiene el EPP en la jerarquía?', [
    ['Es la primera solución que se debe aplicar', false, 'Primero se intenta eliminar, sustituir o controlar en la fuente.'],
    ['Es la última barrera, o un complemento de otros controles', true, 'Correcto.'],
    ['Reemplaza a los controles de ingeniería', false, 'No los reemplaza.'],
  ]),
  q('Cambiar un químico', 'Cambiar un solvente por otro menos tóxico es un control de…', [
    ['Sustitución', true, 'Correcto.'],
    ['Eliminación', false, 'El peligro se reduce, pero no desaparece.'],
    ['EPP', false, 'No involucra protección personal.'],
  ]),
  q('Guarda en máquina', 'Instalar una guarda fija en una máquina es un control de…', [
    ['Administrativo', false, 'No depende de procedimientos.'],
    ['Ingeniería', true, 'Correcto: es una barrera física.'],
    ['Sustitución', false, 'No cambia el peligro por otro.'],
  ]),
  q('Rotación de personal', 'Rotar al personal para reducir su tiempo de exposición es un control…', [
    ['De ingeniería', false, 'No modifica el equipo ni el ambiente.'],
    ['Administrativo', true, 'Correcto.'],
    ['De eliminación', false, 'El peligro sigue existiendo.'],
  ]),
];

export interface ScenarioDef { kind: 'game' | 'question' | 'hazard_hunt'; title: string; content: any }

export function toScenarioRows(defs: ScenarioDef[]) {
  return defs.map((d, i) => ({
    position: i + 1, kind: d.kind, title: d.title, content: d.content as Record<string, unknown>,
    maxPoints: d.kind === 'hazard_hunt'
      ? d.content.hotspots.length
      : Math.max(...(d.content.options as Opt[]).map((o) => o.points)),
  }));
}
