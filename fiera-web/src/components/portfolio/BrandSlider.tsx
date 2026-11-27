'use client';

/**
 * Slider de marcas: la marca activa al centro, grande y con el marco
 * iluminado; las vecinas a los costados, más chicas y atenuadas. Gira en
 * loop y se maneja con flechas, puntos, arrastre (mouse o dedo), gesto
 * horizontal del trackpad y teclado (← →).
 *
 * - Clic en una marca del costado: la trae al centro.
 * - Clic en la marca del centro: abre su caso en /portfolio/<slug>.
 * - Con teclado o lector de pantalla, cada marca es un enlace directo.
 */
import Link from 'next/link';
import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react';
import type { Client } from '@/content/clients';
import LogoScreen from './LogoScreen';
import styles from './BrandSlider.module.css';

export type BrandSlide = Pick<Client, 'slug' | 'name' | 'logo' | 'highlight'>;

const mod = (v: number, n: number) => ((v % n) + n) % n;

/** Distancia con signo de la marca `i` al centro, en el rango [-n/2, n/2). */
const offsetOf = (i: number, pos: number, n: number) => mod(i - pos + n / 2, n) - n / 2;

/** Posición, tamaño y opacidad según la distancia al centro. */
function place(o: number) {
  const d = Math.abs(o);
  const x = Math.sign(o) * (d <= 1 ? d * 1.1 : 1.1 + (d - 1) * 0.92);
  const s = d <= 1 ? 1 - d * 0.16 : Math.max(0.6, 0.84 - (d - 1) * 0.14);
  const a = d <= 1 ? 1 - d * 0.42 : Math.max(0, 0.58 - (d - 1) * 0.42);
  return { x, s, a, z: 10 - Math.round(d * 2) };
}

type Drag = { id: number; x0: number; pos0: number; step: number; moved: boolean };

