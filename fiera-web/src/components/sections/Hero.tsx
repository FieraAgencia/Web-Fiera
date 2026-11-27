import Image from 'next/image';
import Link from 'next/link';
import { ArrowDown, ArrowUpRight } from 'lucide-react';
import styles from './Hero.module.css';

function Tape({ text, className }: { text: string; className: string }) {
  const chunk = (
    <span className={styles.tapeChunk}>
      {Array.from({ length: 4 }).map((_, i) => (
        <span key={i} className={styles.tapeItem}>
          {text}
          <b aria-hidden="true">+</b>
          FIERA
          <b aria-hidden="true">+</b>
        </span>
      ))}
    </span>
  );
  return (
    <div className={`${styles.tape} ${className}`}>
      <div className={styles.tapeEnter}>
        <div className={styles.tapeMove} data-tape-move>
          <div className={styles.tapeTrack}>
            {chunk}
            {chunk}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function Hero() {
  return (
    <section id="inicio" className={styles.hero} aria-labelledby="hero-title" data-grid-intensity="1">
      <div className="wrap">
        <div className={styles.layout}>
          <div className={styles.copy} data-hero-copy>
            <p className={`eyebrow ${styles.eyebrow}`}>Agencia de marketing digital · Uruguay</p>
            <h1 id="hero-title" className={styles.title}>
              <span className={styles.line} style={{ '--d': 0 } as React.CSSProperties}>
                <span className={styles.lineInner}>Más cerca</span>
              </span>
              <span className={styles.line} style={{ '--d': 1 } as React.CSSProperties}>
                <span className={styles.lineInner}>de tu</span>
              </span>
              <span className={`${styles.line} ${styles.last}`} style={{ '--d': 2 } as React.CSSProperties}>
                <span className={styles.lineInner}>
                  marca.
                  <span className={styles.ring} aria-hidden="true" />
                </span>
              </span>
            </h1>
            <p className={styles.description}>
              Somos una agencia de marketing digital de Uruguay. Un equipo chico y presente, metido en el día a día
              de tu marca: estrategia, contenido y campañas, con contacto directo.
            </p>
            <div className={styles.actions}>
              <Link href="/#contacto" className="pill" data-magnetic>
                Hablemos de tu marca
                <span className="pill-icon">
                  <ArrowUpRight />
                </span>
              </Link>
              <Link href="/#servicios" className="pill ghost">
                Conocé lo que hacemos
                <span className="pill-icon down">
                  <ArrowDown />
                </span>
              </Link>
            </div>
          </div>

          <div className={styles.art} aria-hidden="true" data-hero-art>
            <div className={styles.coordinate}>
              <span>Estrategia + ejecución</span>
              <span>UY / 2026</span>
            </div>
            <div className={styles.orbitalPos}>
              <div className={styles.orbital} data-depth="0.35">
                <span className={styles.orbitTrace} />
              </div>
            </div>
            <span className={styles.axis} />
            <span className={`${styles.axis} ${styles.axisTwo}`} />

            <Tape text="IDEAS QUE SE MUEVEN" className={styles.tapeBack} />

            <div className={styles.objectPos}>
              <div className={styles.objectEnter}>
                <div className={styles.object} data-depth="1">
                  <div className={styles.objectTop}>
                    <span>Cerca para crecer</span>
                    <i className={styles.tinyDot} />
                  </div>
                  <Image
                    src="/brand/fiera-isotipo.svg"
                    alt=""
                    width={91}
                    height={101}
                    className={styles.isotipo}
                    loading="eager"
                  />
                  <span className={styles.objectLabel}>Somos Fiera.</span>
                  <span className={styles.objectDots}>
                    <i />
                    <i />
                    <i />
                  </span>
                </div>
              </div>
            </div>

            <Tape text="MÁS CERCA DE TU MARCA" className={styles.tapeFront} />

            <p className={styles.caption}>
              Menos vueltas.
              <br />
              <b>Más hacer.</b>
            </p>
          </div>
        </div>

        <div className={styles.bottom}>
          <Link href="/#servicios" className={styles.cue}>
            <span className={styles.cueIcon}>
              <ArrowDown size={16} aria-hidden="true" />
            </span>
            Seguí bajando. Recién empezamos.
          </Link>
          <div className={styles.meta}>
            <span>Estrategia · Contenido · Acción</span>
            <span>Contacto directo, siempre.</span>
            <span className={styles.cross} aria-hidden="true">
              +
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
