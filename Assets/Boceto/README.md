# Fiera / Boceto web interactivo v1

Una primera versión visual y navegable, no un sitio publicado.

## Ver la web

Abrí `index.html` en un navegador moderno. No hace falta instalar dependencias,
compilar ni conectar una cuenta. Los archivos `styles.css`, `app.js` y la carpeta
`assets` deben permanecer junto al HTML.

El archivo independiente `Fiera-boceto-interactivo.html`, entregado por separado,
contiene el HTML, CSS, JavaScript y los logos en un solo archivo. Es la opción
más sencilla para revisar el diseño.

La tipografía Inter se solicita a Google Fonts de forma no bloqueante cuando hay
conexión. Sin conexión se usa Inter local, si existe, o Arial/Helvetica. Las
interacciones no dependen de bibliotecas, fuentes ni servicios externos.
No se distribuyen archivos de fuentes.

## Qué contiene

- Header fijo y redondeado, sin haz de luz violeta; menú desplegable en móvil.
- Hero asimétrico: mensaje a la izquierda y composición de cintas a la derecha.
- Grilla dibujada en canvas, con movimiento ambiental, respuesta al puntero y al scroll.
- Seis servicios desplegables: redes, Meta Ads, diseño, audiovisual, IA y fotografía.
- Equipo: espacio para foto conjunta, relato y perfiles de Joaco y Fede.
- Cuatro marcas de ejemplo con nombre arriba, recuadro blanco y portfolio modal.
- Contacto de demostración: prepara y permite copiar una consulta, sin enviarla.
- Diseño adaptable, indicadores de recorrido, apariciones al hacer scroll y hover.
- Control de pausa y respeto por la preferencia de movimiento reducido del sistema.

## Probar las interacciones

1. Navegá con el header y abrí "Qué incluye" en un servicio.
2. "Hablemos de esto" baja al formulario y selecciona ese servicio.
3. En Equipo, "Probá con una foto" reemplaza el espacio principal. El signo +
   en cada retrato permite hacer lo mismo con una foto individual.
4. Tocá una marca para abrir el portfolio de ejemplo. Cerralo con X o Escape.
5. Completá el formulario y elegí "Preparar consulta" para ver el mensaje.
6. Usá el control de movimiento, abajo a la derecha, para pausar o reanudar.

Las fotos seleccionadas usan URLs temporales del navegador: no se suben,
no se guardan y no quedan incluidas en el HTML. Desaparecen de la vista al recargar.
Se aceptan JPG, PNG y WebP de hasta 12 MB.

## Archivos

- `index.html`: estructura y textos provisionales.
- `styles.css`: identidad, componentes, responsive y animaciones CSS.
- `app.js`: canvas, scroll, menú, formularios, modales y fotos locales.
- `assets/fiera-logo.svg`: logo extraído como trazados del PDF entregado.
- `assets/fiera-isotipo.svg`: isotipo extraído del mismo PDF.
- `CLAUDE.md`: guía para continuar el desarrollo sin perder la dirección visual.
- `PRUEBAS.md`: alcance y resultado de la verificación del prototipo.
- `referencias/`: el manual y las cuatro imágenes proporcionadas por el usuario.

## Base de marca

Manual de marca, página 10: #FFC20E, #151515, #F7F7F3, #FFFFFF, #6B6B6B y #EDEDED.
Manual, página 11: Inter como sistema tipográfico.
Manual, páginas 2, 3 y 5: cercanía, contacto directo e historia de la agencia.
Manual, página 4: Joaco, producción creativa; Fede, gestión de cuentas.
Manual, páginas 8 y 9: versiones del logo y normas de uso.
Manual, página 12: voz directa y cercana, sin promesas vacías.

Se adaptó la estética violeta de las inspiraciones al amarillo de Fiera.
Las seis tarjetas siguen la selección solicitada por el usuario, aunque el manual
agrupa los servicios en cuatro áreas. No se añadió diseño web como séptimo servicio.

Los SVG del boceto son extracciones de la versión presente en el PDF: no son
los archivos maestros originales. Sustituirlos por esos archivos antes de publicar.
No se rotó, deformó ni aplicó degradado al logo.

## Referencias externas de estructura

Consultadas para orientar la organización de navegación, servicios, equipo y
trabajos, sin reutilizar sus textos, fotografías ni casos:

- Locomotive: https://locomotive.ca/en
- We Are Social: https://wearesocial.com/es/

La dirección visual principal proviene de las imágenes y del manual del usuario.

## Antes de publicar

Reemplazar todas las fotos, nombres/logos de marcas y portfolios provisionales.
Confirmar textos, datos de contacto y derechos de uso de las imágenes.
Conectar el formulario a un destino real, con validación de servidor, medidas
antispam y tratamiento de datos adecuado; decidir si Google Fonts se conserva
como dependencia externa. No hay píxeles, cookies de seguimiento ni analítica.

El HTML tiene `noindex,nofollow` intencionalmente. Retirarlo solamente cuando la
web tenga contenido real y esté lista para publicarse. Revisar accesibilidad,
SEO, rendimiento, privacidad y comportamiento en Safari/Firefox antes de lanzar.
