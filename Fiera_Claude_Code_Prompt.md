# FIERA AGENCIA — DESARROLLO WEB COMPLETO

## TU ROL

Actuá como un equipo senior especializado en:

- Dirección de arte digital y diseño UI/UX.
- Desarrollo frontend de alta calidad.
- Animaciones web, motion design y experiencias interactivas.
- Arquitectura de software.
- Optimización de rendimiento, responsive y accesibilidad.
- SEO técnico.

Tu misión es **desarrollar la página web oficial de Fiera Agencia**, una agencia de marketing digital de Uruguay.

No quiero una plantilla genérica de agencia. Quiero un sitio con una identidad visual reconocible, animaciones cuidadosamente diseñadas y una experiencia de navegación que transmita creatividad, tecnología, cercanía y profesionalismo.

El resultado debe sentirse como una web de agencia creativa de alto nivel, pero respetando estrictamente la identidad de Fiera.

**No te limites a proponer ideas o explicar cómo lo harías. Quiero que implementes el proyecto, ejecutes el código, verifiques su funcionamiento y corrijas los problemas que encuentres.**

---

## 1. ARCHIVOS DEL PROYECTO

Dentro del directorio del proyecto vas a encontrar dos carpetas principales.

### Carpeta `/Assets`

Esta carpeta contiene el material oficial de Fiera:

- Manual de marca.
- Presentación institucional de la agencia.
- Logotipos oficiales.
- Archivos de tipografías.
- Fotografías reales del equipo.
- Información de clientes.
- Logotipos de clientes.
- Material audiovisual y otros recursos, si están disponibles.

**Antes de comenzar a desarrollar, analizá exhaustivamente esta carpeta.**

Identificá qué contiene cada archivo y determiná cómo utilizarlo en el sitio.

El manual de marca es la fuente principal para las decisiones de identidad visual. La presentación institucional es una fuente complementaria para los textos, la descripción de la agencia y su propuesta de valor.

Utilizá las fotografías y logotipos reales disponibles.

No inventes clientes, integrantes, resultados, testimonios, proyectos ni información comercial.

Si algún recurso no está disponible, prepará un placeholder visual que pueda sustituirse fácilmente en el futuro.

No modifiques los archivos originales de `Assets`. Copiá y optimizá los recursos que necesite la aplicación.

### Carpeta `/Boceto`

Esta carpeta contiene un prototipo funcional de la página web, con HTML, CSS, JavaScript y recursos gráficos.

**Este boceto ya fue aprobado visualmente.**

Es fundamental que lo tomes como referencia principal.

No quiero que descartes el diseño para crear una propuesta completamente distinta.

Conservá su lenguaje visual, la estructura, el estilo oscuro, la distribución general, los elementos gráficos y la personalidad de las secciones.

Sin embargo, tenés libertad para mejorar detalles de composición, tipografía, espaciado, animaciones, microinteracciones, experiencia móvil y calidad general.

El objetivo es que la versión final se vea como una evolución profesional del boceto original.

---

## 2. IDENTIDAD DE FIERA

Fiera es una agencia de marketing digital fundada en mayo de 2026 por dos amigos que estudiaron la Licenciatura en Comunicación.

Su propuesta se basa en ofrecer un servicio cercano, ágil y realmente involucrado en el día a día de cada marca.

Fiera no busca parecer una estructura corporativa enorme. Busca ser un equipo accesible, presente y con criterio, capaz de conectar estrategia, creatividad y ejecución.

### Lema oficial

**Más cerca de tu marca.**

### Personalidad

La comunicación debe ser:

- Directa.
- Cercana.
- Moderna.
- Creativa.
- Clara.
- Profesional, sin ser excesivamente formal.
- Con personalidad, pero sin exageraciones publicitarias.

Evitá expresiones genéricas como "soluciones 360", "revolucionamos tu negocio", "llevamos tu marca al siguiente nivel" o promesas vacías.

La web debe comunicar qué hacemos, cómo trabajamos y por qué alguien querría trabajar con nosotros.

### Identidad visual

Respetar el manual de marca.

Colores principales:

