# Gamificación: qué se juega, cómo se juega en el celular y cómo se convierte en evidencia

Fecha: 2026-12-07. Reemplaza la idea de "micro-lección con preguntas" como núcleo del producto.

## 0. Conclusión primero

- **El juego no es un quiz con puntos.** El trabajador debe *hacer* lo que haría en su puesto: ver el peligro,
  decidir el control, ponerse el EPP, seguir el procedimiento, salir por la ruta correcta. Si el juego solo
  pregunta "¿cuál es el nivel más eficaz?", mide memoria, no aplicación.
- **Se construyen plantillas de juego, no juegos sueltos.** Unas 5–6 mecánicas en Phaser, cada una alimentada por
  contenido en JSON (escena, peligros, respuestas, explicación, referencia normativa). Un tema nuevo es contenido
  nuevo, no código nuevo. Es la única forma de que una persona con ~3 h/día tenga "varios juegos".
- **El primer juego a construir es "Cazador de peligros"** (encontrar peligros en una escena ilustrada, con zoom).
  Tiene la mejor relación aprendizaje/costo: una ilustración + coordenadas de peligros = un nivel. Esa misma
  escena sirve después para otros juegos.
- **Motor: Phaser** (no PixiJS). PixiJS solo dibuja; Phaser ya trae escenas, arrastre, cámara con zoom,
  animaciones (tweens), audio y carga de recursos. Para un desarrollador solo, eso son semanas ahorradas.
- **La evidencia sale del desempeño, no de un examen.** El juego registra cada acción y el servidor recalcula la
  nota. El certificado exige una "misión de evaluación" sin ayudas.

## 1. Qué cambia respecto al plan anterior

| Antes (CONTEXTO.md, docs 01–02) | Ahora |
|---|---|
| Micro-lección con escenarios y preguntas | Juegos interactivos donde se aplica el conocimiento |
| Phaser/PixiJS fuera del MVP | Phaser dentro del MVP, empezando por un solo juego |
| El juego es el "gancho" | El juego es el método de aprendizaje; la evidencia sigue siendo lo que se vende |

Lo ya construido sigue sirviendo: identificación, consentimiento, intentos, certificado con QR, verificación,
exporte CSV y estadísticas. El juego de tarjetas actual pasa a ser la primera versión de la plantilla
"Controla el riesgo".

## 2. Principio de diseño: aprender aplicando

### El ciclo de cada misión (60–90 s)

```
Situación  →  Observar  →  Actuar (tocar / arrastrar / ordenar / trazar)  →  Consecuencia visible
    ↑                                                                              ↓
 Reintentar  ←  "¿Por qué?" (explicación corta + base normativa)  ←  Puntaje / estrellas
```

- **Consecuencia visible antes que texto.** Si deja el cable pelado, la escena muestra la chispa; si elige solo EPP,
  el medidor de riesgo apenas baja. El texto explica después, en 1–2 líneas.
- **El error es parte del juego, no un castigo.** Sin "vidas" ni "game over": hay "incidentes" que bajan las
  estrellas y se puede reintentar.
- **Dificultad creciente dentro del mismo tema:** primero con pistas, luego sin pistas y con tiempo, al final la
  misión de evaluación.

### Qué nivel de aprendizaje mide cada formato (taxonomía de Bloom)

| Formato | Nivel | Sirve como evidencia de capacitación |
|---|---|---|
| Pregunta de opción múltiple | Recordar | Débil |
| Clasificar / emparejar (EPP ↔ tarea) | Comprender | Media |
| Encontrar peligros en una escena | Aplicar | Fuerte |
| Elegir controles con presupuesto/tiempo | Analizar / decidir | Fuerte |
| Ordenar un procedimiento real (bloqueo, extintor) | Aplicar | Fuerte |

Las preguntas de opción múltiple quedan solo como refuerzo, nunca como lo principal.

## 3. Restricciones reales del jugador y del celular

- **Trabajador operativo:** puede tener baja lectura o poca costumbre con juegos. → Íconos grandes, poco texto,
  **narración por audio** (pregrabada o TTS generado una vez), instrucciones de una línea, demostración animada
  ("toca aquí") en el primer nivel.
- **Una mano, de pie, en un descanso corto.** → Orientación **vertical**, objetivos táctiles de al menos 48 px,
  sesiones de 3–5 min en total y misiones de 60–90 s.
- **Celulares Android de gama baja y datos limitados.** → Peso total de cada juego por debajo de ~3–5 MB, atlas de
  texturas, resolución limitada, carga previa con barra de progreso. Apuntar a 60 fps y aceptar 30 en equipos
  modestos: los 60 fps "en cualquier celular" no están garantizados, dependen del arte y del equipo.
