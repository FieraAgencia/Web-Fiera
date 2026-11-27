'use client';

import { useId, useState, type MouseEvent } from 'react';
import { ArrowUpRight } from 'lucide-react';
import type { Service } from '@/content/services';
import { ServiceIcon } from '@/components/ui/icons';
import { selectService } from '@/lib/events';
import styles from './Services.module.css';

export default function ServiceCard({ service, index }: { service: Service; index: number }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  const buttonId = `${id}-btn`;
  const panelId = `${id}-panel`;
  const number = String(index + 1).padStart(2, '0');

  // Tocar la tarjeta (fuera de links y botones) también la expande: más fácil en pantallas táctiles.
  const onCardClick = (e: MouseEvent<HTMLElement>) => {
    const target = e.target as HTMLElement;
    if (target.closest('a, button')) return;
    if (window.getSelection()?.toString()) return;
    setOpen((v) => !v);
  };

  return (
    <article className={styles.card} data-open={open || undefined} data-spotlight data-reveal onClick={onCardClick}>
      <span className={styles.ring} aria-hidden="true" />
      <span className={styles.ghostNum} aria-hidden="true">
        {number}
      </span>

      <div className={styles.cardTop}>
        <span className={styles.icon}>
          <ServiceIcon name={service.icon} />
        </span>
        <span className={styles.num}>{number} /</span>
      </div>

      <h3 className={styles.cardTitle}>{service.title}</h3>
      <p className={styles.summary}>{service.summary}</p>

      <button
        id={buttonId}
        type="button"
        className={styles.toggle}
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((v) => !v)}
      >
        <span>{open ? 'Cerrar' : 'Qué incluye'}</span>
        <span className={styles.plus} aria-hidden="true" />
      </button>

      <div id={panelId} role="region" aria-labelledby={buttonId} className={styles.panel} inert={!open}>
        <div className={styles.panelInner}>
          <ul className={styles.includes}>
            {service.includes.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
          <a href="#contacto" className={styles.talk} onClick={() => selectService(service.id)}>
            Hablemos de esto
            <ArrowUpRight size={16} aria-hidden="true" />
          </a>
        </div>
      </div>
    </article>
  );
}
