import Image from 'next/image';
import type { Client } from '@/content/clients';
import styles from './LogoScreen.module.css';

/**
 * Marco tecnológico con el logo del cliente centrado.
 * El logo se muestra siempre con `object-fit: contain`: nunca se deforma.
 */
export default function LogoScreen({
  logo,
  name,
  sizes,
  size = 'card',
  important = false,
  loading,
}: {
  logo: Client['logo'];
  name: string;
  sizes: string;
  size?: 'card' | 'large';
  /** Imagen principal de la página (portfolio): se descarga primero y sin esperar. */
  important?: boolean;
  /** 'eager' cuando el logo puede aparecer sin entrar en pantalla con scroll (slider). */
  loading?: 'eager' | 'lazy';
}) {
  return (
    <span className={styles.frame} data-size={size} data-spotlight>
      <span className={styles.screen} style={{ '--logo-scale': logo.scale ?? 1 } as React.CSSProperties}>
        <span className={styles.grid} aria-hidden="true" />
        <span className={styles.glow} aria-hidden="true" />
        <Image
          src={logo.src}
          alt={size === 'large' ? `Logo de ${name}` : ''}
          width={logo.width}
          height={logo.height}
          sizes={sizes}
          className={styles.logo}
          loading={important ? 'eager' : loading}
          fetchPriority={important ? 'high' : undefined}
        />
        <span className={`${styles.tick} ${styles.tl}`} aria-hidden="true" />
        <span className={`${styles.tick} ${styles.br}`} aria-hidden="true" />
      </span>
    </span>
  );
}