- **Conexión intermitente.** → Las acciones se guardan en cola local y se envían por lotes; si se corta la red, el
  juego sigue y sincroniza después.
- **Adultos, no niños.** → Tono profesional, ilustración limpia, consecuencias realistas pero sin escenas
  morbosas. Nada de estética infantil: un maestro de obra no debe sentir que juega a algo para niños.
- **Variedad de sectores** (construcción, manufactura, agro, comercio, bodegas). → El mismo juego con distinto
  "paquete de escena" por sector.

## 4. Qué gamificamos: de la norma a la acción

Método para cada tema: **norma → qué debe saber hacer el trabajador → verbo del juego → mecánica.**

| Tema SST | Qué debe saber HACER | Verbo de juego | Plantilla |
|---|---|---|---|
| Identificación de peligros | Reconocer condiciones y actos inseguros en su lugar de trabajo | Buscar y tocar | Cazador de peligros |
| Jerarquía de controles | Proponer la medida más eficaz posible | Elegir y arrastrar con recursos limitados | Controla el riesgo |
| EPP | Elegir el EPP correcto para cada tarea | Vestir al personaje | Equípate |
| Procedimientos (bloqueo y etiquetado, permiso de trabajo, uso de extintor) | Ejecutar pasos en orden | Ordenar y ejecutar | Paso a paso |
| Emergencia y evacuación | Elegir la ruta segura y el punto de encuentro | Trazar la ruta con el dedo | Evacúa |
| Uso de extintor | Apuntar a la base del fuego, barrer | Deslizar (gesto) | Paso a paso (variante de acción) |
| Orden y limpieza (5S) | Dejar el puesto despejado | Arrastrar objetos a su lugar | Cazador de peligros (variante "ordena") |
| Señalética | Reconocer señales por forma y color | Emparejar | Equípate (variante de emparejar) |
| Ergonomía y cargas | Adoptar la postura correcta | Elegir y ordenar posturas | Paso a paso |

> La fuente de cada contenido debe ser el **Decreto 255 y su Anexo 3** (y normas técnicas aplicables, por ejemplo
> la señalética NTE INEN-ISO 3864, *por verificar*). Cada pantalla de "¿Por qué?" lleva su referencia solo cuando
> esté verificada contra el texto oficial (ver CONTEXTO.md §3).

## 5. Catálogo de plantillas

### J1. Cazador de peligros ⭐ primero
- **Situación:** escena ilustrada (taller, obra, bodega) más grande que la pantalla.
- **En el celular:** se arrastra para moverse, se pellizca para hacer zoom y se toca el peligro. Cada acierto lo
  marca y muestra una tarjeta de 1 línea; cada toque errado cuenta como "falsa alarma".
- **Qué aprende:** a mirar su entorno con ojos de prevención (condición insegura vs acto inseguro).
- **Evidencia:** peligros encontrados/omitidos, falsas alarmas, tiempo hasta cada hallazgo.
- **Dificultad:** pistas (brillo leve) → sin pistas → con tiempo → peligros sutiles (extintor vencido, señal tapada).
- **Arte:** 1 escena grande + 6–10 peligros por escena + variantes "corregidas" de cada peligro.
- **Por qué primero:** más barato de producir, muy jugable, y mide "aplicar". La escena se reutiliza en J2, J5 y 5S.

### J2. Controla el riesgo (evolución del juego actual)
- **Situación:** el jugador es el responsable del área, con **presupuesto y días** limitados.
- **En el celular:** se arrastran tarjetas de control (eliminación… EPP) sobre cada peligro. Cada control cuesta
  dinero o tiempo y baja el medidor de riesgo según su eficacia. Eliminar es lo más eficaz pero no siempre es
  posible; el EPP es barato pero apenas baja el riesgo.
- **Qué aprende:** la jerarquía como **decisión con restricciones**, que es lo que ocurre en una empresa real.
- **Evidencia:** controles elegidos por peligro, riesgo residual final, si usó EPP como única medida.

### J3. Equípate
- **Situación:** una tarea (soldar, trabajar en altura, aplicar químicos).
- **En el celular:** se arrastra el EPP desde una repisa hasta el personaje; los distractores son reales (guante de
  cuero para químicos, mascarilla de polvo para vapores).
- **Evidencia:** elementos correctos, faltantes y sobrantes.
- **Arte:** 1 personaje base con capas de EPP (barato de animar con cambios de textura).

