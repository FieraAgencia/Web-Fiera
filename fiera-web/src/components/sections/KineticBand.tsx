import styles from './KineticBand.module.css';

/**
 * Banda de texto grande entre secciones. La pista corre sola (CSS) y además
 * se desplaza con el scroll (GSAP sobre `data-kinetic-move`).
 */
export default function KineticBand({
  items,
  direction = 'left',
}: {
  items: string[];
  direction?: 'left' | 'right';
}) {
  const chunk = (
    <span className={styles.chunk}>
      {items.map((text) => (
        <span key={text} className={styles.item}>
          {text}
          <b>+</b>
        </span>
      ))}
    </span>
  );
  return (
    <div className={styles.band} aria-hidden="true" data-grid-intensity="0.7">
      <div className={styles.move} data-kinetic-move={direction}>
        <div className={styles.track} data-direction={direction}>
          {chunk}
          {chunk}
          {chunk}
          {chunk}
        </div>
      </div>
    </div>
  );
}
