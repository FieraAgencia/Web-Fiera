import { ArrowUpRight, Mail } from 'lucide-react';
import { site, whatsappLink } from '@/content/site';
import { InstagramIcon, WhatsappIcon } from '@/components/ui/icons';
import ContactForm from './ContactForm';
import styles from './Contact.module.css';

const greeting = 'Hola Fiera, quiero hablar sobre mi marca.';

export default function Contact() {
  const [primaryWhatsapp] = site.contact.whatsapp;
  return (
    <section id="contacto" className={styles.contact} aria-labelledby="contacto-title" data-grid-cover>
      <div className={styles.tape} aria-hidden="true">
        <div className={styles.tapeTrack}>
          {Array.from({ length: 2 }).map((_, k) => (
            <span key={k} className={styles.tapeChunk}>
              {Array.from({ length: 6 }).map((__, i) => (
                <span key={i}>
                  Más cerca de tu marca <b>+</b> Hablemos <b>+</b>
                </span>
              ))}
            </span>
          ))}
        </div>
      </div>

      <div className={styles.panel} data-clip-reveal data-header-tone="light">
        <div className="wrap">
          <div className={styles.layout}>
            <div className={styles.copy}>
              <h2 id="contacto-title" className={styles.title} data-reveal="lines">
                Tu marca puede estar <mark className={styles.mark}>más cerca</mark> de lo que imaginás.
              </h2>
              <p className={styles.description} data-reveal>
                Contanos en qué anda tu marca y qué te gustaría lograr. Lo que sigue, lo pensamos juntos.
              </p>

              <div className={styles.ctaRow} data-reveal>
                <a
                  href={whatsappLink(primaryWhatsapp, greeting)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="pill dark"
                  data-magnetic
                >
                  Escribinos por WhatsApp
                  <span className="pill-icon">
                    <ArrowUpRight />
                  </span>
                  <span className="sr-only"> (se abre en otra pestaña)</span>
                </a>
              </div>

              <ul className={styles.channels} data-reveal aria-label="Canales de contacto">
                <li>
                  <span className={styles.channelLabel}>Email</span>
                  <a href={`mailto:${site.contact.email}`} className={styles.channel}>
                    <Mail size={18} aria-hidden="true" />
                    {site.contact.email}
                  </a>
                </li>
                <li>
                  <span className={styles.channelLabel}>WhatsApp</span>
                  <span className={styles.channelGroup}>
                    {site.contact.whatsapp.map((line) => (
                      <a
                        key={line.international}
                        href={whatsappLink(line, greeting)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={styles.channel}
                      >
                        <WhatsappIcon size={18} />
                        {line.display}
                        <span className="sr-only"> (se abre en otra pestaña)</span>
                      </a>
                    ))}
                  </span>
                </li>
                <li>
                  <span className={styles.channelLabel}>Instagram</span>
                  <a href={site.social.instagram.url} target="_blank" rel="noopener noreferrer" className={styles.channel}>
                    <InstagramIcon size={18} />
                    {site.social.instagram.handle}
                    <span className="sr-only"> (se abre en otra pestaña)</span>
                  </a>
                </li>
              </ul>
            </div>

            <ContactForm />
          </div>
        </div>
      </div>
    </section>
  );
}
