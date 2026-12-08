# Estilo visual v1

Referencia de estilo: https://www.meshy.ai/es/enterprise (solo lenguaje visual: color, tipografía y formas;
no se copian textos, logos ni imágenes). Tokens en `design/tokens.css`.

## Rasgos
- **Claro y aireado.** Fondo blanco; el hero lleva un degradado suave menta (#CFF5EE) → blanco → lima (#E6F7C8).
- **Tipografía:** Barlow. Titulares 600, interlineado ~1.1, tracking −0.02em. Subtítulos en gris (62 % negro).
  Etiquetas pequeñas en mayúsculas con espaciado ancho (`.eyebrow`). Autoalojar el woff2 (latin) en producción.
- **Acento único:** verde lima (#9CFF57) con texto oscuro para el CTA principal, en forma de píldora y con brillo suave.
  Verde #2E9B2E para cifras y estados correctos.
- **Tarjetas:** blancas, radio 20 px, borde casi invisible y sombra difusa. Chips flotantes pequeños con punto verde.
- **Sección oscura:** verde bosque #061A0F con esquinas superiores de 40 px, para el bloque de valor/cumplimiento y el pie.
- **Botones secundarios:** negro sólido (8 px) o blanco con borde; cabecera con "Contactar" + "Registrarse".
- **Movimiento:** discreto; respeta `prefers-reduced-motion`.

## Cómo aplicarlo al producto
- **Landing (B2B, para técnicos SST):** hero con titular corto, un CTA lima ("Solicitar demo"), tira de métricas
  (p. ej. "capacitaciones registradas", "certificados verificables") y tarjetas con capturas del panel y del certificado.
- **Panel del técnico:** fondo blanco/gris muy claro, tarjetas con sombra suave, cifras en verde, tablas limpias.
- **Experiencia del trabajador (móvil):** mismo sistema pero más contraste y botones grandes (≥48 px); las
  lecciones usan tarjetas blancas sobre el degradado y feedback correcto/incorrecto con verde y un rojo sobrio.
- **Accesibilidad:** el lima solo con texto oscuro (nunca blanco sobre lima); comprobar contraste AA en gris de subtítulos.

## Pendiente
- Definir color de error/advertencia compatible con la paleta.
- Elegir librería de componentes del frontend y mapear estos tokens.