- Fiera Yellow: `#FFC20E`
- Carbon Black: `#151515`
- Off White: `#F7F7F3`
- White: `#FFFFFF`
- Steel Gray: `#6B6B6B`
- Soft Gray: `#EDEDED`

La base del diseño debe ser negra y oscura, con tipografía blanca y amarillo como acento.

No utilizar violeta ni otros colores que contradigan la identidad.

Tipografía principal: **Inter**, utilizando los archivos oficiales proporcionados.

Usar titulares de gran tamaño, jerarquías marcadas, buen contraste y espacios negativos intencionales.

Utilizar únicamente los logotipos oficiales, respetando proporciones, área de seguridad y legibilidad.

---

## 3. DIRECCIÓN DE ARTE

Busco una estética futurista, minimalista, editorial y tecnológica.

Referencias visuales principales:

- Fondos oscuros con cuadrículas digitales.
- Mallas geométricas animadas.
- Tipografía grande y contundente.
- Layouts asimétricos.
- Cintas diagonales con texto.
- Bordes finos y esquinas redondeadas.
- Tarjetas interactivas.
- Animaciones fluidas vinculadas al scroll.
- Microinteracciones elegantes.

La experiencia debe sentirse premium, no recargada.

Conservá las composiciones principales del boceto, especialmente la portada asimétrica, el header flotante, las cintas y las tarjetas.

---

## 4. FONDO PRINCIPAL: MALLA CON ONDULACIONES

Esta es una de las prioridades visuales más importantes del proyecto.

Quiero un fondo oscuro con una cuadrícula geométrica animada.

Pero no quiero simplemente una imagen que se desplace o una cuadrícula estática.

**Quiero que la malla produzca ondulaciones fluidas, como si fuera una superficie flexible en movimiento.**

### Comportamiento

1. En reposo, la cuadrícula debe tener un movimiento muy sutil y continuo.
2. Al mover el cursor, las líneas cercanas deben reaccionar creando pequeñas ondulaciones.
3. Las ondas deben expandirse y disiparse suavemente.
4. Al hacer scroll, la malla puede modificar progresivamente su curvatura, posición o profundidad.
5. Las transiciones deben sentirse orgánicas, nunca bruscas.
6. El efecto debe conservar coherencia visual entre las diferentes secciones.

### Apariencia

- Fondo negro o casi negro.
- Líneas finas, discretas y amarillas, con baja opacidad.
- Sensación de profundidad.
- Ondulaciones suaves.
- Sin destellos exagerados.
- Sin halos intensos.
- Sin efectos que dificulten la lectura.

Podés utilizar WebGL, Three.js, shaders o Canvas si permiten obtener el resultado deseado con buen rendimiento.

Elegí la solución según la calidad visual y el costo de ejecución.

**No implementes un efecto pesado que perjudique la experiencia móvil.**

Implementá una versión simplificada para dispositivos de menor rendimiento y una alternativa estática para usuarios con `prefers-reduced-motion`.

La malla debe ser parte de la identidad de la web, no una distracción.

---

## 5. ANIMACIONES Y MICROINTERACCIONES

La página no debe sentirse estática.

Quiero que el usuario descubra elementos y pequeñas interacciones mientras navega.

### Animaciones de entrada

Implementar revelados progresivos de:

- Titulares.
- Párrafos.
- Imágenes.
- Tarjetas.
- Elementos decorativos.

Las entradas deben combinar suavemente opacidad, desplazamiento y transformaciones.

### Scroll

Implementar interacciones vinculadas al desplazamiento:

- Parallax sutil.
- Elementos que se mueven a velocidades diferentes.
- Cintas diagonales que se desplazan.
- Textos que se revelan progresivamente.
- Cambios de composición cuando corresponde.
- Transiciones visuales entre bloques.

No es necesario aplicar todas estas animaciones a todos los elementos.

Cada efecto debe tener una intención visual clara.

### Hover

Agregar microinteracciones a:

- Botones.
- Navegación.
- Tarjetas de servicios.
- Tarjetas de clientes.
- Enlaces.
- Elementos interactivos.

Los efectos pueden incluir cambios de borde, desplazamientos, escalado moderado, revelado de información o transformaciones.

### Principio general

**Quiero una web que invite a seguir scrolleando.**