### J4. Paso a paso
- **Situación:** procedimiento real (bloqueo y etiquetado, permiso de trabajo, extintor).
- **En el celular:** ordenar tarjetas, o ejecutar pasos sobre la escena (tocar el interruptor, poner el candado,
  verificar energía cero). Variante de acción para el extintor: tirar del pasador, apuntar y deslizar a la base del
  fuego.
- **Evidencia:** orden ejecutado, pasos omitidos, en qué paso se equivocó.

### J5. Evacúa
- **Situación:** plano visto desde arriba del mismo lugar de J1, con alarma activada.
- **En el celular:** trazar la ruta con el dedo hasta el punto de encuentro, evitando zonas bloqueadas; el fuego o
  humo avanza con el tiempo.
- **Evidencia:** ruta elegida, si usó salida bloqueada o ascensor, tiempo, si llegó al punto de encuentro.

### J6. Refuerzo de 1 minuto (no es un juego nuevo)
- Un nivel corto de J1–J5 que se envía cada cierto tiempo para reforzar lo aprendido (repetición espaciada).
- Mejora la retención y además genera **evidencia continua**, no solo el día de la capacitación.

## 6. Capa de gamificación (lo que une los juegos)

**Sí:**
- **Estrellas por misión (1–3)** calculadas por calidad (peligros encontrados, riesgo residual), no solo por velocidad.
- **Mapa de progreso por temas** ("Mi planta segura"): cada tema aprobado "arregla" una zona del lugar de trabajo.
  Es la metáfora central: aprender = dejar tu lugar de trabajo más seguro.
- **Insignias por competencia** ("Ojo de halcón": todos los peligros sin falsas alarmas).
- **Personaje elegible** (género, tono de piel, uniforme por sector): inclusión e identificación.
- **Mentor** que narra en audio y da la explicación del "¿Por qué?".
- **Retos de equipo/área** (opcional, lo activa el técnico): porcentaje del área capacitada, no ranking individual.

**No:**
- Ranking individual público: presiona, avergüenza y puede incentivar trampas.
- Premiar solo la velocidad: enseña a tocar rápido, no a mirar bien.
- Castigos (vidas, bloqueos largos): frustran a quien menos sabe, que es quien más lo necesita.
- Puntos sin significado ("+50 XP" que no dicen nada del aprendizaje).

## 7. Práctica vs evaluación: cómo sale la evidencia

| | Práctica | Misión de evaluación |
|---|---|---|
| Ayudas y pistas | Sí | No |
| Reintentos | Ilimitados | Limitados (configurable) |
| Cuenta para el certificado | No (sí para estadísticas) | Sí |
| Variante | Fija | Aleatoria (posiciones, peligros, orden) |

- **El servidor califica, no el celular.** El juego envía una lista de acciones (toques, arrastres, orden, ruta, con
  marca de tiempo) y el servidor recalcula el resultado con la definición del nivel. Así no se puede enviar
  "nota = 100" desde el navegador.
- **Controles anti-trampa básicos:** duración mínima, marcas de tiempo crecientes, variante aleatoria guardada en
  el intento, una sesión activa por intento.
- **Para el técnico:** errores frecuentes por *peligro concreto* ("el 70 % no vio el extintor bloqueado") en lugar
  de "pregunta 3". Esto es más útil para su gestión de riesgos que cualquier examen.

## 8. Arquitectura propuesta

```
Angular (shell)                         Phaser (juego)                       API NestJS
─────────────────                       ───────────────                      ──────────
/c/:token  identificación, consentimiento
           ├─ carga diferida de Phaser ──► Escena de la plantilla (J1…J5)
           │                              lee el JSON del nivel
           │  ◄── eventos (acción, fin) ── emite acciones ─────────────────► POST /public/attempts/:id/events (lotes)
           └─ resultado / certificado ◄──────────────────────────────────── POST /public/attempts/:id/finish
                                                                            (recalcula con el "calificador" de la plantilla)
```

- **Phaser se carga solo en la ruta del juego** (lazy load), así el panel del técnico no lo descarga.
- **Puente Angular ↔ Phaser:** un componente monta `new Phaser.Game({ parent, scale: { mode: FIT } })` y escucha
  eventos del juego (`game.events.emit('action', …)`). El juego no sabe nada de HTTP.
- **Cada plantilla = 1 escena de Phaser + 1 calificador en el servidor + 1 esquema JSON de contenido.**
- **Modelo de datos:** encaja con lo existente. `Scenario.kind` pasa a ser el tipo de plantilla (`hazard_hunt`,
  `control_risk`, `ppe_dress`, `sequence`, `evacuation`) y `content` (jsonb) guarda el nivel. Se agrega
  `AttemptEvent` (acciones crudas) junto a `AttemptAnswer` (resultado calculado por escenario).

