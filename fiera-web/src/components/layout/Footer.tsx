import Image from 'next/image';
import Link from 'next/link';
import { ArrowUp, ArrowUpRight } from 'lucide-react';
import logo from '@/assets/brand/fiera-logo-amarillo-blanco.png';
import { navigation, site, whatsappLink } from '@/content/site';
import { InstagramIcon, WhatsappIcon } from '@/components/ui/icons';
import styles from './Footer.module.css';

export default function Footer() {
  return (
    <footer className={styles.footer}>
      <div className="wrap">
        <div className={styles.top}>
          <Link href="/#inicio" className={styles.logo} aria-label="Fiera, volver al inicio">
            {/* Mismo archivo que el logo del header: si este quedara diferido, Next
                tomaría esa configuración para los dos. Casi siempre sale de caché. */}
            <Image src={logo} alt="" loading="eager" sizes="200px" className={styles.logoImg} />
          </Link>
          <p className={styles.slogan}>{site.tagline}</p>
          <Link href="/#inicio" className={styles.back}>
            Volver arriba
            <span className={styles.backIcon}>
              <ArrowUp size={16} aria-hidden="true" />
            </span>
          </Link>
        </div>

        <div className={styles.cols}>
          <div>
            <p className={styles.colTitle}>Navegación</p>
            <ul className={styles.list}>
              {navigation.map((item) => (
                <li key={item.id}>
                  <Link href={item.href}>{item.label}</Link>
                </li>
              ))}
              <li>
                <Link href="/#contacto">Contacto</Link>
              </li>
            </ul>
          </div>
          <div>
            <p className={styles.colTitle}>Escribinos</p>
            <ul className={styles.list}>
              <li>
                <a href={`mailto:${site.contact.email}`}>{site.contact.email}</a>
              </li>
              {site.contact.whatsapp.map((line) => (
                <li key={line.international}>
                  <a href={whatsappLink(line)} target="_blank" rel="noopener noreferrer" className={styles.iconLink}>
                    <WhatsappIcon size={16} />
                    {line.display}
                    <span className="sr-only"> (WhatsApp, se abre en otra pestaña)</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className={styles.colTitle}>Seguinos</p>
            <ul className={styles.list}>
              <li>
                <a href={site.social.instagram.url} target="_blank" rel="noopener noreferrer" className={styles.iconLink}>
                  <InstagramIcon size={16} />
                  {site.social.instagram.handle}
                  <ArrowUpRight size={14} aria-hidden="true" className={styles.ext} />
                  <span className="sr-only"> (Instagram, se abre en otra pestaña)</span>
                </a>
              </li>
            </ul>
          </div>
          <p className={styles.motto} aria-hidden="true">
            Cerca
            <br />
            para crecer<span className="accent">.</span>
          </p>
        </div>

        <div className={styles.bottom}>
          <span>© 2026 {site.legalName} · Agencia de marketing digital · {site.country}</span>
          <span>Estrategia · Contenido · Acción</span>
        </div>
      </div>
    </footer>
  );
}