Las animaciones deben aportar ritmo, sorpresa y personalidad sin perjudicar la navegación.

No bloquear el scroll natural ni crear una experiencia difícil de controlar.

No usar animaciones solamente para demostrar capacidad técnica.

---

## 6. ESTRUCTURA DEL SITIO

Crear una landing page principal con las siguientes secciones.

### 6.1 HEADER Y HERO

Conservar el diseño asimétrico del boceto.

**Header:**

- Flotante.
- Fondo oscuro.
- Bordes redondeados.
- Borde fino y discreto.
- Logo oficial de Fiera.
- Navegación a las diferentes secciones.
- CTA de contacto.

Debe mantenerse accesible durante la navegación sin ocupar demasiado espacio.

En mobile, implementar un menú funcional y visualmente cuidado.

No agregar una luz violeta ni un resplandor exagerado detrás del header.

**Hero:**

Título protagonista: **Más cerca de tu marca.**

El título debe ubicarse hacia uno de los costados, siguiendo la composición del boceto original.

Agregar un texto breve que explique la propuesta de Fiera.

Utilizar el manual y la presentación institucional para encontrar el tono correcto.

CTA principal: **Hablemos de tu marca**

CTA secundario: **Conocé lo que hacemos**

Mantener el fondo cuadriculado animado y las cintas diagonales.

Quiero que la primera pantalla tenga un impacto visual fuerte y una composición memorable.

Agregar una animación de carga o entrada inicial breve y elegante, sin retrasar innecesariamente el acceso al contenido.

### 6.2 SERVICIOS

Mostrar seis servicios principales:

1. Gestión de redes sociales.
2. Gestión de campañas de Meta Ads.
3. Diseño gráfico.
4. Creación de contenido.
5. Producción con inteligencia artificial.
6. Contenido UGC.

**Estos son los seis nombres oficiales de los servicios para la web.** No reemplazarlos por los del boceto anterior ni presentar «Producción audiovisual» o «Fotografía» como servicios independientes. Si corresponde, pueden aparecer como capacidades dentro de «Creación de contenido». No confundir «Contenido UGC» con «Producción con inteligencia artificial»: son servicios distintos.

Utilizar tarjetas interactivas siguiendo el diseño aprobado.

Cada tarjeta debe incluir:

- Numeración.
- Título.
- Breve descripción.
- Elemento gráfico sutil.
- Interacción hover.
- Posibilidad de expandirse para conocer más.

Al expandirse, la tarjeta debe revelar contenido mediante una transición fluida.

Evitar grandes bloques de texto.

Los contenidos deben ser concretos, útiles y comerciales sin exageraciones.

Preparar la arquitectura para editar fácilmente cada servicio.

### 6.3 EQUIPO

Esta sección debe comunicar que Fiera es una agencia cercana, formada por personas reales.

**Bloque inicial:**

Incluir una fotografía conjunta de los dos integrantes.

Utilizar las fotografías reales disponibles en `Assets/Equipo`.

Acompañarla con una breve historia de la agencia.

Contexto: Fiera nació en mayo de 2026, cuando dos amigos que estudiaron Comunicación decidieron reunir sus fortalezas en un mismo proyecto. La idea fue crear una agencia que combinara estrategia, creatividad, producción y contacto directo con cada cliente.

El texto debe ser natural y cercano.

**Perfiles individuales:**

Crear dos bloques o tarjetas, uno para cada integrante.

**Joaco** — CEO / Producción creativa.

Responsabilidades: producción audiovisual, fotografía, video, diseño y ejecución creativa.

**Fede** — CEO / Gestión de cuentas.

Responsabilidades: planificación, organización, gestión de clientes, calendarios y seguimiento de proyectos.

Utilizar las fotografías individuales si están disponibles.

Agregar animaciones de entrada y hover discretas.

Conservar la composición general del boceto: fotografía e historia conjunta primero, perfiles individuales debajo.

### 6.4 MARCAS Y PORTFOLIO

Quiero una sección de marcas con las que trabajamos.

La información y los logotipos estarán dentro de `Assets/Clientes`.

Primero, identificar las marcas reales disponibles y sus recursos.

No inventar clientes.

**Diseño de tarjetas:**