Ejemplo de nivel de J1:

```json
{
  "template": "hazard_hunt",
  "scene": "taller-mecanico-01",
  "mode": "evaluation",
  "timeLimitSec": 90,
  "hotspots": [
    { "id": "cable", "x": 812, "y": 430, "r": 40, "label": "Cable eléctrico pelado",
      "type": "condicion", "severity": 3, "why": "Riesgo de contacto eléctrico…", "ref": null },
    { "id": "extintor", "x": 220, "y": 610, "r": 35, "label": "Extintor bloqueado por cajas",
      "type": "condicion", "severity": 2, "why": "En una emergencia no se puede alcanzar…", "ref": null }
  ],
  "pass": { "minFoundPct": 80, "maxFalseAlarms": 3 }
}
```

(`ref` queda en `null` hasta verificar el artículo correspondiente.)

## 9. Phaser vs PixiJS

| Criterio | Phaser | PixiJS |
|---|---|---|
| Qué es | Framework de juegos completo | Motor de renderizado 2D |
| Escenas, carga de recursos, audio | Incluido | Hay que hacerlo o sumar librerías |
| Arrastrar, tocar, cámara con zoom/desplazamiento | Incluido (el pellizco para zoom requiere un pequeño complemento o código propio) | Hay que hacerlo |
| Animaciones (tweens), partículas | Incluido | Librerías aparte |
| Peso | Mayor | Menor |
| Para 1 persona con 3 h/día | ✅ | Más trabajo propio |

**Decisión: Phaser.** El peso extra se compensa cargándolo solo en la ruta del juego. PixiJS tendría sentido si
se necesitara un render muy personalizado, que no es el caso.

## 10. Arte y producción de contenido (el costo mayor)

- **Estilo:** ilustración plana y limpia, paleta corta y consistente, contornos simples; personajes 2D animados con
  tweens (escala, rotación, parpadeo) en lugar de animación cuadro por cuadro.
- **Reutilizar al máximo:** una escena por sector sirve para J1 (buscar), J2 (controlar), J5 (evacuar, vista de
  plano) y 5S. Un personaje base con capas sirve para J3 y para el mentor.
- **Primer paquete:** 1 escena "taller/manufactura" + 1 personaje + 8 peligros + íconos de controles y EPP.
- **Si se usa arte generado por IA:** cuidar la consistencia de estilo entre piezas y revisar la licencia de uso
  comercial antes de publicar.
- **Contenido técnico:** cada peligro y su explicación debe revisarlo un técnico SST antes de publicarse.

## 11. Riesgos

| Riesgo | Mitigación |
|---|---|
| El arte consume todo el tiempo | Empezar con 1 escena y reutilizarla en varios juegos |
| Se siente infantil | Tono adulto, consecuencias realistas, validar con trabajadores reales |
| Rendimiento en celulares baratos | Atlas, límite de resolución, probar en un Android de gama baja desde el inicio |
| Trampas en la evaluación | Calificación en servidor, variantes aleatorias, duración mínima |
| Contenido legal incorrecto | Referencia normativa solo si está verificada; revisión por técnico SST |
| No se sabe si cuenta como horas para el SUT | Sigue sin verificar; no prometerlo en ventas |
| Alcance infinito ("varios juegos") | Plantillas + contenido; no hacer un juego nuevo sin antes llenar las plantillas existentes |

## 12. Plan por fases

1. **Prototipo J1 en Phaser** con 1 escena y 6–8 peligros, integrado al flujo actual (identificación → juego →
   certificado). Probarlo con 5 trabajadores reales en su celular: ¿lo entienden sin explicación?, ¿cuánto tardan?,
   ¿qué peligros no ven?
2. **Motor de plantillas:** eventos, calificador en servidor, `AttemptEvent`, misión de evaluación con variante aleatoria.
3. **J2 (Controla el riesgo) y J3 (Equípate)** reutilizando la escena de J1.
4. **Capa de gamificación:** mapa de progreso, estrellas, insignias, audio del mentor.
5. **J4 y J5**, y paquetes de escena por sector.
6. **Editor para el técnico:** subir una foto o ilustración de *su* planta y marcar peligros (J1 con fotos reales de
   la empresa es muy potente y casi sin costo de arte).

## 12.1 Estado del prototipo J1 (2026-12-07)

