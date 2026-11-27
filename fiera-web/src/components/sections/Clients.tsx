import { clients } from '@/content/clients';
import BrandSlider from '@/components/portfolio/BrandSlider';
import styles from './Clients.module.css';

export default function Clients() {
  // Al slider (componente de cliente) solo le llega lo que muestra.
  const slides = clients.map(({ slug, name, logo, highlight }) => ({ slug, name, logo, highlight }));

  return (
    <section id="marcas" className={`section ${styles.brands}`} aria-labelledby="marcas-title" data-grid-intensity="0.75">
      <div className="wrap">
        <div className="section-heading">
          <h2 id="marcas-title" className="h2" data-reveal="lines">
            Buenas marcas.
            <br />
            <span className="muted">Mejores vínculos.</span>
          </h2>
          <p className="lead" data-reveal>
            De proyectos puntuales a cuentas que gestionamos todos los días. Entrá a cada marca para ver qué hicimos
            juntos.
          </p>
        </div>
      </div>

      <div data-reveal>
        <BrandSlider slides={slides} />
      </div>
    </section>
  );
}
