'use client';

/**
 * Aviso flotante para bajar a las piezas del caso.
 *
 * La ficha de la marca ocupa casi toda la primera pantalla y las piezas
 * quedan más abajo, fuera de vista. Este botón aparece abajo al centro al
 * entrar, con una flecha que invita a bajar, y se va solo cuando las piezas
 * ya están en pantalla (vuelve si se sube de nuevo). Al tocarlo, baja hasta ellas.
 */
import { useEffect, useState } from 'react';
import { ArrowDown } from 'lucide-react';
import styles from './ScrollCue.module.css';

export default function ScrollCue({ target, label }: { target: string; label: string }) {
  const [ready, setReady] = useState(false);
  const [below, setBelow] = useState(false);

  useEffect(() => {
    const section = document.getElementById(target)?.closest('section');
    if (!section) return;
    // Visible mientras el bloque de piezas siga por debajo de la pantalla.
    const io = new IntersectionObserver(
      ([entry]) => setBelow(!entry.isIntersecting && entry.boundingClientRect.top > 0),
      { rootMargin: '0px 0px -12% 0px' },
    );
    io.observe(section);
    // Entra un poco después que el resto de la página, para no competir con su animación.
    const t = window.setTimeout(() => setReady(true), 900);
    return () => {
      io.disconnect();
      window.clearTimeout(t);
    };
  }, [target]);

  const shown = ready && below;

  return (
    <a href={`#${target}`} className={styles.cue} data-shown={shown || undefined}>
      <span className={styles.label}>{label}</span>
      <span className={styles.icon}>
        <ArrowDown size={18} strokeWidth={2.2} aria-hidden="true" />
      </span>
    </a>
  );
}
