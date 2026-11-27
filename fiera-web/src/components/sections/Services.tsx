import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { services } from '@/content/services';
import ServiceCard from './ServiceCard';
import styles from './Services.module.css';

export default function Services() {
  return (
    <section id="servicios" className={`section ${styles.services}`} aria-labelledby="servicios-title" data-grid-intensity="0.7">
      <div className="wrap">
        <div className="section-heading">
          <h2 id="servicios-title" className="h2" data-reveal="lines">
            Ideas claras.
            <br />
            <span className="muted">Manos a la obra.</span>
          </h2>
          <p className="lead" data-reveal>
            De pensar qué decir a hacerlo realidad. Combinamos estrategia, gestión y producción según lo que tu marca
            necesita.
          </p>
        </div>

        <div className={styles.grid} data-reveal-group>
          {services.map((service, i) => (
            <ServiceCard key={service.id} service={service} index={i} />
          ))}
        </div>

        <div className={styles.bottom} data-reveal>
          <span>No necesitás todo. Necesitás lo que te sirve.</span>
          <Link href="/#contacto" className="text-link">
            Lo pensamos juntos
            <ArrowUpRight aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}
