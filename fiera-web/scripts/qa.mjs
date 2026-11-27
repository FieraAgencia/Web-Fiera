// QA automatizado del sitio de Fiera con Chrome del sistema (playwright-core).
// Uso: con el sitio corriendo (npm run dev o npm start) → npm run qa -- http://localhost:3000
// Requiere Google Chrome instalado. Las capturas quedan en qa-output/ (ignorada por git).
import { chromium } from 'playwright-core';
import fs from 'node:fs';
import path from 'node:path';

const BASE = process.argv[2] || 'http://localhost:3000';
const OUT = path.resolve('qa-output');
fs.mkdirSync(OUT, { recursive: true });

const results = [];
const ok = (name, pass, detail = '') => {
  results.push({ name, pass, detail });
  console.log(`${pass ? 'OK  ' : 'FAIL'} ${name}${detail ? ' — ' + detail : ''}`);
};
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const browser = await chromium.launch({ channel: 'chrome', headless: true });
const consoleIssues = [];

async function newPage(opts = {}) {
  const ctx = await browser.newContext({ deviceScaleFactor: 1, ...opts });
  const page = await ctx.newPage();
  page.on('console', (m) => {
    if (m.type() === 'error' || m.type() === 'warning') {
      const t = m.text();
      // 503 esperado: el formulario no tiene proveedor configurado en local.
      if (t.includes('503')) return;
      if (t.includes('404') && page.url().includes('no-existe')) return;
      consoleIssues.push(`[${m.type()}] ${page.url()} :: ${t.slice(0, 300)}`);
    }
  });
  page.on('pageerror', (e) => consoleIssues.push(`[pageerror] ${page.url()} :: ${e.message}`));
  return { ctx, page };
}

async function scrollThrough(page) {
  await page.evaluate(async () => {
    const step = Math.round(innerHeight * 0.6);
    for (let y = 0; y < document.documentElement.scrollHeight; y += step) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 140));
    }
    window.scrollTo(0, document.documentElement.scrollHeight);
    await new Promise((r) => setTimeout(r, 400));
  });
  await sleep(1800);
}

/* ---------- 1. Anchos ---------- */
const widths = [
  [320, 640],
  [390, 844],
  [768, 1024],
  [1024, 768],
  [1440, 900],
  [1920, 1080],
];
for (const [w, h] of widths) {
  const isMobile = w < 768;
  const { ctx, page } = await newPage({ viewport: { width: w, height: h }, hasTouch: isMobile, isMobile });
  const res = await page.goto(BASE + '/', { waitUntil: 'networkidle' });
  ok(`[${w}] home responde 200`, res.status() === 200);
  await sleep(2200);

  const heroFit = await page.evaluate(() => {
    const h1 = document.querySelector('h1');
    return [...h1.querySelectorAll('span')].every((s) => s.getBoundingClientRect().right <= innerWidth + 1);
  });
  ok(`[${w}] titular del hero entra en pantalla`, heroFit);

  if (w === 1440 || w === 390) await page.screenshot({ path: `${OUT}/hero-${w}.png` });

  await scrollThrough(page);
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  ok(`[${w}] sin desborde horizontal`, overflow <= 0, `scrollWidth - innerWidth = ${overflow}`);

  const hidden = await page.evaluate(() =>
    [...document.querySelectorAll('[data-reveal]')]
      .filter((el) => parseFloat(getComputedStyle(el).opacity) < 0.95)
      .map((el) => el.tagName + '.' + String(el.className).slice(0, 30)),
  );
  ok(`[${w}] todo el contenido se revela al recorrer`, hidden.length === 0, hidden.slice(0, 5).join(', '));

  const imgs = await page.evaluate(() =>
    [...document.querySelectorAll('img')].map((img) => ({
      src: img.currentSrc || img.src,
      alt: img.getAttribute('alt'),
      loaded: img.complete && img.naturalWidth > 0,
      fit: getComputedStyle(img).objectFit,
      ratioNatural: img.getAttribute('width') && img.getAttribute('height') ? Number(img.getAttribute('width')) / Number(img.getAttribute('height')) : img.naturalWidth / img.naturalHeight,
      ratioBox: img.getBoundingClientRect().width / img.getBoundingClientRect().height,
    })),
  );
  const notLoaded = imgs.filter((i) => !i.loaded);
  ok(`[${w}] imágenes cargadas`, notLoaded.length === 0, notLoaded.map((i) => i.src).join(', '));
  const noAlt = imgs.filter((i) => i.alt === null);
  ok(`[${w}] todas las imágenes tienen alt`, noAlt.length === 0);
  const distorted = imgs.filter(
    (i) => i.fit !== 'contain' && i.fit !== 'cover' && Math.abs(i.ratioNatural - i.ratioBox) / i.ratioNatural > 0.015,
  );
  ok(`[${w}] logos y fotos sin deformar`, distorted.length === 0, distorted.map((i) => i.src).join(', '));

  if (w === 1440 || w === 390) await page.screenshot({ path: `${OUT}/full-${w}.png`, fullPage: true });
  await ctx.close();
}