- **Hecho:** escena `apps/web/public/scenes/taller-01.svg` con 8 peligros y 4 distractores (botiquín, señal de gafas,
  taladro con guarda, trabajadora con EPP completo). Juego en Phaser 4 (`apps/web/src/app/worker/hunt-game.ts`):
  arrastrar, pellizcar, botones +/−, rueda del mouse, toque con marca verde o X roja, reloj de 2 min, vibración.
  Al terminar, la cámara muestra la escena completa con los peligros no vistos en naranja, y el trabajador ve
  la explicación de cada uno.
- **Servidor:** `POST /public/attempts/:id/hunt` recalcula la nota con los toques crudos (misma regla
  `r + hitMargin`), guarda los toques como evidencia y alimenta "Peligros que más se pasan por alto" en el panel.
  Puntaje = encontrados − (falsas alarmas − 3 gratis).
- **Limitaciones conocidas:**
  - Las posiciones de los peligros viajan al celular para dar respuesta inmediata; alguien con conocimientos
    técnicos podría leerlas. Para la evaluación definitiva: variantes aleatorias de escena o validar cada toque en el servidor.
  - El pellizco con dos dedos no se probó en un celular real (solo en el navegador de escritorio con vista móvil).
  - El cambio de largo de `scenarios.kind` se aplicó a mano en la base local: TypeORM `synchronize` intentaba
    borrar y recrear la columna. Producción necesita migraciones.

## 12.2 Experiencia del trabajador (2026-12-07)

- **Flujo en 4 pasos** (`/c/:token`): Datos → Práctica → Evaluación → Logros, con el tema de 3 colores e íconos
  Lucide, sin emojis. Las marcas del lienzo también usan el tema: primario = encontrado, secundario = falsa alarma,
  terciario = pista y peligros no encontrados.
- **Misión de práctica** (`practica-01.svg`, oficina con 3 peligros, datos en `PRACTICA_01` de `hunt-template.ts`):
  sin reloj, 3 pistas (círculo aproximado alrededor de un peligro no encontrado), y al encontrar cada peligro se
  muestra por qué es peligroso. Es opcional y no suma puntos. Se registra con `POST /public/attempts/:id/practice`
  en `attempts.practice` (encontrados, pistas, duración) y en la auditoría (`practice_completed`).
- **Estrellas**: 0 si no aprueba; 1 al aprobar, 2 desde 85 %, 3 con nota perfecta.
- **Insignias** (`apps/api/src/training/badges.ts`), calculadas en el servidor al terminar y guardadas en `attempts.badges`:
  Entrenado (completó la práctica), Autónomo (práctica sin pistas), Ojo de halcón (todos los peligros),
  Pulso firme (sin falsas alarmas), Maestro de controles (mejor control en todos los casos) y A la primera.
  Solo se muestran las que aplican al contenido de la capacitación. Ninguna premia solo la velocidad.
- **Panel**: la tabla de resultados muestra estrellas; el detalle del intento muestra práctica, estrellas e
  insignias; el CSV suma las columnas Práctica, Estrellas e Insignias. La página de verificación muestra estrellas e insignias.
- **Mi planta segura**: plano de la planta con 5 zonas, cada una ligada a un tema (`apps/api/src/training/plant.ts`):
  Taller (Identificación de peligros), Producción (Jerarquía de controles), Bodega (EPP), Cuarto eléctrico
  (Bloqueo y etiquetado) y Salidas y evacuación. Estados: **segura** (aprobó ese tema, con sus mejores estrellas),
  **con peligros** (la empresa tiene una capacitación activa del tema y aún no la aprueba; botón "Arreglar" que abre
  su enlace) y **próximamente** (no hay capacitación del tema). Al aprobar un tema por primera vez la zona se ilumina y
  aparece "Arreglaste la zona …". Se consulta con `GET /public/attempts/:id/plant`: el id del intento es la llave,
  no se busca por cédula, y solo mira datos de la empresa del intento. Se muestra en la pantalla de logros.
- **Pendiente**: mentor con audio y retos por equipo (§6). Las zonas son fijas en código y se emparejan por el
  texto del tema; si se agregan plantillas o temas nuevos, hay que sumarlos a `ZONES` y al plano.
  La práctica y sus pistas se declaran desde el celular (no hay forma de comprobarlas en el servidor).

## 13. Preguntas abiertas

- ¿Qué sectores tienen los primeros clientes? Define la primera escena.
- ¿Los técnicos SST valoran más el juego o el reporte de "peligros que nadie ve"? (validar en las entrevistas)
- ¿Audio con voz real o generada? ¿Se necesita kichwa en algún cliente?
- ¿Cuántos reintentos permite la evaluación?
- ¿Una capacitación gamificada y autoguiada cuenta como horas para el SUT? (sigue sin verificar)
