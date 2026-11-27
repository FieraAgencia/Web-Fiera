'use client';

/**
 * Director de animaciones de scroll y cursor.
 *
 * Las secciones son Server Components y solo declaran atributos:
 *   data-reveal            aparece al entrar en pantalla (fade + subida)
 *   data-reveal="fade"     solo opacidad
 *   data-reveal="lines"    el titular se revela línea por línea
 *   data-reveal="clip"     la imagen se abre desde un recorte
 *   data-parallax-img      la imagen interna se desplaza más lento
 *   data-kinetic-move      banda de texto que avanza con el scroll
 *   data-clip-reveal       bloque que se expande al llegar (contacto)
 *   data-hero-art / data-hero-copy / data-tape-move / data-depth  (hero)
 *   data-magnetic          botón que sigue levemente al cursor
 *   data-spotlight         recibe --mx/--my con la posición del cursor
 *
 * Con prefers-reduced-motion no se ejecuta nada y todo queda visible.
 */
import { useEffect } from 'react';

type Gsap = typeof import('gsap').gsap;
type ScrollTriggerType = typeof import('gsap/ScrollTrigger').ScrollTrigger;
type SplitTextType = typeof import('gsap/SplitText').SplitText;

export default function Effects() {
  useEffect(() => {
    const root = document.documentElement;
    // Con movimiento reducido no se descarga GSAP.
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      root.classList.remove('fx', 'intro');
      return;
    }
    // GSAP se carga en un chunk aparte, después de la hidratación.
    let cancelled = false;
    let cleanup: (() => void) | undefined;
    Promise.all([import('gsap'), import('gsap/ScrollTrigger'), import('gsap/SplitText')])
      .then(([g, st, sp]) => {
        if (!cancelled) cleanup = setup(g.gsap, st.ScrollTrigger, sp.SplitText);
      })
      .catch(() => root.classList.remove('fx', 'intro'));
    return () => {
      cancelled = true;
      cleanup?.();
    };
  }, []);

  return null;
}

