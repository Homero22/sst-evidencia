# Lección 1: Jerarquía de controles ("Arregla el taller")

Micro-lección de 4–5 min, móvil, sin instalar nada. El juego es la mecánica; cada interacción
queda registrada como evidencia.

> Pendiente de verificar (ver CONTEXTO.md §3): artículos exactos del Decreto 255 que respaldan el tema.
> No citar artículos en el certificado hasta confirmarlos en el texto oficial.

## 1. Idea de juego
Un taller con **3 peligros** (ruido, solvente químico, corte en máquina). Por cada peligro el
trabajador debe **elegir la mejor medida** entre 5 tarjetas, una por nivel de la jerarquía:

1. Eliminación 2. Sustitución 3. Controles de ingeniería 4. Controles administrativos 5. EPP

Mecánica: arrastrar/tocar la tarjeta sobre el peligro. El riesgo (medidor) baja según la eficacia de la
medida. La mejor opción da más puntos; EPP solo es válido si las anteriores no son viables.

## 2. Flujo
| Paso | Pantalla | Evidencia que se guarda |
|---|---|---|
| 1 | Entrada por QR/enlace, cédula + nombre, consentimiento de datos | `consentAt`, cédula, IP/dispositivo |
| 2 | Intro (15 s): "ordena los controles de más a menos eficaz" | `startedAt` |
| 3 | Escenario 1 (ruido) → elegir medida → feedback | respuesta, tiempo, intento |
| 4 | Escenario 2 (solvente) | ídem |
| 5 | Escenario 3 (máquina) | ídem |
| 6 | Mini-examen: 5 preguntas de opción múltiple | respuestas, nota |
| 7 | Resultado + certificado PDF con QR | `completedAt`, `score`, `certificateCode` |

## 3. Reglas de puntaje y aprobación
- Cada escenario: 0–10 pts (mejor medida 10, intermedia 5–7, EPP cuando había algo mejor 2).
- Mini-examen: 1 pt por pregunta.
- **Aprobación** (propuesta, configurable por técnico): ≥ 70 % del total.
- Reintentos permitidos; se guardan **todos** los intentos, el certificado usa el aprobado.
- El juego no puede saltarse: el certificado solo se emite si se completan los 3 escenarios y el examen.

## 4. Evidencia: qué debe poder demostrar la empresa
- Quién (cédula, nombre), cuándo (inicio/fin, zona horaria America/Guayaquil), qué tema y duración real.
- Resultado y errores por pregunta (alimenta "errores frecuentes por tema").
- Código de verificación único del certificado → página pública que confirma validez sin exponer
  datos de más (nombre parcial + tema + fecha).
- Registro de auditoría inmutable de eventos (`started`, `answered`, `completed`, `certificate_issued`).

## 5. Datos para el modelo (insumo de las entidades)
- `Training` (tema, base legal, duración, umbral de aprobación, `organizationId`)
- `Lesson` / `Scenario` (JSON de contenido: peligro, opciones, eficacia, feedback)
- `Attempt` (trabajador, training, estado, score, started/completed)
- `AttemptAnswer` (attempt, pregunta/escenario, respuesta, correcta, ms)
- `Certificate` (attempt, `code`, pdfUrl, issuedAt)
- `AuditEvent` (organizationId, tipo, payload, createdAt)

## 6. Contenido y arte (mínimo viable)
- 3 ilustraciones planas simples (SVG) de los peligros + 5 iconos de tarjetas.
- Textos de feedback por opción: por qué es más o menos eficaz (lenguaje llano, español de Ecuador).
- Sin motor de juego: HTML/CSS + JS (tap/drag). Phaser/PixiJS queda fuera del MVP.

## 7. Criterios de "hecho"
- Un trabajador completa la lección en < 5 min desde el celular.
- Cada respuesta queda guardada y el certificado se verifica por QR.
- El técnico ve tasa de aprobación y el escenario con más errores.

## 8. Preguntas abiertas
- ¿La duración declarada (5 min) puede computarse como horas para el SUT? (sin verificar)
- ¿Umbral de aprobación estándar entre técnicos? Validar en las 5 entrevistas.
- ¿Qué peligros reflejan mejor el sector de las primeras empresas piloto?