export default function BrandSlider({ slides }: { slides: BrandSlide[] }) {
  const n = slides.length;
  const stageId = useId();
  const stageRef = useRef<HTMLDivElement>(null);
  const drag = useRef<Drag | null>(null);
  const suppressClick = useRef(false);
  const focusActive = useRef(false);

  // `pos` es continua y no se acota (el loop sale de `offsetOf`); `prev`
  // permite detectar las tarjetas que dan la vuelta para que no crucen la pantalla.
  const [{ pos, prev }, setPos] = useState({ pos: 0, prev: 0 });
  const [dragging, setDragging] = useState(false);
  const [announce, setAnnounce] = useState('');

  const active = mod(Math.round(pos), n);

  const moveTo = useCallback((p: number) => setPos((s) => ({ pos: p, prev: s.pos })), []);

  const settle = useCallback(
    (target: number) => {
      moveTo(target);
      const i = mod(target, n);
      setAnnounce(`${slides[i].name}, ${i + 1} de ${n}`);
    },
    [moveTo, n, slides],
  );

  const step = useCallback((dir: number) => settle(Math.round(pos) + dir), [pos, settle]);
  const goTo = useCallback((i: number) => settle(Math.round(pos) + offsetOf(i, Math.round(pos), n)), [pos, n, settle]);

  // Al moverse con el teclado, el foco acompaña a la marca activa.
  useEffect(() => {
    if (!focusActive.current) return;
    focusActive.current = false;
    stageRef.current?.querySelector<HTMLElement>(`[data-index="${active}"] a`)?.focus({ preventScroll: true });
  }, [active]);

  // El listener de la rueda se registra una sola vez y llama siempre al `step` vigente.
  const stepRef = useRef(step);
  useEffect(() => {
    stepRef.current = step;
  }, [step]);

  // Gesto horizontal del trackpad: un deslizamiento = una marca.
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    let acc = 0;
    let lockUntil = 0;
    const onWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
      e.preventDefault();
      const now = performance.now();
      if (now < lockUntil) {
        // La inercia del gesto sigue mandando eventos: se absorben.
        lockUntil = now + 160;
        acc = 0;
        return;
      }
      acc += e.deltaX;
      if (Math.abs(acc) > 40) {
        stepRef.current(Math.sign(acc));
        acc = 0;
        lockUntil = now + 420;
      }
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, []);

  /* ---------- Arrastre ---------- */
  const onPointerDown = (e: React.PointerEvent) => {
    if (e.button !== 0) return;
    const stage = stageRef.current;
    const card = stage?.querySelector<HTMLElement>('[data-index]');
    const spread = stage ? parseFloat(getComputedStyle(stage).getPropertyValue('--spread')) || 1 : 1;
    drag.current = {
      id: e.pointerId,
      x0: e.clientX,
      pos0: Math.round(pos),
      // Píxeles que hay que arrastrar para pasar a la marca siguiente.
      step: (card?.offsetWidth ?? 300) * 1.1 * spread,
      moved: false,
    };
  };

  const onPointerMove = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    const dx = e.clientX - d.x0;
    if (!d.moved) {
      if (Math.abs(dx) < 6) return;
      d.moved = true;
      setDragging(true);
      stageRef.current?.setPointerCapture(e.pointerId);
    }
    moveTo(d.pos0 - dx / d.step);
  };

  const endDrag = (e: React.PointerEvent) => {
    const d = drag.current;
    drag.current = null;
    if (!d || !d.moved) return;
    setDragging(false);
    suppressClick.current = true;
    window.setTimeout(() => (suppressClick.current = false), 0);
    const dx = e.clientX - d.x0;
    let target = Math.round(d.pos0 - dx / d.step);
    // Un arrastre corto pero decidido igual avanza una marca.
    if (target === d.pos0 && Math.abs(dx) > 40) target = d.pos0 - Math.sign(dx);
    settle(target);
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    e.preventDefault();
    focusActive.current = stageRef.current?.contains(document.activeElement) ?? false;
    step(e.key === 'ArrowRight' ? 1 : -1);
  };

  const current = slides[active];

  return (
    <div className={styles.slider} role="region" aria-roledescription="carrusel" aria-label="Marcas que acompañamos">
      <div
        id={stageId}
        ref={stageRef}
        className={styles.stage}
        data-dragging={dragging || undefined}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onKeyDown={onKeyDown}
        onDragStart={(e) => e.preventDefault()}
        onClickCapture={(e) => {
          if (!suppressClick.current) return;
          e.preventDefault();
          e.stopPropagation();
        }}
      >
        {slides.map((slide, i) => {
          const o = offsetOf(i, pos, n);
          const { x, s, a, z } = place(o);
          const isActive = i === active;
          const jump = Math.abs(o - offsetOf(i, prev, n)) > n / 2 - 0.5;
          return (
            <div
              key={slide.slug}
              className={styles.slide}
              role="group"
              aria-roledescription="marca"
              aria-label={`${i + 1} de ${n}`}
              data-index={i}
              data-active={isActive || undefined}
              data-jump={jump || undefined}
              data-off={a < 0.05 || undefined}
              style={{ '--x': x, '--s': s, '--a': a, zIndex: z } as React.CSSProperties}
            >
              <Link
                href={`/portfolio/${slide.slug}`}
                prefetch={true}
                className={styles.card}
                draggable={false}
                aria-current={isActive ? 'true' : undefined}
                onFocus={(e) => {
                  // Solo con teclado: el clic del mouse lo resuelve onClick.
                  if (!isActive && e.currentTarget.matches(':focus-visible')) goTo(i);
                }}
                onClick={(e) => {
                  // Activación por teclado o lector de pantalla (detail 0): abre el caso.
                  if (isActive || e.detail === 0) return;
                  e.preventDefault();
                  goTo(i);
                }}
              >
                <span className={styles.name}>{slide.name}</span>
                <LogoScreen
                  logo={slide.logo}
                  name={slide.name}
                  sizes="(max-width: 640px) 58vw, 340px"
                  loading="eager"
                />
                <span className="sr-only">: ver el caso</span>
              </Link>
            </div>
          );
        })}
      </div>

      <div className={`wrap ${styles.controls}`}>
        <p className={styles.info}>
          <span key={current.slug} className={styles.highlight}>
            {current.highlight}
          </span>
          <Link href={`/portfolio/${current.slug}`} prefetch={true} className={`text-link ${styles.view}`}>
            Ver caso
            <span className="sr-only"> de {current.name}</span>
            <ArrowUpRight size={15} aria-hidden="true" />
          </Link>
        </p>

        <div className={styles.bar}>
          <button
            type="button"
            className={styles.arrow}
            aria-controls={stageId}
            aria-label="Marca anterior"
            onClick={() => step(-1)}
          >
            <ArrowLeft size={18} aria-hidden="true" />
          </button>
          <div className={styles.dots}>
            {slides.map((slide, i) => (
              <button
                key={slide.slug}
                type="button"
                className={styles.dot}
                aria-controls={stageId}
                aria-label={`Ver ${slide.name}`}
                aria-current={i === active ? 'true' : undefined}
                onClick={() => goTo(i)}
              />
            ))}
          </div>
          <button
            type="button"
            className={styles.arrow}
            aria-controls={stageId}
            aria-label="Marca siguiente"
            onClick={() => step(1)}
          >
            <ArrowRight size={18} aria-hidden="true" />
          </button>
        </div>

        <p className="sr-only" aria-live="polite">
          {announce}
        </p>
      </div>
    </div>
  );
}