/* ---------- 2. Interacciones (móvil) ---------- */
{
  const { ctx, page } = await newPage({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  await page.goto(BASE + '/', { waitUntil: 'networkidle' });
  await sleep(1500);
  const toggle = page.locator('header button[aria-controls="menu-movil"]');
  await toggle.click();
  await sleep(700);
  const menuVisible = await page.locator('#menu-movil a').first().isVisible();
  ok('Menú móvil se abre', menuVisible && (await toggle.getAttribute('aria-expanded')) === 'true');
  await page.locator('#menu-movil a', { hasText: 'Marcas' }).click();
  await sleep(1400);
  const closed = (await page.locator('header button[aria-controls="menu-movil"]').getAttribute('aria-expanded')) === 'false';
  const atMarcas = await page.evaluate(() => Math.abs(document.getElementById('marcas').getBoundingClientRect().top) < 200);
  ok('Menú móvil se cierra y navega a la sección', closed && atMarcas);
  // Escape cierra
  await page.getByRole('button', { name: 'Abrir menú' }).click();
  await sleep(400);
  await page.keyboard.press('Escape');
  await sleep(400);
  ok('Escape cierra el menú', (await page.locator('header button[aria-controls="menu-movil"]').getAttribute('aria-expanded')) === 'false');
  await page.screenshot({ path: `${OUT}/marcas-390.png` });
  await ctx.close();
}

/* ---------- 2b. Slider de marcas ---------- */
{
  const SLIDER = '[aria-roledescription="carrusel"]';
  const activeName = (page) =>
    page.evaluate((sel) => document.querySelector(`${sel} a[aria-current="true"] span`)?.textContent, SLIDER);
  const toSlider = (page) =>
    page.evaluate(() => {
      const el = document.getElementById('marcas');
      scrollTo(0, el.getBoundingClientRect().top + scrollY + el.offsetHeight / 2 - innerHeight / 2);
    });

  // Escritorio: botones, vecina, teclado, arrastre y clic en la activa
  {
    const { ctx, page } = await newPage({ viewport: { width: 1440, height: 900 } });
    await page.goto(BASE + '/', { waitUntil: 'networkidle' });
    await sleep(1500);
    await toSlider(page);
    await sleep(1800);
    const first = await activeName(page);
    await page.click('button[aria-label="Marca siguiente"]');
    await sleep(900);
    const second = await activeName(page);
    ok('Slider de marcas: el botón siguiente cambia la marca', !!first && !!second && first !== second, `${first} → ${second}`);

    const box = await page.locator(`${SLIDER} [data-index="0"] a`).boundingBox();
    await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
    await sleep(900);
    ok(
      'Slider de marcas: clic en una vecina la centra sin navegar',
      (await activeName(page)) === first && new URL(page.url()).pathname === '/',
    );

    await page.locator(`${SLIDER} a[aria-current="true"]`).focus();
    await page.keyboard.press('ArrowLeft');
    await sleep(900);
    const looped = await activeName(page);
    ok('Slider de marcas: teclado y loop (← desde la primera)', looped !== first && looped !== second, String(looped));

    const stage = await page.locator(`${SLIDER} > div`).first().boundingBox();
    const cx = stage.x + stage.width / 2;
    const cy = stage.y + stage.height / 2;
    await page.mouse.move(cx, cy);
    await page.mouse.down();
    for (let i = 1; i <= 10; i++) {
      await page.mouse.move(cx - i * 34, cy);
      await sleep(16);
    }
    await page.mouse.up();
    await sleep(900);
    ok(
      'Slider de marcas: arrastrar con el mouse avanza sin navegar',
      (await activeName(page)) === first && new URL(page.url()).pathname === '/',
    );

    const a = await page.locator(`${SLIDER} a[aria-current="true"]`).boundingBox();
    await page.mouse.click(a.x + a.width / 2, a.y + a.height / 2);
    await page.waitForURL('**/portfolio/**', { timeout: 8000 }).catch(() => {});
    ok('Slider de marcas: clic en la marca activa abre su caso', new URL(page.url()).pathname.startsWith('/portfolio/'), page.url());
    await ctx.close();
  }

  // Celular: deslizar con el dedo
  {
    const { ctx, page } = await newPage({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
    await page.goto(BASE + '/', { waitUntil: 'networkidle' });
    await sleep(1500);
    await toSlider(page);
    await sleep(1800);
    const before = await activeName(page);
    const cdp = await ctx.newCDPSession(page);
    const stage = await page.locator(`${SLIDER} > div`).first().boundingBox();
    const y = stage.y + stage.height / 2;
    const touch = (type, x) =>
      cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
    await touch('touchStart', 300);
    for (let i = 1; i <= 8; i++) {
      await touch('touchMove', 300 - i * 25);
      await sleep(16);
    }
    await touch('touchEnd');
    await sleep(900);
    const after = await activeName(page);
    ok('Slider de marcas: deslizar en el celular avanza', before !== after && new URL(page.url()).pathname === '/', `${before} → ${after}`);
    await ctx.close();
  }
}

/* ---------- 3. Servicios, contacto y formulario (escritorio) ---------- */
{
  const { ctx, page } = await newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto(BASE + '/', { waitUntil: 'networkidle' });
  await sleep(1500);
  const cards = page.locator('#servicios article');
  ok('Seis tarjetas de servicios', (await cards.count()) === 6);
  const titles = await page.locator('#servicios h3').allTextContents();
  ok(
    'Servicios con los nombres oficiales',
    JSON.stringify(titles) ===
      JSON.stringify([
        'Gestión de redes sociales',
        'Gestión de campañas de Meta Ads',
        'Diseño',
        'Creación de contenido',
        'Producción con inteligencia artificial',
        'Contenido UGC',
      ]),
    titles.join(' | '),
  );
  const btn = cards.nth(5).getByRole('button');
  await btn.scrollIntoViewIfNeeded();
  await btn.click();
  await sleep(900);
  const panelH = await cards.nth(5).locator('[role=region]').evaluate((el) => el.getBoundingClientRect().height);
  ok('Tarjeta de servicio se expande', (await btn.getAttribute('aria-expanded')) === 'true' && panelH > 60, `alto ${panelH}`);
  await page.screenshot({ path: `${OUT}/servicio-abierto-1440.png` });
  await cards.nth(5).getByRole('link', { name: 'Hablemos de esto' }).click();
  await sleep(1500);
  ok('“Hablemos de esto” preselecciona el servicio', (await page.locator('#contacto-servicio').inputValue()) === 'contenido-ugc');

  // Validación
  await page.getByRole('button', { name: 'Enviar consulta' }).click();
  await sleep(400);
  const errs = await page.locator('[id^=contacto-][id$=-error]').count();
  const focused = await page.evaluate(() => document.activeElement?.getAttribute('name'));
  ok('Formulario: validación de campos vacíos', errs === 3 && focused === 'nombre', `${errs} errores, foco en ${focused}`);
  await page.fill('#contacto-email', 'nombre@');
  await page.locator('#contacto-email').blur();
  ok('Formulario: email inválido', (await page.locator('#contacto-email-error').textContent())?.includes('Revisá el email'));
  await page.fill('#contacto-nombre', 'Prueba QA');
  await page.fill('#contacto-email', 'qa@ejemplo.com');
  await page.fill('#contacto-mensaje', 'Mensaje de prueba automatizada.');
  await sleep(2600); // supera el tiempo mínimo antispam
  await page.getByRole('button', { name: 'Enviar consulta' }).click();
  await page.waitForSelector('[role=alert]', { timeout: 8000 }).catch(() => null);
  const alertText = (await page.locator('form [role=alert]').textContent().catch(() => '')) || '';
  const fakeSuccess = await page.locator('text=Recibimos tu consulta').count();
  ok('Formulario sin proveedor: no simula éxito', alertText.includes('no se envió') && fakeSuccess === 0);
  const mailto = await page.locator('form [role=alert] a[href^="mailto:"]').getAttribute('href');
  ok('Alternativa por email con la consulta armada', !!mailto && decodeURIComponent(mailto).includes('Prueba QA'));
  await page.screenshot({ path: `${OUT}/form-1440.png` });

  // Encabezados
  const headings = await page.evaluate(() => [...document.querySelectorAll('h1,h2,h3')].map((h) => Number(h.tagName[1])));
  const h1s = headings.filter((n) => n === 1).length;
  let skip = false;
  for (let i = 1; i < headings.length; i++) if (headings[i] - headings[i - 1] > 1) skip = true;
  ok('Estructura de encabezados (un h1, sin saltos)', h1s === 1 && !skip, headings.join(','));

  // Teclado: primer foco = saltar al contenido
  await page.goto(BASE + '/', { waitUntil: 'networkidle' });
  await page.keyboard.press('Tab');
  const first = await page.evaluate(() => document.activeElement?.textContent?.trim());
  const outline = await page.evaluate(() => getComputedStyle(document.activeElement).outlineStyle);
  ok('Teclado: primer foco es “Saltar al contenido”', first === 'Saltar al contenido');
  await page.keyboard.press('Tab');
  await page.keyboard.press('Tab');
  const focusStyle = await page.evaluate(() => {
    const s = getComputedStyle(document.activeElement);
    return s.outlineStyle + ' ' + s.outlineWidth + ' ' + s.outlineColor;
  });
  ok('Foco visible en navegación', !focusStyle.startsWith('none'), focusStyle + ` (skip: ${outline})`);

  // Enlaces
  const links = await page.evaluate(() =>
    [...document.querySelectorAll('a[href]')].map((a) => ({ href: a.getAttribute('href'), target: a.target, rel: a.rel })),
  );
  const anchors = links.filter((l) => l.href.startsWith('#') || l.href.startsWith('/#'));
  const missing = await page.evaluate(
    (ids) => ids.filter((id) => !document.getElementById(id)),
    [...new Set(anchors.map((l) => l.href.split('#')[1]))],
  );
  ok('Anclas internas apuntan a secciones existentes', missing.length === 0, missing.join(', '));
  const ext = links.filter((l) => /^https?:/.test(l.href));
  const badExt = ext.filter((l) => l.target !== '_blank' || !l.rel.includes('noopener'));
  ok('Enlaces externos con target _blank y rel noopener', badExt.length === 0, badExt.map((l) => l.href).join(', '));
  const internal = [...new Set(links.map((l) => l.href).filter((h) => h.startsWith('/') && !h.startsWith('/#')))];
  for (const href of internal) {
    const r = await page.request.get(BASE + href);
    ok(`Ruta interna ${href}`, r.status() === 200, String(r.status()));
  }
  await ctx.close();
}

/* ---------- 4. Portfolio ---------- */
{
  const { ctx, page } = await newPage({ viewport: { width: 1440, height: 900 } });
  const slugs = ['mercado-pago', 'esencia-obrador', 'new-dream', 'footballtime', 'fitlab', 'biztana', 'altum-studio'];
  const sinPiezas = [];
  for (const slug of slugs) {
    const r = await page.goto(`${BASE}/portfolio/${slug}`, { waitUntil: 'networkidle' });
    const h1 = (await page.locator('h1').textContent())?.trim();
    const logoOk = await page.locator('main img').first().evaluate((img) => img.complete && img.naturalWidth > 0);
    ok(`Portfolio /${slug}`, r.status() === 200 && !!h1 && logoOk, `h1: ${h1}`);
    // Cada pieza: su archivo (y la portada, si es video) responde 200.
    const media = await page.evaluate(async () => {
      const urls = [
        ...[...document.querySelectorAll('figure video')].flatMap((v) => [v.getAttribute('src'), v.getAttribute('poster')]),
        ...[...document.querySelectorAll('figure img')].map((i) => i.currentSrc || i.src),
      ];
      const status = await Promise.all(urls.map((u) => fetch(u, { method: 'HEAD' }).then((x) => x.status)));
      return { count: document.querySelectorAll('figure').length, ok: status.every((x) => x === 200) };
    });
    if (media.count === 0 || !media.ok) sinPiezas.push(`${slug} (${media.count} piezas, archivos ok: ${media.ok})`);
  }
  ok('Todas las marcas tienen piezas y sus archivos responden', sinPiezas.length === 0, sinPiezas.join(', '));
  await sleep(1500);
  await page.screenshot({ path: `${OUT}/portfolio-1440.png`, fullPage: true });

  // Esencia Obrador: piezas reales en orden y botón al perfil de Instagram.
  await page.goto(`${BASE}/portfolio/esencia-obrador`, { waitUntil: 'networkidle' });
  const eo = await page.evaluate(async () => {
    const assets = [
      ...[...document.querySelectorAll('figure video')].flatMap((v) => [v.getAttribute('src'), v.getAttribute('poster')]),
      ...[...document.querySelectorAll('figure img')].map((i) => i.currentSrc),
    ];
    const status = await Promise.all(assets.map((u) => fetch(u, { method: 'HEAD' }).then((r) => r.status)));
    const ig = document.querySelector('[data-header-tone="light"] a[href*="instagram.com"]');
    return {
      order: [...document.querySelectorAll('figcaption strong')].map((s) => s.textContent),
      videos: [...document.querySelectorAll('figure video')].map((v) => v.preload),
      assetsOk: status.every((s) => s === 200),
      ig: ig && { href: ig.href, target: ig.target, rel: ig.rel },
      pending: !!document.querySelector('[class*="pendingTag"]'),
    };
  });
  ok(
    'Esencia Obrador: 4 piezas en orden, archivos disponibles',
    eo.order.join('|') === 'Spot publicitario|Evento corporativo|Contenido para redes|Fotografía de producto' &&
      eo.assetsOk &&
      !eo.pending,
    eo.order.join(', '),
  );
  ok('Esencia Obrador: los videos no se descargan hasta darles play', eo.videos.length === 2 && eo.videos.every((p) => p === 'none'));
  ok(
    'Esencia Obrador: botón al perfil de Instagram en otra pestaña',
    eo.ig?.href === 'https://www.instagram.com/esenciaobrador/' && eo.ig.target === '_blank' && eo.ig.rel.includes('noopener'),
    JSON.stringify(eo.ig),
  );
  // Aviso flotante "Ver las piezas": aparece al entrar, baja a las piezas y se oculta.
  await page.goto(`${BASE}/portfolio/esencia-obrador`, { waitUntil: 'networkidle' });
  await sleep(1500);
  const cue = page.locator('a[href="#piezas"]');
  const cueShown = () => cue.evaluate((el) => el.hasAttribute('data-shown') && getComputedStyle(el).visibility === 'visible');
  const shownAtLoad = await cueShown();
  await cue.click();
  await sleep(1800);
  const piezasTop = await page.evaluate(() => document.getElementById('piezas').getBoundingClientRect().top);
  const hiddenAfter = !(await cueShown());
  ok(
    'Aviso "Ver las piezas": aparece al entrar, lleva a las piezas y se oculta',
    shownAtLoad && piezasTop > 60 && piezasTop < 260 && hiddenAfter,
    `visible al entrar: ${shownAtLoad}, piezas a ${Math.round(piezasTop)}px, oculto después: ${hiddenAfter}`,
  );

  // Videos: suena uno solo a la vez y se pausan al irse de la página (Next la
  // guarda oculta, sin desmontarla). Se reproducen sin sonido para que el
  // navegador permita el play sin un clic.
  await page.goto(`${BASE}/portfolio/new-dream`, { waitUntil: 'networkidle' });
  const states = () => page.evaluate(() => window.__qaVids.map((v) => (v.paused ? 'pausa' : 'play')).join(','));
  await page.evaluate(() => {
    window.__qaVids = [...document.querySelectorAll('main figure video')];
    window.__qaVids.forEach((v) => (v.muted = true));
  });
  const playNth = (i) => page.evaluate((n) => window.__qaVids[n].play(), i);
  await playNth(0);
  await sleep(600);
  const first = await states();
  await playNth(1);
  await sleep(600);
  const second = await states();
  ok(
    'Videos: al dar play a otro, el que sonaba se pausa',
    first === 'play,pausa,pausa' && second === 'pausa,play,pausa',
    `primero: ${first} · después: ${second}`,
  );
  await page.locator('a[href="/portfolio/footballtime"]').first().click();
  await page.waitForURL('**/portfolio/footballtime');
  await sleep(800);
  const left = await page.evaluate(() => ({
    sameDoc: Array.isArray(window.__qaVids),
    states: window.__qaVids.map((v) => (v.paused ? 'pausa' : 'play')).join(','),
    at: window.__qaVids[1].currentTime,
  }));
  ok(
    'Videos: al irse de la página se pausan y conservan el punto',
    left.sameDoc && left.states === 'pausa,pausa,pausa' && left.at > 0,
    `navegación sin recarga: ${left.sameDoc}, estados: ${left.states}, iba en ${left.at.toFixed(1)} s`,
  );
  // Al ocultarse la pestaña. Playwright mantiene siempre la página como
  // visible, así que se simula el cambio de visibilidad que hace el navegador.
  await page.goto(`${BASE}/portfolio/new-dream`, { waitUntil: 'networkidle' });
  const tab = await page.evaluate(async () => {
    const v = document.querySelector('main figure video');
    v.muted = true;
    await v.play();
    const playing = !v.paused;
    Object.defineProperty(document, 'hidden', { configurable: true, get: () => true });
    Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => 'hidden' });
    document.dispatchEvent(new Event('visibilitychange'));
    return { playing, paused: v.paused };
  });
  ok('Videos: se pausan al cambiar de pestaña', tab.playing && tab.paused, JSON.stringify(tab));

  await page.goto(`${BASE}/portfolio/biztana`, { waitUntil: 'networkidle' });
  ok(
    'Marca sin Instagram (Biztana): sin botón de Instagram, con aviso a las piezas',
    (await page.locator('[data-header-tone="light"] a[href*="instagram.com"]').count()) === 0 &&
      (await page.locator('a[href="#piezas"]').count()) === 1,
  );

  const nf = await page.goto(`${BASE}/portfolio/no-existe`);
  ok('Slug inexistente devuelve 404', nf.status() === 404);
  await ctx.close();
}

/* ---------- 5. Movimiento reducido ---------- */
{
  const { ctx, page } = await newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
  await page.goto(BASE + '/', { waitUntil: 'networkidle' });
  await sleep(600);
  const state = await page.evaluate(() => ({
    fx: document.documentElement.classList.contains('fx'),
    intro: document.documentElement.classList.contains('intro'),
    hidden: [...document.querySelectorAll('[data-reveal]')].filter((el) => parseFloat(getComputedStyle(el).opacity) < 0.99).length,
    marquee: getComputedStyle(document.querySelector('[class*=tapeTrack]')).animationDuration,
    toggle: document.querySelector('[aria-pressed]')?.getAttribute('aria-label'),
  }));
  ok('Movimiento reducido: sin estados ocultos ni intro', !state.fx && !state.intro && state.hidden === 0, JSON.stringify(state));
  ok('Movimiento reducido: cintas detenidas', parseFloat(state.marquee) < 0.01, state.marquee);
  // La malla dibuja un único cuadro: el canvas no cambia entre dos muestras
  const a = await page.locator('canvas').screenshot();
  await sleep(700);
  const b = await page.locator('canvas').screenshot();
  ok('Movimiento reducido: malla estática', Buffer.compare(a, b) === 0);
  await page.screenshot({ path: `${OUT}/reduced-1440.png` });
  await ctx.close();
}

/* ---------- 6. Malla animada (movimiento normal) ---------- */
{
  const { ctx, page } = await newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto(BASE + '/', { waitUntil: 'networkidle' });
  await sleep(1500);
  const state = await page.evaluate(() => document.querySelector('[data-state]')?.dataset.state);
  ok('Malla WebGL inicializada', state === 'ready', state);
  await page.mouse.move(900, 300);
  const a = await page.locator('canvas').screenshot();
  await page.mouse.move(1100, 420, { steps: 8 });
  await sleep(250);
  const b = await page.locator('canvas').screenshot();
  ok('Malla reacciona al cursor / se mueve', Buffer.compare(a, b) !== 0);
  await ctx.close();
}

/* ---------- 7. API ---------- */
{
  const { ctx, page } = await newPage();
  const bad = await page.request.post(BASE + '/api/contact', { data: { nombre: '', email: 'x', mensaje: '' } });
  ok('API valida en servidor (422)', bad.status() === 422);
  const good = await page.request.post(BASE + '/api/contact', {
    data: { nombre: 'QA', email: 'qa@ejemplo.com', mensaje: 'Prueba de API sin proveedor.', servicio: 'meta-ads', startedAt: Date.now() - 10000 },
  });
  const body = await good.json();
  ok('API sin proveedor responde not_configured (503)', good.status() === 503 && body.code === 'not_configured');
  const bot = await page.request.post(BASE + '/api/contact', {
    data: { nombre: 'Bot', email: 'bot@ejemplo.com', mensaje: 'Spam spam spam spam', website: 'http://spam', startedAt: Date.now() - 10000 },
  });
  ok('API rechaza el campo trampa (honeypot)', bot.status() === 400);
  await ctx.close();
}

ok('Consola sin errores ni advertencias', consoleIssues.length === 0, consoleIssues.slice(0, 8).join('\n   '));

await browser.close();
const failed = results.filter((r) => !r.pass);
console.log(`\n${results.length - failed.length}/${results.length} comprobaciones correctas`);
fs.writeFileSync(path.join(OUT, 'results.json'), JSON.stringify({ results, consoleIssues }, null, 2));
process.exit(failed.length ? 1 : 0);
