# Fiera: dirección para continuar este prototipo

## Objetivo

Convertir este boceto aprobado visualmente en la web de Fiera. No rediseñar
la identidad ni sustituirlo por una plantilla genérica. Primero ejecutar y revisar
los archivos existentes. La tarea original pedía un boceto, no el sitio final.

## Fuente de verdad

1. Instrucciones del cliente: estructura y seis servicios descritos aquí.
2. `referencias/Manual-de-marca.pdf`: identidad, voz, logo, historia y roles.
3. Cuatro imágenes en `referencias/`: dirección de fondo, hero, header y marcas.
4. Este HTML/CSS/JS: traducción funcional de esa dirección visual.

## Mantener

- Negro/carbono #151515, blanco/off-white e Inter. Amarillo #FFC20E como acento.
- Nada de violeta por defecto: las referencias violetas se adaptaron al manual.
- Header flotante, alargado y redondeado, con borde fino; sin haz luminoso.
- Hero alineado a la izquierda: "Más cerca de tu marca.". Gráfica a la derecha.
- Cintas diagonales y grilla sutilmente deformada/animada.
- Logo con sus proporciones originales, sin rotación, sombras ni degradados.
- Orden: hero, servicios, equipo, marcas/portfolios, contacto y footer.
- Servicios: redes sociales, Meta Ads, diseño gráfico, producción audiovisual,
  producción con IA y fotografía.
- Equipo: foto de ambos con historia; debajo Joaco a la izquierda y Fede a la
  derecha en escritorio. En móvil, apilados. Roles según el manual.
- Marcas: nombre encima, marco de borde claro, cuadrado blanco y logo dentro.
  Cada tarjeta abrirá su portfolio. Hoy son ejemplos, nunca clientes reales.
- Voz rioplatense, directa, cercana, sin "disruptivo", "360" ni promesas vacías.
- Scroll nativo, efectos progresivos, respuesta al hover, teclado y pantalla táctil.
- Respeto por `prefers-reduced-motion`, control de pausa y contenido accesible.

## Arquitectura actual

HTML, CSS y JavaScript sin framework ni proceso de compilación. Es suficiente
para validar el diseño. Cambiar de stack solo cuando aporte algo concreto;
conservar el resultado visual y el comportamiento. No instalar dependencias
pesadas solamente para reproducir efectos que ya están resueltos.

## Datos que faltan

Fotos reales del equipo, logos maestros, clientes autorizados, casos de portfolio,
email/WhatsApp/Instagram definitivos, dominio, hosting y destino de consultas.
No inventar esos datos. Tampoco inventar cifras, resultados, testimonios o clientes.
Las selecciones locales de foto no se guardan: para publicarlas, agregar assets
reales y referencias persistentes a esos archivos.

## De demo a producción

El formulario NO envía. Su función es preparar un texto de prueba y copiarlo.
No convertir la confirmación en "enviado" hasta verificar una respuesta real del
backend. Validar en servidor, no solo en navegador. Incorporar medidas antispam
y las decisiones de privacidad necesarias para la implementación elegida.

Los portfolios son modales demostrativos. Cuando haya contenido real pueden
convertirse en rutas individuales, preservando accesibilidad, botones de regreso
y enlaces compartibles. Reemplazar los SVG extraídos del manual por los maestros.

Revisar navegadores adicionales, fuentes, contraste, tamaños táctiles, imágenes
responsive, carga diferida y rendimiento. Mantener la proporción de los logos.
No publicar las etiquetas de boceto o contenido de muestra como trabajo real.
