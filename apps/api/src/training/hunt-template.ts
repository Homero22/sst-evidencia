import { ScenarioDef } from './template';

/**
 * "Cazador de peligros" en la escena apps/web/public/scenes/taller-01.svg (mundo de 1600 × 1200).
 * x, y, r = círculo del peligro en coordenadas de la escena. Si se cambia el dibujo, hay que mover estos valores.
 * `ref` (base normativa) queda vacío hasta verificarlo contra el texto oficial.
 */
export interface Hotspot { id: string; x: number; y: number; r: number; label: string; type: 'condicion' | 'acto'; why: string; ref?: string | null }
export interface HuntContent {
  prompt: string; scene: string; width: number; height: number;
  timeLimitSec: number; freeFalseAlarms: number; hitMargin: number; hotspots: Hotspot[];
}

export const TALLER_01: HuntContent = {
  prompt: 'Recorre el taller y toca cada peligro que encuentres.',
  scene: 'taller-01', width: 1600, height: 1200,
  timeLimitSec: 120, freeFalseAlarms: 3, hitMargin: 15,
  hotspots: [
    { id: 'cajas', x: 220, y: 200, r: 90, type: 'condicion', label: 'Cajas pesadas mal apiladas en lo alto del estante',
      why: 'Pueden caer sobre alguien. Lo pesado va abajo y apilado de forma estable.' },
    { id: 'bidon', x: 365, y: 905, r: 65, type: 'condicion', label: 'Bidón de químico sin etiqueta',
      why: 'Si no se sabe qué contiene, no se sabe cómo manipularlo ni cómo actuar ante un derrame. Todo envase debe estar etiquetado.' },
    { id: 'gafas', x: 735, y: 505, r: 90, type: 'acto', label: 'Trabajador usando el esmeril sin gafas de protección',
      why: 'Las partículas que salen disparadas pueden lesionar gravemente los ojos. Hay una señal que obliga a usar gafas.' },
    { id: 'multitoma', x: 975, y: 600, r: 70, type: 'condicion', label: 'Multitoma sobrecargada',
      why: 'Conectar muchos equipos a una sola toma la sobrecalienta y puede iniciar un incendio.' },
    { id: 'cable', x: 870, y: 1010, r: 55, type: 'condicion', label: 'Cable eléctrico pelado en el piso',
      why: 'Un conductor expuesto puede causar un choque eléctrico o un incendio. Se retira de servicio y se repara o reemplaza.' },
    { id: 'aceite', x: 1120, y: 860, r: 85, type: 'condicion', label: 'Derrame de aceite junto al taladro',
      why: 'Provoca resbalones y caídas. Se limpia de inmediato y se corrige la fuga.' },
    { id: 'extintor', x: 1345, y: 590, r: 80, type: 'condicion', label: 'Extintor bloqueado por cajas',
      why: 'En una emergencia cada segundo cuenta: el extintor debe estar visible, señalizado y con el acceso libre.' },
    { id: 'salida', x: 1525, y: 680, r: 80, type: 'condicion', label: 'Salida de emergencia obstruida',
      why: 'La puerta y la ruta de evacuación deben estar siempre despejadas.' },
  ],
};

export const CAZADOR_TALLER: ScenarioDef[] = [
  { kind: 'hazard_hunt', title: 'Cazador de peligros: taller', content: TALLER_01 },
];

/**
 * Misión de práctica (escena practica-01.svg, 1200 × 900). No cuenta para la nota: sirve para aprender
 * los gestos y el tipo de peligro antes de la evaluación. Se envía completa al celular (incluye el porqué).
 */
export const PRACTICA_01 = {
  prompt: 'Práctica: encuentra los 3 peligros de esta oficina. Usa una pista si te trabas.',
  scene: 'practica-01', width: 1200, height: 900, hitMargin: 15, maxHints: 3,
  hotspots: [
    { id: 'silla', x: 300, y: 515, r: 90, type: 'acto', label: 'Silla con ruedas usada como escalera',
      why: 'Las ruedas se deslizan y provocan caídas. Para alcanzar lo alto se usa una escalera o banco adecuado.' },
    { id: 'cajon', x: 740, y: 605, r: 70, type: 'condicion', label: 'Cajón del archivador abierto en el paso',
      why: 'Es un obstáculo para tropezar. Los cajones se cierran después de usarlos.' },
    { id: 'toma', x: 1000, y: 480, r: 55, type: 'condicion', label: 'Tomacorriente quemado',
      why: 'Las marcas de quemado indican sobrecalentamiento. Se deja de usar y se reporta para que lo repare un electricista.' },
  ] as Hotspot[],
};
