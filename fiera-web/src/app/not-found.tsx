import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Página no encontrada',
  robots: { index: false },
};

export default function NotFound() {
  return (
    <main
      id="contenido"
      className="wrap"
      style={{ minHeight: '100svh', display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 28, paddingTop: 140, paddingBottom: 80 }}
    >
      <span className="eyebrow">Error 404</span>
      <h1 className="h2" style={{ fontSize: 'clamp(48px, 8vw, 120px)', fontWeight: 800 }}>
        Esta página
        <br />
        <span className="accent">se nos escapó.</span>
      </h1>
      <p className="lead">Puede que el enlace esté mal escrito o que la página ya no exista.</p>
      <div>
        <Link href="/" className="pill">
          Volver al inicio
          <span className="pill-icon">
            <ArrowUpRight />
          </span>
        </Link>
      </div>
    </main>
  );
}
