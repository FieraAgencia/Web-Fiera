# Fiera Agencia — sitio web

Sitio oficial de **Fiera**, agencia de marketing digital de Uruguay. *Más cerca de tu marca.*

Es la evolución del boceto aprobado (`../Assets/Boceto`): misma estructura, estilo oscuro, portada asimétrica, header flotante, cintas diagonales y tarjetas, ahora con contenido real, malla animada en WebGL, rutas de portfolio y formulario conectable.

---

## Tecnologías

| Pieza | Uso |
| --- | --- |
| **Next.js 16.4** (App Router, Turbopack, Cache Components) | Páginas estáticas, rutas de portfolio, API del formulario, metadata y Open Graph |
| **React 19** + **TypeScript** | Componentes |
| **CSS Modules** + variables CSS | Estilos por componente; tokens de marca en `src/app/globals.css` |
| **GSAP 3.15** (ScrollTrigger + SplitText) | Revelados, parallax y efectos de scroll. Se carga en un chunk aparte, después de la hidratación |
| **WebGL** (sin librerías) | Malla de fondo con ondulaciones |
| **Lucide** | Íconos de interfaz |
| `sharp` + `subset-font` (solo desarrollo) | Optimizar fotos, logos y tipografía desde `../Assets` |
| `playwright-core` (solo desarrollo) | Pruebas automáticas con el Chrome instalado |

No se usa Tailwind: el diseño del boceto ya estaba resuelto en CSS y portarlo a módulos fue más fiel y más simple de mantener. No hay dos librerías para el mismo efecto (Motion no se instaló: GSAP cubre las animaciones y CSS cubre las transiciones de componentes).

---

## Puesta en marcha

Requisitos: **Node.js 20.9 o superior** (probado con Node 24).

```bash
npm install
npm run dev          # http://localhost:3000
```

Producción local:

```bash
npm run build
npm start
```

Otros comandos:

```bash
npm run lint         # ESLint
npm run typecheck    # tipos de rutas + TypeScript
npm run assets       # vuelve a copiar y optimizar fotos, logos y tipografía desde ../Assets
npm run qa -- http://localhost:3000   # pruebas automáticas (requiere Google Chrome y el sitio corriendo)
```

### Variables de entorno

Copiá `.env.example` a `.env.local` (o cargalas en el hosting):