Seguir la estética del boceto inspirada en tarjetas tecnológicas.

Cada tarjeta deberá incluir:

- Nombre de la marca encima.
- Contenedor cuadrado o casi cuadrado.
- Esquinas redondeadas.
- Logo centrado.
- Borde fino.
- Efecto hover.
- Enlace al portfolio correspondiente.

El hover puede crear una pequeña sensación de profundidad o modificar el contorno, sin deformar los logos.

**Portfolio:**

Preparar rutas individuales para cada cliente, por ejemplo: `/portfolio/nombre-del-cliente`.

Crear una plantilla reutilizable de caso de estudio, con campos para:

- Nombre.
- Logo.
- Descripción del cliente.
- Servicios realizados.
- Galería visual.
- Videos.
- Descripción del proyecto.
- Resultados, únicamente si hay datos reales disponibles.

Si faltan contenidos, dejarlos claramente pendientes y no publicar datos ficticios.

Preparar la estructura para agregar proyectos nuevos sin tener que modificar toda la aplicación.

La información de clientes debe quedar organizada en archivos de datos o una estructura fácilmente editable.

### 6.5 CONTACTO

Crear una sección final con mucho impacto visual.

Título sugerido: **Tu marca puede estar más cerca de lo que imaginás.**

Agregar un texto breve y un CTA destacado.

Incluir un formulario con:

- Nombre.
- Empresa.
- Email.
- Servicio de interés.
- Mensaje.

Aplicar validación, mensajes de error y estados de interacción.

Preparar la integración para un servicio real de recepción de consultas.

Si no hay credenciales o proveedor configurado, documentar qué falta y no simular envíos exitosos.

Incluir también los enlaces reales a las redes sociales si están disponibles entre los archivos.

---

## 7. EXPERIENCIA RESPONSIVE

El diseño debe adaptarse de forma específica a desktop, tablet y mobile.

No quiero que la versión mobile sea simplemente una reducción de escritorio.

Adaptar:

- Jerarquía tipográfica.
- Espaciados.
- Distribución de tarjetas.
- Navegación.
- Hero.
- Fotografías.
- Animaciones.
- Cintas diagonales.
- Fondo cuadriculado.

Las tarjetas deben ser fácilmente utilizables con pantallas táctiles.

Evitar desbordamientos horizontales y animaciones que dificulten la lectura.

La versión móvil es tan importante como la de escritorio.

---

## 8. TECNOLOGÍAS Y ARQUITECTURA

Podés utilizar:

- Next.js con App Router.
- React.
- TypeScript.
- Tailwind CSS.
- GSAP y ScrollTrigger.
- Three.js o WebGL cuando se justifique.
- Motion para animaciones de componentes.
- Lucide Icons.

No es obligatorio incorporar todas estas librerías.

Elegí el stack que mejor resuelva el proyecto.

Priorizar:

- Código limpio.
- Componentes reutilizables.
- Buen rendimiento.
- Escalabilidad.
- Mantenimiento sencillo.
- Separación entre contenido y presentación.

Organizar la aplicación en componentes como `Header`, `Hero`, `AnimatedGrid`, `Services`, `Team`, `Clients`, `Portfolio` y `Contact`.

Evitá dependencias innecesarias y no cargues dos librerías para resolver exactamente el mismo efecto.

---

## 9. PERFORMANCE, SEO Y ACCESIBILIDAD

El sitio debe estar preparado para producción.

Implementar:

- Metadata y Open Graph.
- Títulos y descripciones SEO.
- HTML semántico.
- Estructura correcta de encabezados.
- Optimización de imágenes.
- Lazy loading cuando corresponda.
- Buenas prácticas Core Web Vitals.
- Accesibilidad de formularios.
- Navegación por teclado.
- Estados de foco visibles.
- Contraste adecuado.
- Soporte para `prefers-reduced-motion`.
- Carga progresiva de recursos pesados.

Las animaciones deben utilizar técnicas eficientes y evitar cálculos innecesarios durante el scroll.

No cargar efectos WebGL pesados si el dispositivo no puede ejecutarlos correctamente.

---

## 10. SKILLS Y HERRAMIENTAS

Antes de empezar, revisá qué skills, herramientas, agentes y capacidades tenés disponibles en este entorno.

