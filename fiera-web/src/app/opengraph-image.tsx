import { ImageResponse } from 'next/og';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

export const alt = 'Fiera — Más cerca de tu marca. Agencia de marketing digital en Uruguay.';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

const assets = join(process.cwd(), 'src/assets');

// Cacheado: con Cache Components, leer archivos sin caché vuelve dinámica la
// ruta. Así la imagen se genera una vez, en el build.
async function loadAssets() {
  'use cache';
  const [extraBold, medium, logo] = await Promise.all([
    readFile(join(assets, 'og/Inter-ExtraBold.ttf')),
    readFile(join(assets, 'og/Inter-Medium.ttf')),
    readFile(join(assets, 'brand/fiera-logo-amarillo-blanco.png')),
  ]);
  return {
    extraBold: extraBold.toString('base64'),
    medium: medium.toString('base64'),
    logo: logo.toString('base64'),
  };
}

export default async function OpenGraphImage() {
  const files = await loadAssets();
  const extraBold = Buffer.from(files.extraBold, 'base64');
  const medium = Buffer.from(files.medium, 'base64');
  const logoSrc = `data:image/png;base64,${files.logo}`;

  const lines = Array.from({ length: 16 }, (_, i) => i);

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '64px 72px',
          background: '#151515',
          color: '#F7F7F3',
          fontFamily: 'Inter',
          position: 'relative',
        }}
      >
        {/* Cuadrícula */}
        {lines.map((i) => (
          <div
            key={`v${i}`}
            style={{
              position: 'absolute',
              top: 0,
              bottom: 0,
              left: i * 86,
              width: 1,
              background: 'rgba(255,194,14,0.10)',
            }}
          />
        ))}
        {lines.slice(0, 8).map((i) => (
          <div
            key={`h${i}`}
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              top: i * 86,
              height: 1,
              background: 'rgba(255,194,14,0.10)',
            }}
          />
        ))}
        {/* Cinta diagonal */}
        <div
          style={{
            position: 'absolute',
            right: -120,
            top: 150,
            width: 760,
            height: 46,
            background: '#FFC20E',
            color: '#151515',
            transform: 'rotate(-12deg)',
            display: 'flex',
            alignItems: 'center',
            fontSize: 16,
            fontWeight: 800,
            letterSpacing: 2,
            paddingLeft: 30,
          }}
        >
          MÁS CERCA DE TU MARCA + FIERA + MÁS CERCA DE TU MARCA +
        </div>

        <img src={logoSrc} width={285} height={62} alt="" />

        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <div style={{ fontSize: 112, fontWeight: 800, letterSpacing: -7, lineHeight: 0.95 }}>Más cerca</div>
          <div style={{ display: 'flex', fontSize: 112, fontWeight: 800, letterSpacing: -7, lineHeight: 0.95 }}>
            de tu&nbsp;<span style={{ color: '#FFC20E' }}>marca.</span>
          </div>
          <div style={{ marginTop: 28, fontSize: 26, fontWeight: 500, color: '#B9B9B2' }}>
            Agencia de marketing digital · Uruguay
          </div>
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: 'Inter', data: extraBold, weight: 800, style: 'normal' },
        { name: 'Inter', data: medium, weight: 500, style: 'normal' },
      ],
    },
  );
}