| Variable | Para qué |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | URL pública (canonical, Open Graph, sitemap). **Obligatoria al publicar.** |
| `RESEND_API_KEY`, `CONTACT_TO_EMAIL`, `CONTACT_FROM_EMAIL` | Envío del formulario por email con [Resend](https://resend.com) (opción recomendada). |
| `CONTACT_WEBHOOK_URL` | Alternativa: el formulario hace un `POST` JSON a un webhook (Formspree, Make, Zapier, n8n…). Se usa solo si Resend no está configurado. |

---

## Despliegue

**Cloudflare Workers (configurado):** el sitio corre como un Worker con el adaptador [OpenNext](https://opennext.js.org/cloudflare) (`@opennextjs/cloudflare`). El repositorio de GitHub está conectado a Workers Builds; en el panel del Worker, *Settings → Build*:

| Campo | Valor |
| --- | --- |
| Root directory | `fiera-web` |
| Build command | `npx opennextjs-cloudflare build` |
| Deploy command | `npx opennextjs-cloudflare deploy` |
| Build variables | `NEXT_PUBLIC_SITE_URL` = la URL pública (la de `workers.dev` hasta tener dominio) |

Las variables del formulario (`RESEND_API_KEY`, etc.) van en *Settings → Variables and Secrets* del Worker, no en las de build.

Archivos: `wrangler.jsonc` (el `name` tiene que coincidir con el nombre del Worker en el panel: `web-fiera`), `open-next.config.ts` (caché leída de los archivos estáticos, sin R2 ni KV), `worker.ts` y `public/_headers`. Las imágenes de `next/image` se optimizan con Cloudflare Images (binding `IMAGES`; el plan gratuito incluye 5.000 transformaciones únicas por mes, de sobra para este sitio). El Worker pesa unos 2,1 MB comprimido (límite del plan gratuito: 3 MB).

> **Limitación conocida:** OpenNext todavía no soporta del todo Cache Components (lo avisa en el build). Todas las páginas se generan en el build y se sirven ya hechas, así que funcionan; lo único que Next generaría en el momento es la página de un slug de portfolio inexistente, y ese render se cuelga en Cloudflare. `worker.ts` responde esas URLs con la página 404 antes de llegar a Next. Si en el futuro se agrega contenido dinámico (que dependa de cada visita), probarlo con `npm run cf:preview` antes de publicar.

Probar el Worker en local, con el runtime de Cloudflare: `npm run cf:preview` (http://localhost:8787). `npm run qa -- http://localhost:8787` pasa las 97 comprobaciones contra el Worker.

**Vercel:** importar el repositorio, elegir `fiera-web` como *Root Directory*, cargar las variables de entorno y desplegar. No requiere configuración extra.

**Otro hosting con Node:** `npm ci && npm run build && npm start` detrás de un proxy (Nginx, etc.). La API del formulario necesita un servidor Node; por eso el sitio no se exporta como HTML estático.

Antes de publicar:

1. Definir `NEXT_PUBLIC_SITE_URL` con el dominio real.
2. Configurar el formulario (ver *Pendientes*). Sin proveedor, el formulario **no simula envíos**: avisa que la consulta no se envió y ofrece mandarla por email o WhatsApp con el texto ya armado.
3. Si se usa Resend, verificar el dominio de `CONTACT_FROM_EMAIL`.

---

## Estructura

```
fiera-web/
├─ scripts/
│  ├─ prepare-assets.mjs     copia y optimiza recursos desde ../Assets (nunca los modifica)
│  └─ qa.mjs                 pruebas automáticas en Chrome
├─ public/
│  ├─ brand/                 isotipo vectorial
│  └─ clients/               logos de clientes
└─ src/
   ├─ app/
   │  ├─ layout.tsx          fuente, metadata global, header, footer, malla
   │  ├─ page.tsx            home
   │  ├─ portfolio/[slug]/   plantilla de caso de estudio
   │  ├─ api/contact/        recepción de consultas
   │  ├─ opengraph-image.tsx, icon.svg, apple-icon.png, robots.ts, sitemap.ts, not-found.tsx
   │  └─ globals.css         tokens de marca y estilos base
   ├─ assets/                fotos del equipo, logos de Fiera, fuentes para Open Graph
   ├─ components/
   │  ├─ background/         AnimatedGrid (WebGL) + shader
   │  ├─ layout/             Header, Footer
   │  ├─ motion/             Effects (GSAP), IntroWipe
   │  ├─ sections/           Hero, Services, KineticBand, Team, Clients, Contact
   │  ├─ portfolio/          BrandSlider, LogoScreen
   │  └─ ui/                 íconos
   ├─ content/               ← TEXTOS Y DATOS EDITABLES
   │  ├─ site.ts             contacto, redes, navegación
   │  ├─ services.ts         los seis servicios
   │  ├─ team.ts             historia y perfiles
   │  └─ clients.ts          marcas y casos de portfolio
   └─ lib/                   validación del formulario, estado de movimiento
```

---

## Cómo actualizar el contenido

Todo el contenido vive en `src/content/`. No hace falta tocar componentes.

**Textos generales, email, WhatsApp, Instagram** → `src/content/site.ts`.

**Servicios** → `src/content/services.ts`. Cada servicio tiene `title`, `summary` (tarjeta cerrada), `includes` (lo que se ve al expandir) e `icon`. El orden del array define la numeración. El `id` se usa en el formulario: si lo cambiás, el formulario lo toma solo.

**Equipo** → `src/content/team.ts` (historia, roles, textos). Para cambiar una foto, reemplazá el archivo en `src/assets/team/` manteniendo el nombre, o actualizá `Assets/Equipo` y corré `npm run assets`.

**Clientes y portfolio** → `src/content/clients.ts`:

1. Copiá el logo a `public/clients/<slug>.svg` (o `.png`).
2. Agregá un objeto con `slug`, `name`, `logo` (con su ancho y alto reales), `engagement`, `highlight`, `project`, `services`…
3. Se suma sola al slider de la home y se genera la página `/portfolio/<slug>`.

Campos del caso: `pieces` (fotos y videos en `/public/portfolio/<slug>/`, o enlaces a videos publicados; se muestran en el orden del array, cada uno con título y texto), `instagramCta` (agrega debajo de las piezas un botón grande a su Instagram). Si hay piezas, al entrar aparece abajo un aviso flotante «Ver las piezas» con una flecha animada: baja hasta ellas y se oculta cuando ya están en pantalla. Los videos (`PieceVideo`) suenan de a uno: al darle play a otro, el anterior se pausa; y se pausan al irse de la página o al cambiar de pestaña, conservando el punto (Next guarda la página oculta en lugar de desmontarla, y un video oculto seguiría sonando). En ventana flotante (picture-in-picture) siguen sonando. Además: `results` (**solo datos reales**). Si un campo está vacío o en `null`, la página lo muestra como **Pendiente** y nunca inventa contenido. `logo.scale` permite un ajuste óptico uniforme para logos con mucho margen (no deforma).

**Logos de Fiera** → `src/assets/brand/` (copiados de `Assets/Logos Fiera`). **Tipografía** → Inter oficial de `Assets/Font`, reducida a woff2 por `npm run assets`. **Colores** → variables en `:root` de `src/app/globals.css` (paleta del manual, página 10).

---

## Animaciones principales

- **Malla con ondulaciones** (`components/background`): un shader WebGL dibuja la cuadrícula amarilla por píxel sobre un plano que se deforma con tres capas: un flujo ambiental muy lento, ondas que nacen al mover el cursor (o al tocar en móvil) y se disipan, y una curvatura con rebote según la velocidad del scroll, más un leve acercamiento a medida que se avanza. Las líneas mantienen un grosor constante gracias al antialiasing por derivadas. Cada sección ajusta su intensidad (`data-grid-intensity`) y se deja de dibujar cuando el bloque claro de contacto tapa la pantalla.
  - *Completo*: escritorio, 60 fps, resolución hasta 1,5×.
  - *Liviano*: pantallas táctiles o equipos modestos, 30 fps y menor resolución.
  - *Adaptativo*: si el equipo no llega, baja la resolución, luego los fps y, como último recurso, deja un cuadro fijo.
  - *Estático*: con movimiento reducido. Sin WebGL queda una cuadrícula CSS.
- **Entrada**: en la primera visita de la sesión, las tres barras del isotipo entran y la pantalla se levanta (~1 s, sin bloquear clics); el titular sube línea por línea y las cintas entran desde los costados. Es CSS puro, así corre desde el primer pintado.
- **Scroll**: titulares revelados por línea (SplitText), tarjetas escalonadas, foto del equipo que se abre desde un recorte con parallax interno, cintas del hero que se cruzan al bajar, banda “Cerca para crear / crecer” que avanza con el scroll y bloque de contacto que se expande hasta ocupar todo el ancho, con el resaltado amarillo de “más cerca”.
- **Header Liquid Glass** (`components/layout/Header.tsx` y `liquid-glass.ts`): cápsula de vidrio claro con desenfoque, canto con brillo que sigue al cursor y tono que se adapta a lo que pasa por detrás (vidrio claro con logo amarillo y negro sobre el bloque de contacto, marcado con `data-header-tone="light"`). En Chrome, Edge y Arc con mouse suma refracción real en el borde: un mapa de desplazamiento dibujado en canvas al tamaño exacto de la cápsula y aplicado con `backdrop-filter: url(#fiera-glass)`. Safari, Firefox y celulares muestran el vidrio sin la curvatura. Con "Reducir transparencia" el header vuelve a ser sólido.
- **Slider de marcas** (`components/portfolio/BrandSlider.tsx`): la marca activa al centro con el marco iluminado y las vecinas más chicas y atenuadas. Gira en loop y se maneja con flechas, puntos, arrastre (mouse o dedo), gesto horizontal del trackpad y ← →. Clic en una vecina la trae al centro; clic en la activa abre su caso. Con teclado o lector de pantalla cada marca es un enlace directo, y el cambio se anuncia.
- **Cursor y hover**: capas del hero a distintas profundidades, botones magnéticos, borde que sigue al cursor en las tarjetas de servicio, marcas que se elevan con luz interior y logo levemente ampliado (escala uniforme), retratos que pasan de desaturados a color.
- **Accesibilidad del movimiento**: con `prefers-reduced-motion` todo el contenido queda visible sin animaciones, la malla es un cuadro fijo y GSAP ni se descarga. El control flotante para pausar el movimiento se quitó a pedido del equipo: quien necesite detenerlo usa la opción “Reducir movimiento” de su sistema. Sin ese control, las cintas y la malla no se pueden pausar desde la página (criterio WCAG 2.2.2).

---

## Pendientes y decisiones a confirmar

**Integraciones**
- **Formulario**: falta elegir proveedor y cargar credenciales (`RESEND_API_KEY` + dominio verificado, o `CONTACT_WEBHOOK_URL`). Ya tiene validación en servidor, campo trampa antispam, tiempo mínimo de completado y un límite básico por IP en memoria (para algo estricto en serverless, usar un KV o el antispam del proveedor).
- **Dominio** (`NEXT_PUBLIC_SITE_URL`). El hosting es Cloudflare Workers (ver *Despliegue*).
- No hay analítica, píxeles ni cookies. Si se agregan, sumar aviso de privacidad.

**Contenido**
- Portfolio: las siete marcas tienen sus piezas (Mercado Pago 1 video, Esencia Obrador 4 piezas, New Dream 4, FootballTime 1 video, FitLab 3 reels, Biztana 1 video, Altum Studio 4 fotos). El botón grande a Instagram está en las cuentas que gestionamos (Esencia Obrador, New Dream, FootballTime). Los textos de cada pieza se redactaron a partir de las notas del equipo: conviene una lectura final. Altum Studio figura como «Proyecto» y sin fecha de inicio, porque no venía ese dato. El material se recibe en `../Material portfolio/<marca>/` (los videos se comprimen con ffmpeg y las fotos con sharp antes de copiarlos a `public/`). Los resultados y métricas quedaron en pausa a pedido del equipo.
- Resultados: no se publicó ninguno porque no hay datos.
- Confirmar autorización para mostrar los logos de cada marca.
- El enlace de LinkedIn de Biztana apunta a `linkedin.com/company/gestana` (tal como venía en `Clientes.rtf`): confirmar que es el correcto.
- Los dos WhatsApp de la presentación se muestran sin nombre: confirmar a quién corresponde cada uno y si ambos van en la web.
- Los textos de servicios se redactaron a partir del manual (página 6) y de los seis nombres oficiales: conviene una revisión final del equipo.

**Recursos**
- Los logos de Fiera disponibles son PNG de 475 × 104 px: alcanzan para el header y el footer, pero conviene sumar los **maestros vectoriales** (SVG/PDF). El isotipo usado en la portada y el ícono es el vector extraído del manual por el boceto (mismas formas, sin alterar).
- Los logos de clientes vienen en versión blanca con brillo azulado (así están en los archivos entregados); no se modificaron. Al de Altum Studio solo se le sumó margen alrededor (viewBox) para que el brillo no quede cortado; por dentro es una imagen de 256 px, así que en grande se ve algo suave: un SVG vectorial o un PNG de 1024 px lo dejaría nítido. El de Mercado Pago es un SVG de 2,2 MB con un PNG adentro: se extrajo el PNG y se redujo a 161 KB.

**Cambios respecto al boceto** (pedidos en el brief): los seis servicios oficiales reemplazan a los del boceto; se quitaron el modo demo del formulario, los modales de portfolio (ahora son rutas `/portfolio/<slug>`) y la prueba de fotos locales; las marcas usan pantalla oscura porque los logos entregados son blancos (como en la referencia 04). A pedido del equipo, el servicio «Diseño gráfico» se muestra como **Diseño** e incluye diseño web.

---

## Pruebas

`npm run qa` ejecuta 97 comprobaciones en Chrome (headless) contra el sitio corriendo. Última ejecución contra el build de producción: **97/97 correctas**.

- Anchos 320, 390, 768, 1024, 1440 y 1920 px: sin desborde horizontal, titular del hero dentro de pantalla, todo el contenido se revela al recorrer, imágenes cargadas, `alt` presente, logos y fotos sin deformar.
- Menú móvil (abre, navega, cierra con Escape), tarjetas de servicio expandibles, preselección del servicio en el formulario.
- Slider de marcas: botón siguiente, clic en una vecina (centra sin navegar), teclado con loop, arrastre con mouse, deslizar en el celular y clic en la activa (abre el caso).
- Formulario: validación de campos vacíos y email, foco en el primer error, y sin proveedor **no muestra éxito** (ofrece email/WhatsApp con la consulta armada).
- API: validación en servidor (422), `not_configured` (503) y rechazo del campo trampa.
- Siete páginas de portfolio (200), todas con piezas cuyos archivos responden, y slug inexistente (404 real).
- Movimiento reducido: sin estados ocultos ni intro, cintas detenidas, malla estática. Malla WebGL activa y reactiva al cursor en modo normal.
- Un solo `h1`, encabezados sin saltos, foco visible, primer Tab en “Saltar al contenido”, anclas existentes, enlaces externos con `rel="noopener"`.
- Consola sin errores ni advertencias (salvo el 503 esperado del formulario sin proveedor).

También pasan `npm run lint`, `npm run typecheck` y `npm run build`. Medición local del build (Chrome, sin caché): CLS 0; LCP ~2,0 s en móvil con 4G lento y CPU ×4, ~2,2 s en escritorio en la primera visita (incluye la cortina de entrada).

**No se probó**: dispositivos físicos (iOS/Android), Safari y Firefox, un envío real del formulario (no hay credenciales), lectores de pantalla reales, ni Lighthouse en un hosting público.