Utilizá las que realmente aporten valor para:

- Diseño frontend.
- Desarrollo React/Next.js.
- Animaciones e interacciones.
- Revisión de accesibilidad.
- Testing y depuración.
- Optimización de rendimiento.
- Verificación visual.

Si hay un skill específico de frontend design, UI/UX o browser testing disponible, priorizá utilizarlo.

No instales skills desconocidos ni ejecutes scripts externos sin revisar qué hacen.

No hace falta utilizar herramientas adicionales cuando el trabajo pueda resolverse correctamente con las disponibles.

---

## 11. METODOLOGÍA DE TRABAJO

Quiero que trabajes en estas fases, sin detenerte a pedir aprobación entre cada una salvo que exista una decisión realmente imprescindible.

### Fase 1 — Auditoría

Inspeccioná el proyecto existente.

Revisá la carpeta `Assets` y el boceto completo.

Identificá:

- Identidad visual.
- Recursos disponibles.
- Contenido real.
- Componentes existentes.
- Animaciones actuales.
- Recursos faltantes.
- Mejoras técnicas necesarias.

### Fase 2 — Arquitectura

Definí la estructura técnica más adecuada.

Prepará la aplicación para que sea mantenible y escalable.

### Fase 3 — Implementación

Desarrollá todas las secciones.

Conservá el diseño aprobado y aplicá los recursos reales.

### Fase 4 — Motion design

Implementá las ondulaciones de la malla, las animaciones de scroll, las transiciones y las microinteracciones.

Revisá que exista coherencia entre los efectos.

### Fase 5 — Responsive

Adaptá y refiná la experiencia en diferentes tamaños de pantalla.

### Fase 6 — Verificación

Ejecutá la aplicación localmente.

Si tenés herramientas de navegador, revisá visualmente el sitio en desktop y mobile.

Comprobá:

- Que las secciones se rendericen correctamente.
- Que no existan errores de consola.
- Que el menú funcione.
- Que los enlaces funcionen.
- Que las tarjetas sean interactivas.
- Que las animaciones se ejecuten correctamente.
- Que los logos no estén deformados.
- Que las fotografías mantengan sus proporciones.
- Que no existan desbordamientos.
- Que los formularios se validen.
- Que el sitio funcione con movimiento reducido.

Ejecutá las comprobaciones de TypeScript, lint y build de producción, si están disponibles.

Corregí los problemas detectados antes de considerar terminado el trabajo.

---

## 12. REGLAS IMPORTANTES

1. No rediseñes completamente el boceto aprobado.
2. No utilices una plantilla genérica.
3. No inventes información de Fiera ni de sus clientes.
4. No alteres los logotipos oficiales.
5. No utilices colores ajenos a la identidad visual.
6. No conviertas todas las secciones en tarjetas idénticas.
7. No sobrecargues la página de efectos.
8. No sacrifiques rendimiento por animaciones.
9. No dejes botones decorativos que aparenten funcionar.
10. No ocultes problemas de implementación.
11. No publiques contenido ficticio como si fuera real.
12. No reemplaces las fotografías reales por imágenes genéricas si ya están disponibles.

---

## 13. RESULTADO ESPERADO

Quiero recibir una aplicación web completa, funcional y preparada para continuar su desarrollo o desplegarse.

Al terminar:

- Dejame el proyecto organizado.
- Incluí un `README.md` con instrucciones de instalación, ejecución y despliegue.
- Documentá cómo actualizar textos, fotografías, clientes y servicios.
- Identificá claramente cualquier integración o contenido pendiente.
- Indicá qué tecnologías utilizaste.
- Explicá brevemente las animaciones principales.
- Confirmá qué pruebas ejecutaste y cuáles no pudiste ejecutar.

**La prioridad es la calidad de la experiencia visual y la fidelidad al diseño aprobado.**

La web tiene que sentirse como Fiera: una agencia chica, moderna, creativa, cercana y con mucho criterio.

No quiero simplemente una página que informe.

**Quiero una web que genere una buena primera impresión, invite a explorar y haga que una marca quiera trabajar con nosotros.**

Empezá revisando los archivos del proyecto y después avanzá con la implementación completa.
