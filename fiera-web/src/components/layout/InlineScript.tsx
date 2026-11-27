'use client';

/**
 * Script inline que corre antes del primer pintado (patrón de la guía
 * "Preventing flash before hydration" de Next.js 16).
 * En el servidor se emite como JavaScript; si React lo vuelve a renderizar en
 * el cliente se marca como text/plain para que no se ejecute dos veces ni
 * genere advertencias.
 */
export default function InlineScript({ html }: { html: string }) {
  return (
    <script
      type={typeof window === 'undefined' ? 'text/javascript' : 'text/plain'}
      suppressHydrationWarning
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
