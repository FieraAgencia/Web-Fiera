'use client';

import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Menu, X } from 'lucide-react';
import logo from '@/assets/brand/fiera-logo-amarillo-blanco.png';
import logoOnLight from '@/assets/brand/fiera-logo-amarillo-negro.png';
import { navigation, site, whatsappLink } from '@/content/site';
import { InstagramIcon } from '@/components/ui/icons';
import { drawDisplacementMap, supportsRefraction } from './liquid-glass';
import styles from './Header.module.css';

const GLASS_FILTER_ID = 'fiera-glass';

export default function Header() {
  const pathname = usePathname();
  const isHome = pathname === '/';
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState<string>('inicio');
  // Como el Liquid Glass de Apple: sobre fondos claros el vidrio pasa a claro.
  const [tone, setTone] = useState<'dark' | 'light'>('dark');
  const headerRef = useRef<HTMLElement>(null);
  const filterRef = useRef<SVGFilterElement>(null);
  const mapRef = useRef<SVGFEImageElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef<HTMLDivElement>(null);

  const close = useCallback((returnFocus = false) => {
    setOpen(false);
    if (returnFocus) toggleRef.current?.focus();
  }, []);

  // Scroll: estado compacto, progreso de lectura y sección activa.
  useEffect(() => {
    let queued = false;
    const update = () => {
      queued = false;
      const y = window.scrollY;
      setScrolled(y > 24);
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const progress = max > 0 ? Math.min(1, y / max) : 0;
      if (progressRef.current) progressRef.current.style.transform = `scaleX(${progress})`;

      // Tono del vidrio según lo que pasa por detrás del centro del header.
      const hb = headerRef.current?.getBoundingClientRect();
      const mid = hb ? hb.top + hb.height / 2 : 50;
      let light = false;
      document.querySelectorAll<HTMLElement>('[data-header-tone="light"]').forEach((el) => {
        const r = el.getBoundingClientRect();
        if (r.top <= mid && r.bottom >= mid) light = true;
      });
      setTone(light ? 'light' : 'dark');

      if (!isHome) return;
      let current = 'inicio';
      for (const item of navigation) {
        const el = document.getElementById(item.id);
        if (el && el.getBoundingClientRect().top <= window.innerHeight * 0.4) current = item.id;
      }
      const contact = document.getElementById('contacto');
      if (contact && contact.getBoundingClientRect().top <= window.innerHeight * 0.4) current = 'contacto';
      setActive(current);
    };
    const onScroll = () => {
      if (!queued) {
        queued = true;
        requestAnimationFrame(update);
      }
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [isHome]);

  // Liquid Glass: brillo del canto que sigue al cursor y, en Chromium con
  // mouse, refracción real del fondo en el borde (SVG feDisplacementMap).
  useEffect(() => {
    const header = headerRef.current;
    if (!header) return;
    const cleanups: Array<() => void> = [];

    if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
      let frame = 0;
      let px = 0;
      let py = 0;
      const apply = () => {
        frame = 0;
        const r = header.getBoundingClientRect();
        if (py > r.bottom + 260) {
          header.removeAttribute('data-lit');
          return;
        }
        header.setAttribute('data-lit', '');
        header.style.setProperty('--lx', `${px - r.left}px`);
        header.style.setProperty('--ly', `${py - r.top}px`);
      };
      const onMove = (e: PointerEvent) => {
        px = e.clientX;
        py = e.clientY;
        if (!frame) frame = requestAnimationFrame(apply);
      };
      const onLeave = () => header.removeAttribute('data-lit');
      window.addEventListener('pointermove', onMove, { passive: true });
      document.documentElement.addEventListener('pointerleave', onLeave);
      cleanups.push(() => {
        window.removeEventListener('pointermove', onMove);
        document.documentElement.removeEventListener('pointerleave', onLeave);
        cancelAnimationFrame(frame);
      });
    }

    const filter = filterRef.current;
    const map = mapRef.current;
    if (filter && map && supportsRefraction()) {
      const canvas = document.createElement('canvas');
      let timer = 0;
      let last = '';
      const build = () => {
        const w = header.offsetWidth;
        const h = header.offsetHeight;
        if (!w || !h) return;
        const radius = parseFloat(getComputedStyle(header).borderTopLeftRadius) || h / 2;
        const key = `${w}x${h}x${radius}`;
        if (key === last) return;
        last = key;
        const band = Math.max(6, Math.min(24, h / 2 - 8));
        const url = drawDisplacementMap(canvas, w, h, radius, band);
        if (!url) return;
        for (const el of [filter, map]) {
          el.setAttribute('width', String(w));
          el.setAttribute('height', String(h));
        }
        map.setAttribute('href', url);
        header.setAttribute('data-refract', '');
      };
      // Mientras el header cambia de alto (al bajar, al abrir el menú) se espera
      // a que termine: un mapa unos píxeles más grande no se nota.
      const ro = new ResizeObserver(() => {
        window.clearTimeout(timer);
        timer = window.setTimeout(build, 120);
      });
      ro.observe(header);
      build();
      cleanups.push(() => {
        ro.disconnect();
        window.clearTimeout(timer);
        header.removeAttribute('data-refract');
      });
    }

    return () => cleanups.forEach((off) => off());
  }, []);

  // Menú móvil: Escape, clic afuera y cambio a escritorio lo cierran.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close(true);
    };
    const onClick = (e: MouseEvent) => {
      const header = toggleRef.current?.closest('header');
      if (header && !header.contains(e.target as Node)) close();
    };
    const mq = window.matchMedia('(min-width: 821px)');
    const onMq = () => mq.matches && close();
    document.addEventListener('keydown', onKey);
    document.addEventListener('click', onClick);
    mq.addEventListener('change', onMq);
    menuRef.current?.querySelector('a')?.focus({ preventScroll: true });
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('click', onClick);
      mq.removeEventListener('change', onMq);
    };
  }, [open, close]);

  return (
    <>
      <div className={styles.progress} aria-hidden="true">
        <div ref={progressRef} className={styles.progressBar} />
      </div>
      {/* Filtro de refracción del vidrio (lo usa el header vía backdrop-filter). */}
      <svg className={styles.glassDefs} aria-hidden="true" focusable="false">
        <filter
          ref={filterRef}
          id={GLASS_FILTER_ID}
          filterUnits="userSpaceOnUse"
          primitiveUnits="userSpaceOnUse"
          colorInterpolationFilters="sRGB"
          x="0"
          y="0"
          width="0"
          height="0"
        >
          <feImage ref={mapRef} x="0" y="0" width="0" height="0" preserveAspectRatio="none" result="map" />
          <feDisplacementMap in="SourceGraphic" in2="map" scale="34" xChannelSelector="R" yChannelSelector="G" />
        </filter>
      </svg>
      <header
        ref={headerRef}
        className={styles.header}
        data-scrolled={scrolled || undefined}
        data-open={open || undefined}
        data-tone={open ? 'dark' : tone}
      >
        <div className={styles.bar}>
          <Link href="/#inicio" className={styles.logo} aria-label="Fiera, ir al inicio" onClick={() => close()}>
            <Image src={logo} alt="" loading="eager" sizes="(max-width: 820px) 124px, 150px" className={styles.logoImg} />
            <Image
              src={logoOnLight}
              alt=""
              loading="eager"
              sizes="(max-width: 820px) 124px, 150px"
              className={`${styles.logoImg} ${styles.logoLight}`}
            />
          </Link>

          <nav className={styles.nav} aria-label="Principal">
            {navigation.map((item) => {
              const current = isHome && active === item.id;
              return (
                <Link
                  key={item.id}
                  href={item.href}
                  className={styles.navLink}
                  aria-current={current ? 'location' : undefined}
                  data-active={current || undefined}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <Link href="/#contacto" className={`pill ${styles.cta}`} data-active={(isHome && active === 'contacto') || undefined}>
            Hablemos
            <span className="pill-icon">
              <ArrowUpRight />
            </span>
          </Link>

          <button
            ref={toggleRef}
            type="button"
            className={styles.toggle}
            aria-expanded={open}
            aria-controls="menu-movil"
            aria-label={open ? 'Cerrar menú' : 'Abrir menú'}
            onClick={() => setOpen((v) => !v)}
          >
            <span className={styles.toggleIcon} data-icon="menu">
              <Menu size={20} strokeWidth={1.6} aria-hidden="true" />
            </span>
            <span className={styles.toggleIcon} data-icon="close">
              <X size={20} strokeWidth={1.6} aria-hidden="true" />
            </span>
          </button>
        </div>

        <div id="menu-movil" ref={menuRef} className={styles.mobile}>
          <div className={styles.mobileInner}>
            <nav aria-label="Menú móvil">
              <ol className={styles.mobileList}>
                {[...navigation, { label: 'Contacto', href: '/#contacto', id: 'contacto' }].map((item, i) => (
                  <li key={item.id} style={{ '--i': i } as React.CSSProperties}>
                    <Link href={item.href} className={styles.mobileLink} onClick={() => close()}>
                      <span className={styles.mobileNum}>0{i + 1}</span>
                      <span>{item.label}</span>
                      <ArrowUpRight size={18} aria-hidden="true" />
                    </Link>
                  </li>
                ))}
              </ol>
            </nav>
            <div className={styles.mobileFoot}>
              <a href={`mailto:${site.contact.email}`}>{site.contact.email}</a>
              <div className={styles.mobileSocial}>
                <a href={site.social.instagram.url} target="_blank" rel="noopener noreferrer" aria-label="Instagram de Fiera (se abre en otra pestaña)">
                  <InstagramIcon size={18} />
                  {site.social.instagram.handle}
                </a>
                <a href={whatsappLink(site.contact.whatsapp[0])} target="_blank" rel="noopener noreferrer">
                  WhatsApp
                </a>
              </div>
            </div>
          </div>
        </div>
      </header>
    </>
  );
}
