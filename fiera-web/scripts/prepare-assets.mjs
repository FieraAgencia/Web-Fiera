/**
 * Copia y optimiza los recursos oficiales de `../Assets` para la web.
 *
 * - Nunca modifica los archivos originales: solo lee de `../Assets`.
 * - Es idempotente: se puede volver a ejecutar cuando cambien las fotos,
 *   los logos o la tipografía (`npm run assets`).
 *
 * Salidas:
 *   src/app/fonts/inter-var.woff2        Inter variable oficial, subset latino
 *   src/assets/og/*.ttf                  Inter estática para la imagen Open Graph
 *   src/assets/brand/*.png               Logos oficiales de Fiera (PNG maestros)
 *   src/assets/team/*.jpg                Fotos del equipo, redimensionadas
 *   public/brand/fiera-isotipo.svg       Isotipo vectorial
 *   public/clients/*                     Logos de clientes
 *   src/app/apple-icon.png               Ícono para iOS
 */
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import subsetFont from 'subset-font';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const source = path.resolve(root, '..', 'Assets');
const out = (...p) => path.join(root, ...p);
const src = (...p) => path.join(source, ...p);

async function ensureDir(file) {
  await fs.mkdir(path.dirname(file), { recursive: true });
}

async function copy(from, to) {
  await ensureDir(to);
  await fs.copyFile(from, to);
  console.log('copiado   ', path.relative(root, to));
}

async function photo(from, to, width) {
  await ensureDir(to);
  await sharp(from)
    .rotate()
    .resize({ width, withoutEnlargement: true })
    .jpeg({ quality: 84, mozjpeg: true, progressive: true })
    .toFile(to);
  const { size } = await fs.stat(to);
  console.log('foto      ', path.relative(root, to), `${Math.round(size / 1024)} KB`);
}

/* ---------- Tipografía: Inter oficial ---------- */
function rangeChars(ranges) {
  let chars = '';
  for (const [a, b] of ranges) for (let c = a; c <= b; c++) chars += String.fromCodePoint(c);
  return chars;
}
const latin = rangeChars([
  [0x20, 0x7e], // ASCII
  [0xa0, 0xff], // Latin-1 (á, é, í, ó, ú, ñ, ü, ¿, ¡, º, ª, ©, ×)
  [0x131, 0x131],
  [0x152, 0x153],
  [0x2c6, 0x2c6],
  [0x2da, 0x2da],
  [0x2dc, 0x2dc],
  [0x2000, 0x206f], // puntuación general (— – “ ” ‘ ’ … ·)
  [0x20ac, 0x20ac],
  [0x2122, 0x2122],
  [0x2190, 0x2199], // flechas ← ↑ → ↓ ↗ ↘
  [0x2212, 0x2212],
  [0x2215, 0x2215],
]);

async function fonts() {
  const variable = await fs.readFile(src('Font', 'Inter-VariableFont_opsz,wght.ttf'));
  const woff2 = await subsetFont(variable, latin, { targetFormat: 'woff2' });
  const target = out('src', 'app', 'fonts', 'inter-var.woff2');
  await ensureDir(target);
  await fs.writeFile(target, woff2);
  console.log('fuente    ', path.relative(root, target), `${Math.round(woff2.length / 1024)} KB`);

  // ImageResponse (Open Graph) necesita TTF/OTF estáticos.
  await copy(src('Font', 'Inter_28pt-ExtraBold.ttf'), out('src', 'assets', 'og', 'Inter-ExtraBold.ttf'));
  await copy(src('Font', 'Inter_18pt-Medium.ttf'), out('src', 'assets', 'og', 'Inter-Medium.ttf'));
}

/* ---------- Logos de Fiera ---------- */
async function brand() {
  // Manual de marca, página 8: dos principales y tres monocromáticos.
  const logos = {
    'Asset 1.png': 'fiera-logo-amarillo-blanco.png', // principal, fondos oscuros
    'Asset 2.png': 'fiera-logo-amarillo-negro.png', // principal, fondos claros
    'Asset 4.png': 'fiera-logo-amarillo.png',
    'Asset 5.png': 'fiera-logo-negro.png',
    'Asset 6.png': 'fiera-logo-blanco.png',
  };
  for (const [from, to] of Object.entries(logos)) {
    await copy(src('Logos Fiera', from), out('src', 'assets', 'brand', to));
  }
  // Isotipo vectorial (trazados extraídos del manual oficial, sin alterar).
  await copy(src('Boceto', 'assets', 'fiera-isotipo.svg'), out('public', 'brand', 'fiera-isotipo.svg'));

  // Ícono iOS: isotipo sobre Carbon Black con área de seguridad.
  const iso = await fs.readFile(src('Boceto', 'assets', 'fiera-isotipo.svg'));
  const isoPng = await sharp(iso, { density: 600 }).resize({ height: 96 }).png().toBuffer();
  const target = out('src', 'app', 'apple-icon.png');
  await sharp({ create: { width: 180, height: 180, channels: 4, background: '#151515' } })
    .composite([{ input: isoPng, gravity: 'center' }])
    .png()
    .toFile(target);
  console.log('ícono     ', path.relative(root, target));
}

/* ---------- Equipo ---------- */
async function team() {
  await photo(src('Equipo', 'Juntos.jpg'), out('src', 'assets', 'team', 'juntos.jpg'), 1500);
  await photo(src('Equipo', 'Joaco.jpg'), out('src', 'assets', 'team', 'joaco.jpg'), 1100);
  await photo(src('Equipo', 'Fede.jpg'), out('src', 'assets', 'team', 'fede.jpg'), 1100);
}

/* ---------- Clientes ---------- */
async function clients() {
  const svgs = {
    'Logo Biztana.svg': 'biztana.svg',
    'Logo Esencia Obrador.svg': 'esencia-obrador.svg',
    'Logo FitLab.svg': 'fitlab.svg',
    'Logo FootballTime.svg': 'footballtime.svg',
    'Logo New Dream.svg': 'new-dream.svg',
  };
  for (const [from, to] of Object.entries(svgs)) {
    await copy(src('Clientes', from), out('public', 'clients', to));
  }

  // El SVG de Mercado Pago es un contenedor de 2,2 MB con un PNG incrustado.
  // Se extrae el PNG (sin modificar el dibujo) y se reduce a un tamaño web.
  const mp = await fs.readFile(src('Clientes', 'Logo Mercado Pago.svg'), 'utf8');
  const match = mp.match(/href="data:image\/png;base64,([^"]+)"/);
  if (!match) throw new Error('No se encontró el PNG incrustado en el logo de Mercado Pago.');
  const target = out('public', 'clients', 'mercado-pago.png');
  await ensureDir(target);
  await sharp(Buffer.from(match[1], 'base64'))
    .resize({ width: 960 })
    .png({ compressionLevel: 9, effort: 10 })
    .toFile(target);
  const { size } = await fs.stat(target);
  console.log('logo      ', path.relative(root, target), `${Math.round(size / 1024)} KB`);
}

await fonts();
await brand();
await team();
await clients();
console.log('\nListo. Los archivos originales de Assets no se modificaron.');
