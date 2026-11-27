import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, ArrowRight, ArrowUpRight, Play } from 'lucide-react';
import { clientBySlug, clients, type Client, type Piece } from '@/content/clients';
import { serviceById } from '@/content/services';
import LogoScreen from '@/components/portfolio/LogoScreen';
import ScrollCue from '@/components/portfolio/ScrollCue';
import PieceVideo from '@/components/portfolio/PieceVideo';
import Effects from '@/components/motion/Effects';
import { InstagramIcon, LinkedinIcon } from '@/components/ui/icons';
import styles from './page.module.css';

export function generateStaticParams() {
  return clients.map((c) => ({ slug: c.slug }));
}

/*
  Cada caso es 100 % estático (se genera en el build a partir de clients.ts).
  'navigation' exige que la página completa sea estática y hace que una URL
  inexistente espere el resultado antes de responder, así devuelve un 404
  real en lugar de un 200 con el contenido de "no encontrado".
*/
export const ensureStatic = 'navigation';

/*
  La página usa el slug para todo su contenido, así que no tiene una parte
  común que Next pueda mostrar antes de tenerlo (el aviso "URL data outside
  of Suspense" en desarrollo). Con instant = false se declara que la
  navegación espera la página completa. No se nota: cada caso ya está
  generado en el build y los enlaces lo precargan con prefetch={true}.
  (Pasar el contenido a un <Suspense> haría que una URL inexistente
  respondiera 200 en lugar de 404.)
*/
export const instant = false;

export async function generateMetadata({ params }: PageProps<'/portfolio/[slug]'>): Promise<Metadata> {
  const { slug } = await params;
  const client = clientBySlug(slug);
  if (!client) return {};
  const description = `${client.project} Un trabajo de Fiera, agencia de marketing digital de Uruguay.`;
  return {
    title: `${client.name} · Portfolio`,
    description,
    alternates: { canonical: `/portfolio/${client.slug}` },
    openGraph: {
      title: `${client.name} · Portfolio de Fiera`,
      description,
      url: `/portfolio/${client.slug}`,
    },
  };
}

type MediaPiece = Extract<Piece, { kind: 'image' | 'video' }>;
type Placed = { piece: MediaPiece; n: number };

const ratio = (p: MediaPiece) => p.width / p.height;

/**
 * Ordena las piezas para mostrarlas: si la primera es horizontal, va sola y
 * a todo el ancho; el resto se arma en filas de hasta tres, todas de la misma
 * altura (cada pieza ocupa un ancho proporcional a su formato). Si hay una
 * sola pieza vertical, va con su texto al costado.
 */
function layoutPieces(pieces: Piece[]) {
  const media: Placed[] = [];
  const links: { piece: Extract<Piece, { kind: 'link' }>; n: number }[] = [];
  pieces.forEach((piece, i) => {
    if (piece.kind === 'link') links.push({ piece, n: i + 1 });
    else media.push({ piece, n: i + 1 });
  });
  const feature = media.length > 0 && ratio(media[0].piece) >= 1.3 ? media.shift() : undefined;
  const rows: Placed[][] = [];
  for (let i = 0; i < media.length; i += 3) rows.push(media.slice(i, i + 3));
  // Una pieza sola en la última fila quedaría enorme: se suma a la anterior.
  if (rows.length > 1 && rows[rows.length - 1].length === 1) rows[rows.length - 2].push(...rows.pop()!);
  const solo = !feature && rows.length === 1 && rows[0].length === 1 ? rows.pop()![0] : undefined;
  return { feature, solo, rows, links };
}

function PieceFigure({ piece, n, sizes, solo }: Placed & { sizes: string; solo?: boolean }) {
  return (
    <figure
      className={`${styles.piece} ${solo ? styles.pieceSolo : ''}`}
      style={{ '--ar': ratio(piece) } as React.CSSProperties}
      data-reveal
    >
      <div className={styles.media}>
        {piece.kind === 'image' ? (
          <Image src={piece.src} alt={piece.alt} width={piece.width} height={piece.height} sizes={sizes} />
        ) : (
          <PieceVideo
            src={piece.src}
            poster={piece.poster}
            width={piece.width}
            height={piece.height}
            label={piece.title}
          />
        )}
      </div>
      <figcaption className={styles.pieceCaption}>
        <span className={styles.pieceNum}>{String(n).padStart(2, '0')}</span>
        <span>
          <strong>{piece.title}</strong>
          {piece.caption && <span className={styles.pieceText}>{piece.caption}</span>}
        </span>
      </figcaption>
    </figure>
  );
}

