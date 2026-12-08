# Contexto del proyecto: sst-evidencia

Documento para retomar el proyecto en cualquier sesión o con cualquier persona. Fecha: 2026-12-07.

## 1. Qué es
SaaS B2B para **capacitaciones de Seguridad y Salud en el Trabajo (SST) en Ecuador**.
El trabajador aprende desde el móvil (sin instalar apps) y la empresa obtiene **evidencia auditable**
(asistencia, nota, certificado con QR) lista para cargar en el **SUT** del Ministerio del Trabajo.

**Tesis:** lo que compra la empresa es el cumplimiento y la evidencia. El **juego es el método de aprendizaje**:
el trabajador aplica el conocimiento (encuentra peligros, elige controles, se equipa, evacúa) y ese desempeño
es la evidencia. Diseño completo en `docs/03-gamificacion.md`.

## 2. Quién usa qué
- **Trabajador:** abre un enlace/QR en su celular, se identifica (cédula), hace una micro-lección con
  escenarios y preguntas (3–5 min), recibe un certificado.
- **Técnico/consultor SST (comprador):** panel web para crear capacitaciones, ver resultados, errores
  frecuentes por tema, descargar certificados y el exporte para el SUT. Canal ideal: consultores que
  atienden varias empresas pequeñas.
- **Empresa:** paga por mes según número de trabajadores.

## 3. Marco legal (Ecuador)
### Verificado
- **Decreto Ejecutivo 255** (Reglamento de Seguridad y Salud en el Trabajo): publicado en el Registro
  Oficial 554, 09-may-2024. **Deroga el Decreto 2393.**
- No usar cifras del 2393 (85 dB, pasillos de 800 mm, etc.): sacarlas del **Anexo 3** vigente
  (Norma Técnica de Seguridad e Higiene del Trabajo).
- Registro de capacitaciones en el SUT (trámite MT-021-02-02): obligatorio para empresas con
  **más de 10 trabajadores**; se registra por empresa en el módulo de Salud y Seguridad.
- Delegado de seguridad: empresas de 10 a 49 trabajadores. Técnico: desde 50 o 100 trabajadores según
  riesgo (las fuentes oficiales no coinciden del todo; confirmar en el SUT).
- Comité de seguridad: 50 o más trabajadores por centro de trabajo.

### NO verificado (confirmar antes de prometerlo en el producto)
- Artículos 15 y 16 del Decreto 255 (inducción/capacitación).
- Si una capacitación **virtual autoguiada** cuenta como horas para el SUT, y qué exige el Ministerio
  del capacitador o de la duración mínima.
- Encaje con la Ley Orgánica de Protección de Datos Personales (se guardarán cédulas y resultados).
- Acuerdos MDT-2024-196 y MDT-2025-122 (obligaciones por sector).

> Un borrador previo de otra fuente afirmaba "monitor obligatorio desde 1 trabajador" y "2393 vigente".
> Ambas afirmaciones son incorrectas.

## 4. Alcance del MVP (evidencia primero)
1. El técnico crea una capacitación → genera un **QR/enlace**.
2. El trabajador entra, se identifica, completa una **micro-lección** (escenario + preguntas).
3. Se genera un **certificado PDF con QR verificable** (fecha, hora, cédula, tema, base legal).
4. El técnico **exporta** una tabla (temas, horas, número de capacitados) para cargarla en el SUT.
5. Métricas simples: tasa de aprobación y errores frecuentes por tema.

**Cambio (2026-12-07):** los juegos en **Phaser** entran al MVP, empezando por uno solo
("Cazador de peligros"); se construyen como plantillas alimentadas por contenido JSON (ver `docs/03-gamificacion.md`).

Fuera del MVP: facturación, app nativa, integración directa al SUT.

Lecciones iniciales sugeridas (2–3): **jerarquía de controles** (eliminación, sustitución, ingeniería,
administrativos, EPP) y **emergencia y evacuación**. Después: permiso de trabajo seguro, ergonomía y cargas.

## 5. Stack y decisiones
- **API:** NestJS + TypeORM + PostgreSQL, **pnpm**. Esqueleto en `apps/api` (`/health`, `DATABASE_URL`).
- **BD y despliegue:** Railway (Postgres ya configurado por el dueño). Servicio con Root Directory
  `apps/api`; `synchronize` solo fuera de producción → **migraciones** en producción.
- **Auth/permisos/tokens:** el dueño ya los tiene resueltos en NestJS; se incorporan después (no están en este repo).
- **Multi-tenant:** `organizationId` en todas las entidades, filtrado por guard.
- **Frontend:** Angular en `apps/web` (panel del técnico + flujo del trabajador en `/c/:token`).
  Juegos en **Phaser**, cargado solo en la ruta del juego; el servidor recalcula la nota a partir de las acciones.
- **Modelo de datos previsto:** organizaciones, usuarios/técnicos, trabajadores (cédula), capacitaciones,
  lecciones, intentos/resultados, certificados (código de verificación), eventos de auditoría.

## 5b. Estilo visual
Claro y aireado, degradado menta→lima, Barlow, CTA lima en píldora, tarjetas blancas con sombra suave y sección verde bosque. Referencia: meshy.ai/es/enterprise. Ver `docs/02-estilo-visual.md` y `design/tokens.css`.

## 6. Modelo de negocio (hipótesis)
- Cobro por empresa/mes escalonado por número de trabajadores; plan gratis limitado para probar.
- Competencia: consultoras SST y plataformas de cursos en línea. Diferencial: evidencia lista para el SUT
  + experiencia móvil sin fricción.
- Restricción del dueño: desarrollo individual, aprox. 3 h/día; el contenido (arte, escenarios) es el
  mayor coste, por eso se empieza con lecciones sencillas.

## 7. Estado actual
- Repo: https://github.com/Homero22/sst-evidencia (rama `main`, remoto SSH).
- Hecho: carpeta, esqueleto NestJS, docs de análisis, push inicial.
- Hecho después (2026-12-07, sin commitear): entidades, auth JWT, panel Angular, flujo del trabajador con
  certificado y QR, exporte CSV, y prototipo del juego "Cazador de peligros" en Phaser (ver `docs/03-gamificacion.md` §12.1).
  Local: API en el puerto 3400 y web en el 4400, contra Postgres local (`apps/api/.env`).
- **No hecho:** conexión a Railway, migraciones, prueba en celulares reales.
- El primer despliegue en Railway no se ha probado.

## 8. Próximos pasos
1. Validar: 5 entrevistas con técnicos SST y confirmar con ellos/el Ministerio la validez de la
   capacitación virtual autoguiada.
2. Leer Decreto 255 + Anexo 3 y fijar los artículos que citará cada lección.
3. Conectar Railway (Root Directory `apps/api`, `DATABASE_URL`) y comprobar `GET /health`.
4. Modelar entidades TypeORM y el esquema multi-tenant; integrar el auth existente.
5. Construir el flujo QR → lección → certificado con QR → exporte SUT.

## 9. Reglas de trabajo
- Idioma de producto y documentación: español (Ecuador).
- No afirmar requisitos legales sin fuente oficial; marcar lo no verificado.
- Los datos personales (cédula) se tratan con consentimiento y política de privacidad.