function setup(gsap: Gsap, ScrollTrigger: ScrollTriggerType, SplitText: SplitTextType) {
  gsap.registerPlugin(ScrollTrigger, SplitText);
  const root = document.documentElement;
  const mm = gsap.matchMedia();

  mm.add(
    {
      motion: '(prefers-reduced-motion: no-preference)',
      desktop: '(min-width: 821px)',
      fine: '(hover: hover) and (pointer: fine)',
    },
    (context) => {
      const { motion, desktop, fine } = context.conditions as Record<string, boolean>;
      const listeners: Array<() => void> = [];

      if (!motion) {
        root.classList.remove('fx', 'intro');
        return;
      }
      // Si GSAP llegó tarde y el respaldo de 4 s ya mostró todo, no se anima.
      if (!root.classList.contains('fx')) return;

      const markRevealed = (el: Element) => {
        el.setAttribute('data-revealed', '');
        gsap.set(el, { clearProps: 'opacity,transform,clipPath' });
      };

      /* 1. Revelados generales, agrupados para escalonar las tarjetas */
      const reveals = gsap.utils.toArray<HTMLElement>(
        '[data-reveal]:not([data-reveal="lines"]):not([data-reveal="clip"]):not([data-revealed])',
      );
      // end: 'max' → si se salta una sección con un ancla, igual se revela al volver.
      ScrollTrigger.batch(reveals, {
        start: 'top 90%',
        end: 'max',
        once: true,
        onEnter: (batch) =>
          gsap.to(batch, {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 1.1,
            ease: 'expo.out',
            stagger: 0.08,
            overwrite: true,
            onComplete() {
              batch.forEach(markRevealed);
            },
          }),
      });

      /* 2. Titulares línea por línea (y el resaltado amarillo del contacto) */
      gsap.utils.toArray<HTMLElement>('[data-reveal="lines"]').forEach((el) => {
        SplitText.create(el, {
          type: 'lines',
          mask: 'lines',
          autoSplit: true,
          onSplit(self) {
            if (el.hasAttribute('data-revealed')) return;
            gsap.set(el, { opacity: 1 });
            const tl = gsap.timeline({
              scrollTrigger: { trigger: el, start: 'top 88%', end: 'max', once: true },
              onComplete: () => el.setAttribute('data-revealed', ''),
            });
            tl.from(self.lines, { yPercent: 110, duration: 1.2, ease: 'expo.out', stagger: 0.1 });
            // Al terminar, `data-revealed` completa el resaltado amarillo (<mark>) vía CSS.
            tl.call(() => el.setAttribute('data-revealed', ''), [], '-=0.5');
            return tl;
          },
        });
      });

      /* 3. Foto del equipo: se abre desde un recorte */
      gsap.utils.toArray<HTMLElement>('[data-reveal="clip"]').forEach((el) => {
        gsap.fromTo(
          el,
          { opacity: 0, clipPath: 'inset(14% 12% 14% 12% round 28px)' },
          {
            opacity: 1,
            clipPath: 'inset(0% 0% 0% 0% round 18px)',
            duration: 1.6,
            ease: 'expo.out',
            scrollTrigger: { trigger: el, start: 'top 85%', end: 'max', once: true },
            onComplete: () => markRevealed(el),
          },
        );
      });

      /* 4. Parallax de imágenes */
      gsap.utils.toArray<HTMLElement>('[data-parallax-img]').forEach((el) => {
        gsap.fromTo(
          el,
          { yPercent: -5 },
          {
            yPercent: 5,
            ease: 'none',
            scrollTrigger: { trigger: el.parentElement, start: 'top bottom', end: 'bottom top', scrub: true },
          },
        );
      });

      /* 5. Hero: al bajar, la gráfica se queda atrás y las cintas se cruzan */
      const hero = document.getElementById('inicio');
      if (hero) {
        const tl = gsap.timeline({
          scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: 0.6 },
        });
        tl.to(hero.querySelector('[data-hero-art]'), { y: desktop ? 110 : 50, ease: 'none' }, 0);
        if (desktop) tl.to(hero.querySelector('[data-hero-copy]'), { y: -50, opacity: 0.3, ease: 'none' }, 0);
        hero.querySelectorAll('[data-tape-move]').forEach((tape, i) => {
          tl.to(tape, { x: i % 2 ? 180 : -180, ease: 'none' }, 0);
        });
      }

      /* 6. Bandas cinéticas */
      gsap.utils.toArray<HTMLElement>('[data-kinetic-move]').forEach((el) => {
        const left = el.dataset.kineticMove !== 'right';
        gsap.fromTo(
          el,
          { xPercent: left ? 0 : -12 },
          {
            xPercent: left ? -12 : 0,
            ease: 'none',
            scrollTrigger: { trigger: el.parentElement, start: 'top bottom', end: 'bottom top', scrub: 0.5 },
          },
        );
      });

      /* 7. Contacto: el bloque claro se expande hasta ocupar todo el ancho */
      gsap.utils.toArray<HTMLElement>('[data-clip-reveal]').forEach((el) => {
        gsap.fromTo(
          el,
          { clipPath: desktop ? 'inset(0% 5% 0% 5% round 56px)' : 'inset(0% 3% 0% 3% round 28px)' },
          {
            clipPath: 'inset(0% 0% 0% 0% round 0px)',
            ease: 'none',
            scrollTrigger: { trigger: el, start: 'top bottom', end: 'top 30%', scrub: 0.4 },
          },
        );
      });

      /* 8. Hero: capas que siguen al cursor a distintas profundidades */
      const art = document.querySelector<HTMLElement>('[data-hero-art]');
      if (art && fine) {
        const layers = Array.from(art.querySelectorAll<HTMLElement>('[data-depth]')).map((el) => ({
          depth: Number(el.dataset.depth) || 1,
          x: gsap.quickTo(el, 'x', { duration: 1, ease: 'power3' }),
          y: gsap.quickTo(el, 'y', { duration: 1, ease: 'power3' }),
        }));
        const onMove = (e: PointerEvent) => {
          const r = art.getBoundingClientRect();
          if (r.bottom < 0) return;
          const nx = Math.max(-1, Math.min(1, (e.clientX - (r.left + r.width / 2)) / r.width));
          const ny = Math.max(-1, Math.min(1, (e.clientY - (r.top + r.height / 2)) / r.height));
          layers.forEach((l) => {
            l.x(nx * 18 * l.depth);
            l.y(ny * 14 * l.depth);
          });
        };
        window.addEventListener('pointermove', onMove, { passive: true });
        listeners.push(() => window.removeEventListener('pointermove', onMove));
      }

      /* 9. Botones magnéticos y 10. luz que sigue al cursor */
      if (fine) {
        gsap.utils.toArray<HTMLElement>('[data-magnetic]').forEach((el) => {
          const x = gsap.quickTo(el, 'x', { duration: 0.6, ease: 'power3' });
          const y = gsap.quickTo(el, 'y', { duration: 0.6, ease: 'power3' });
          const move = (e: PointerEvent) => {
            const r = el.getBoundingClientRect();
            x(((e.clientX - r.left) / r.width - 0.5) * 10);
            y(((e.clientY - r.top) / r.height - 0.5) * 8);
          };
          const leave = () => {
            x(0);
            y(0);
          };
          el.addEventListener('pointermove', move);
          el.addEventListener('pointerleave', leave);
          listeners.push(() => {
            el.removeEventListener('pointermove', move);
            el.removeEventListener('pointerleave', leave);
          });
        });

        const onSpot = (e: PointerEvent) => {
          const el = (e.target as Element | null)?.closest?.<HTMLElement>('[data-spotlight]');
          if (!el) return;
          const r = el.getBoundingClientRect();
          el.style.setProperty('--mx', `${e.clientX - r.left}px`);
          el.style.setProperty('--my', `${e.clientY - r.top}px`);
        };
        document.addEventListener('pointermove', onSpot, { passive: true });
        listeners.push(() => document.removeEventListener('pointermove', onSpot));
      }

      /* 11. Si cambia el alto del contenido (tarjetas expandidas, imágenes,
            fuentes), se recalculan los disparadores para que nada quede oculto. */
      let refreshTimer = 0;
      let lastHeight = document.body.scrollHeight;
      const ro = new ResizeObserver(() => {
        const h = document.body.scrollHeight;
        if (Math.abs(h - lastHeight) < 2) return;
        lastHeight = h;
        window.clearTimeout(refreshTimer);
        refreshTimer = window.setTimeout(() => ScrollTrigger.refresh(), 180);
      });
      ro.observe(document.body);
      listeners.push(() => {
        ro.disconnect();
        window.clearTimeout(refreshTimer);
      });

      root.classList.add('fx-ready');
      // La animación de entrada ya terminó: se limpia para navegaciones posteriores.
      const introTimer = window.setTimeout(() => root.classList.remove('intro'), 3000);
      document.fonts?.ready.then(() => ScrollTrigger.refresh());

      return () => {
        window.clearTimeout(introTimer);
        listeners.forEach((off) => off());
      };
    },
  );

  return () => mm.revert();
}