/** Botón grande al perfil de Instagram de la marca. */
function InstagramCta({ client }: { client: Client }) {
  const link = client.links.find((l) => l.label === 'Instagram');
  if (!link) return null;
  const handle = new URL(link.url).pathname.split('/').filter(Boolean)[0];
  return (
    <div className={styles.igWrap} data-reveal data-header-tone="light">
      <a href={link.url} target="_blank" rel="noopener noreferrer" className={styles.ig}>
        <span className={styles.igIcon}>
          <InstagramIcon size={30} />
        </span>
        <span className={styles.igText}>
          <span className={styles.igHandle}>@{handle}</span>
          <span className={styles.igTitle}>Mirá su feed en Instagram</span>
          <span className={styles.igSub}>Lo que creamos para la marca, tal como lo ve su comunidad.</span>
        </span>
        <span className={styles.igArrow}>
          <ArrowUpRight size={26} aria-hidden="true" />
        </span>
        <span className="sr-only"> (se abre en otra pestaña)</span>
      </a>
    </div>
  );
}

function Pending({ children }: { children: React.ReactNode }) {
  return (
    <p className={styles.pending}>
      <span className={styles.pendingTag}>Pendiente</span>
      {children}
    </p>
  );
}

export default async function PortfolioPage({ params }: PageProps<'/portfolio/[slug]'>) {
  const { slug } = await params;
  const client = clientBySlug(slug);
  if (!client) notFound();

  const index = clients.indexOf(client);
  const prev = clients[(index - 1 + clients.length) % clients.length];
  const next = clients[(index + 1) % clients.length];
  const services = client.services.map((id) => serviceById(id)).filter(Boolean);
  const hasMedia = client.pieces.length > 0;
  const { feature, solo, rows, links } = layoutPieces(client.pieces);

  return (
    <main id="contenido" className={styles.page} data-grid-intensity="0.65">
      <div className="wrap">
        <nav className={styles.crumbs} aria-label="Ruta de navegación" data-reveal="fade">
          <Link href="/#marcas" className={styles.back}>
            <ArrowLeft size={16} aria-hidden="true" />
            Marcas
          </Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page">{client.name}</span>
        </nav>

        <header className={styles.head}>
          <div className={styles.headCopy}>
            <p className="eyebrow" data-reveal="fade">
              Portfolio · {String(index + 1).padStart(2, '0')} / {String(clients.length).padStart(2, '0')}
            </p>
            <h1 className={styles.title} data-reveal="lines">
              {client.name}
            </h1>
            <p className={styles.highlight} data-reveal>
              {client.highlight}
            </p>

            <dl className={styles.facts} data-reveal>
              <div>
                <dt>Tipo de trabajo</dt>
                <dd>{client.engagement}</dd>
              </div>
              {client.since && (
                <div>
                  <dt>Trabajamos juntos desde</dt>
                  <dd>{client.since}</dd>
                </div>
              )}
              <div>
                <dt>Servicios</dt>
                <dd>
                  <ul className={styles.serviceList}>
                    {services.map((s) => (
                      <li key={s!.id}>{s!.title}</li>
                    ))}
                  </ul>
                </dd>
              </div>
              {client.links.length > 0 && (
                <div>
                  <dt>Seguilos</dt>
                  <dd className={styles.links}>
                    {client.links.map((link) => (
                      <a key={link.url} href={link.url} target="_blank" rel="noopener noreferrer">
                        {link.label === 'Instagram' ? <InstagramIcon size={16} /> : <LinkedinIcon size={16} />}
                        {link.label}
                        <ArrowUpRight size={14} aria-hidden="true" />
                        <span className="sr-only"> de {client.name} (se abre en otra pestaña)</span>
                      </a>
                    ))}
                  </dd>
                </div>
              )}
            </dl>
          </div>

          <div className={styles.logo} data-reveal="scale">
            <LogoScreen logo={client.logo} name={client.name} size="large" sizes="(max-width: 820px) 80vw, 420px" important />
          </div>
        </header>

        {/* Las piezas quedan fuera de la primera pantalla: un aviso flotante invita a bajar. */}
        {hasMedia && <ScrollCue key={client.slug} target="piezas" label="Ver las piezas" />}

        <section className={styles.block} aria-labelledby="que-hicimos">
          <h2 id="que-hicimos" className={styles.blockTitle} data-reveal="fade">
            <span className={styles.blockNum}>01</span> Qué hicimos
          </h2>
          <div className={styles.blockBody} data-reveal>
            <p className={styles.bodyText}>{client.project}</p>
            {client.tags.length > 0 && (
              <ul className={styles.tags} aria-label="Detalles del trabajo">
                {client.tags.map((t) => (
                  <li key={t} className="tag">
                    {t}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>

        <section className={`${styles.block} ${hasMedia ? styles.blockWide : ''}`} aria-labelledby="piezas">
          <h2 id="piezas" className={styles.blockTitle} data-reveal="fade">
            <span className={styles.blockNum}>02</span> Piezas
          </h2>
          <div className={styles.blockBody}>
            {hasMedia ? (
              <div className={styles.pieces}>
                {feature && <PieceFigure {...feature} sizes="(max-width: 1440px) 92vw, 1280px" />}
                {solo && <PieceFigure {...solo} solo sizes="(max-width: 640px) 92vw, 380px" />}
                {rows.map((row) => {
                  const sum = row.reduce((acc, p) => acc + ratio(p.piece), 0);
                  return (
                    <div
                      key={row[0].n}
                      className={styles.pieceRow}
                      style={{ '--sum': sum, '--count': row.length } as React.CSSProperties}
                    >
                      {row.map((p) => (
                        <PieceFigure
                          key={p.n}
                          {...p}
                          sizes={`(max-width: 640px) 92vw, ${Math.round((ratio(p.piece) / sum) * 92)}vw`}
                        />
                      ))}
                    </div>
                  );
                })}
                {links.length > 0 && (
                  <ul className={styles.linkList}>
                    {links.map(({ piece, n }) => (
                      <li key={n} data-reveal>
                        <a href={piece.url} target="_blank" rel="noopener noreferrer" className={styles.videoLink}>
                          <Play size={20} aria-hidden="true" />
                          {piece.title}
                          <span className="sr-only"> (se abre en otra pestaña)</span>
                        </a>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            ) : (
              <>
                <Pending>Estamos seleccionando las fotos y los videos de este proyecto.</Pending>
                <ul className={styles.placeholders} aria-hidden="true" data-reveal>
                  {['Pieza 01', 'Pieza 02', 'Pieza 03'].map((label) => (
                    <li key={label}>
                      <span>{label}</span>
                      <small>En preparación</small>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </div>
        </section>

        {client.instagramCta && <InstagramCta client={client} />}

        {client.results.length > 0 && (
          <section className={styles.block} aria-labelledby="resultados">
            <h2 id="resultados" className={styles.blockTitle} data-reveal="fade">
              <span className={styles.blockNum}>03</span> Resultados
            </h2>
            <dl className={styles.results} data-reveal>
              {client.results.map((r) => (
                <div key={r.label}>
                  <dt>{r.label}</dt>
                  <dd>{r.value}</dd>
                </div>
              ))}
            </dl>
          </section>
        )}

        <nav className={styles.pager} aria-label="Otras marcas">
          <Link href={`/portfolio/${prev.slug}`} prefetch={true} className={styles.pagerLink} rel="prev">
            <span className={styles.pagerLabel}>
              <ArrowLeft size={16} aria-hidden="true" /> Anterior
            </span>
            <span className={styles.pagerName}>{prev.name}</span>
          </Link>
          <Link
            href={`/portfolio/${next.slug}`}
            prefetch={true}
            className={`${styles.pagerLink} ${styles.pagerNext}`}
            rel="next"
          >
            <span className={styles.pagerLabel}>
              Siguiente <ArrowRight size={16} aria-hidden="true" />
            </span>
            <span className={styles.pagerName}>{next.name}</span>
          </Link>
        </nav>

        <section className={styles.cta} aria-labelledby="cta-title" data-reveal>
          <h2 id="cta-title" className={styles.ctaTitle}>
            ¿Tu marca puede ser <span className="accent">la próxima?</span>
          </h2>
          <Link href="/#contacto" className="pill" data-magnetic>
            Hablemos de tu marca
            <span className="pill-icon">
              <ArrowUpRight />
            </span>
          </Link>
        </section>
      </div>
      {/* La key reinicia las animaciones al pasar de una marca a otra con el paginador. */}
      <Effects key={client.slug} />
    </main>
  );
}
