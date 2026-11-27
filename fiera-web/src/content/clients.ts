/**
 * Marcas con las que trabaja Fiera y sus casos de portfolio.
 *
 * Fuentes: `Assets/Clientes/Clientes.rtf`, Presentación de agencia (página 9)
 * y el material de cada marca en `Material portfolio/` (piezas y notas del equipo).
 *
 * Cómo agregar una marca nueva:
 *   1. Copiá su logo a `public/clients/<slug>.svg` (o .png).
 *   2. Agregá un objeto a `clients` con un `slug` único.
 *   3. Listo: aparece en la home y se genera `/portfolio/<slug>`.
 *
 * Regla: no completes campos con datos supuestos. Si algo no está confirmado,
 * dejalo en `null` o con un array vacío y la web lo muestra como pendiente
 * (o no lo muestra, en el caso de los resultados).
 */
import type { Service } from './services';

export type ClientLink = { label: 'Instagram' | 'LinkedIn' | 'Sitio web'; url: string };

/**
 * Una pieza del portfolio. Se muestran en el orden del array.
 * - image: foto o diseño en /public.
 * - video: archivo mp4/webm en /public, con su portada.
 * - link: un video ya publicado (Instagram, YouTube…), se muestra como botón.
 */
export type Piece = { title: string; caption?: string } & (
  | { kind: 'image'; src: string; alt: string; width: number; height: number }
  | { kind: 'video'; src: string; poster: string; width: number; height: number }
  | { kind: 'link'; url: string }
);

export type ClientResult = {
  /** Solo resultados reales y verificables. */
  label: string;
  value: string;
};

export type Client = {
  slug: string;
  name: string;
  /** `scale`: ajuste óptico uniforme (nunca deforma) para logos con mucho margen. */
  logo: { src: string; width: number; height: number; scale?: number };
  /** Tipo de relación con la marca. */
  engagement: 'Cuenta en gestión' | 'Proyecto';
  /** Desde cuándo trabajamos juntos, si está confirmado. */
  since: string | null;
  /** Texto breve debajo de la tarjeta en la home. */
  highlight: string;
  /** Qué hizo Fiera en este proyecto. */
  project: string;
  /** IDs de `services.ts` que se aplicaron. */
  services: Service['id'][];
  /** Detalles adicionales (formatos, técnicas) como etiquetas. */
  tags: string[];
  links: ClientLink[];
  pieces: Piece[];
  /** Muestra, debajo de las piezas, un botón grande a su perfil de Instagram. */
  instagramCta?: boolean;
  results: ClientResult[];
};

const MAY_2026 = 'Mayo 2026';

export const clients: Client[] = [
  {
    slug: 'mercado-pago',
    name: 'Mercado Pago',
    logo: { src: '/clients/mercado-pago.png', width: 960, height: 640, scale: 1.35 },
    engagement: 'Proyecto',
    since: null,
    highlight: 'Videos UGC para Meta Ads',
    project: 'Producimos videos estilo UGC para sus campañas de Meta Ads.',
    services: ['contenido-ugc'],
    tags: ['Videos UGC', 'Campañas de Meta Ads'],
    links: [],
    pieces: [
      {
        kind: 'video',
        title: 'Video UGC para Meta Ads',
        caption: 'Un anuncio en formato UGC que muestra cómo se cobra con Point Smart.',
        src: '/portfolio/mercado-pago/ugc.mp4',
        poster: '/portfolio/mercado-pago/ugc-poster.jpg',
        width: 720,
        height: 1280,
      },
    ],
    results: [],
  },
  {
    slug: 'esencia-obrador',
    name: 'Esencia Obrador',
    logo: { src: '/clients/esencia-obrador.svg', width: 1024, height: 1024 },
    engagement: 'Cuenta en gestión',
    since: MAY_2026,
    highlight: 'Redes, contenido y Meta Ads',
    project:
      'Trabajamos en la gestión de sus redes sociales, la estrategia digital y de comunicación, la producción y creación de contenido y la gestión de campañas digitales en Meta Ads.',
    services: ['redes-sociales', 'creacion-de-contenido', 'meta-ads'],
    tags: ['Estrategia digital y de comunicación'],
    links: [{ label: 'Instagram', url: 'https://www.instagram.com/esenciaobrador/' }],
    pieces: [
      {
        kind: 'video',
        title: 'Spot publicitario',
        caption: 'Cómo se hace cada tarta, del batido a la primera cucharada.',
        src: '/portfolio/esencia-obrador/spot.mp4',
        poster: '/portfolio/esencia-obrador/spot-poster.jpg',
        width: 1920,
        height: 1080,
      },
      {
        kind: 'image',
        title: 'Evento corporativo',
        caption: 'Gestionamos la presencia de la marca en un evento corporativo.',
        src: '/portfolio/esencia-obrador/evento.jpg',
        alt: 'Pantalla gigante con el logo de Esencia Obrador en un evento corporativo.',
        width: 1747,
        height: 2048,
      },
      {
        kind: 'video',
        title: 'Contenido para redes',
        caption: 'Salimos a la calle a ver si la gente adivina el sabor de cada tarta vasca.',
        src: '/portfolio/esencia-obrador/degustacion.mp4',
        poster: '/portfolio/esencia-obrador/degustacion-poster.jpg',
        width: 720,
        height: 1280,
      },
      {
        kind: 'image',
        title: 'Fotografía de producto',
        caption: 'Fotos de producto para su feed.',
        src: '/portfolio/esencia-obrador/producto.jpg',
        alt: 'Dos tartas vascas de Esencia Obrador vistas desde arriba, con kinotos y stickers de la marca.',
        width: 1608,
        height: 2048,
      },
    ],
    instagramCta: true,
    results: [],
  },
  {
    slug: 'new-dream',
    name: 'New Dream',
    logo: { src: '/clients/new-dream.svg', width: 1024, height: 1024 },
    engagement: 'Cuenta en gestión',
    since: MAY_2026,
    highlight: 'Redes, contenido y Meta Ads',
    project:
      'Trabajamos en la gestión de sus redes sociales, la estrategia digital y de comunicación, la producción y creación de contenido y la gestión de campañas digitales en Meta Ads. Creamos campañas y estrategias enfocadas en potenciar su comunidad y sus ventas.',
    services: ['redes-sociales', 'creacion-de-contenido', 'meta-ads'],
    tags: ['Estrategia digital y de comunicación', 'Comunidad', 'Contenido con IA'],
    links: [{ label: 'Instagram', url: 'https://www.instagram.com/newdream.uy/' }],
    pieces: [
      {
        kind: 'video',
        title: 'Reel de tendencia',
        caption: 'Sumamos la marca a una tendencia del momento: los mejores días para comprar ropa son los que tienen «s».',
        src: '/portfolio/new-dream/reel-trend.mp4',
        poster: '/portfolio/new-dream/reel-trend-poster.jpg',
        width: 720,
        height: 1280,
      },
      {
        kind: 'video',
        title: 'Reel de producto',
        caption: 'Un tono más formal para mostrar sus conjuntos de lana.',
        src: '/portfolio/new-dream/reel.mp4',
        poster: '/portfolio/new-dream/reel-poster.jpg',
        width: 720,
        height: 1280,
      },
      {
        kind: 'image',
        title: 'Foto de producto',
        caption: 'Fotos de producto para sus anuncios y para el feed.',
        src: '/portfolio/new-dream/producto.jpg',
        alt: 'Buzos de colores colgados en un perchero de la tienda New Dream, con su etiqueta de madera.',
        width: 1536,
        height: 2048,
      },
      {
        kind: 'video',
        title: 'Reel con IA',
        caption: 'Mezclamos contenido generado con IA y tomas reales de la tienda.',
        src: '/portfolio/new-dream/reel-ia.mp4',
        poster: '/portfolio/new-dream/reel-ia-poster.jpg',
        width: 720,
        height: 1280,
      },
    ],
    instagramCta: true,
    results: [],
  },
  {
    slug: 'footballtime',
    name: 'FootballTime',
    logo: { src: '/clients/footballtime.svg', width: 600, height: 440, scale: 1.12 },
    engagement: 'Cuenta en gestión',
    since: null,
    highlight: 'Redes, contenido y Meta Ads',
    project:
      'Trabajamos en la gestión de sus redes sociales, la estrategia digital y de comunicación, la producción y creación de contenido y la gestión de campañas digitales en Meta Ads.',
    services: ['redes-sociales', 'creacion-de-contenido', 'meta-ads'],
    tags: ['Estrategia digital y de comunicación'],
    links: [{ label: 'Instagram', url: 'https://www.instagram.com/footballtime.uy/' }],
    pieces: [
      {
        kind: 'video',
        title: 'Alianza con una liga amateur',
        caption: 'Un video para contar la alianza de la marca con una liga de fútbol amateur: sus medias, en la cancha.',
        src: '/portfolio/footballtime/liga.mp4',
        poster: '/portfolio/footballtime/liga-poster.jpg',
        width: 720,
        height: 1280,
      },
    ],
    instagramCta: true,
    results: [],
  },
  {
    slug: 'fitlab',
    name: 'FitLab',
    logo: { src: '/clients/fitlab.svg', width: 900, height: 900 },
    engagement: 'Proyecto',
    since: null,
    highlight: 'Producciones audiovisuales',
    project:
      'Realizamos tres producciones audiovisuales para sus redes sociales: los reels de su campaña «Postemporada».',
    services: ['creacion-de-contenido'],
    tags: ['Campaña «Postemporada»', '3 reels', 'Contenido para redes'],
    links: [{ label: 'Instagram', url: 'https://www.instagram.com/fitlab.fl/' }],
    pieces: [
      {
        kind: 'video',
        title: 'Postemporada · Reel 1',
        caption: 'Evaluaciones y entrenamiento en el laboratorio.',
        src: '/portfolio/fitlab/postemporada-1.mp4',
        poster: '/portfolio/fitlab/postemporada-1-poster.jpg',
        width: 720,
        height: 1280,
      },
      {
        kind: 'video',
        title: 'Postemporada · Reel 2',
        caption: 'El trabajo en la cancha, con el equipo técnico.',
        src: '/portfolio/fitlab/postemporada-2.mp4',
        poster: '/portfolio/fitlab/postemporada-2-poster.jpg',
        width: 720,
        height: 1280,
      },
      {
        kind: 'video',
        title: 'Postemporada · Reel 3',
        caption: 'Entrenamiento en la playa.',
        src: '/portfolio/fitlab/postemporada-3.mp4',
        poster: '/portfolio/fitlab/postemporada-3-poster.jpg',
        width: 720,
        height: 1280,
      },
    ],
    results: [],
  },
  {
    slug: 'biztana',
    name: 'Biztana',
    logo: { src: '/clients/biztana.svg', width: 1024, height: 1024 },
    engagement: 'Proyecto',
    since: null,
    highlight: 'Video con motion graphics e IA',
    project: 'Produjimos un video publicitario con motion graphics e inteligencia artificial.',
    services: ['produccion-ia'],
    tags: ['Video publicitario', 'Motion graphics'],
    links: [{ label: 'LinkedIn', url: 'https://www.linkedin.com/company/gestana/' }],
    pieces: [
      {
        kind: 'video',
        title: 'Video publicitario',
        caption: 'Motion graphics hechos con IA para mostrar cómo la marca ayuda a decidir qué vender, a quién priorizar y cuánto comprar.',
        src: '/portfolio/biztana/video.mp4',
        poster: '/portfolio/biztana/video-poster.jpg',
        width: 720,
        height: 1280,
      },
    ],
    results: [],
  },
  {
    slug: 'altum-studio',
    name: 'Altum Studio',
    logo: { src: '/clients/altum-studio.svg', width: 296, height: 287 },
    engagement: 'Proyecto',
    since: null,
    highlight: 'Relevamiento de obra en foto y video',
    project: 'Producimos el contenido audiovisual y fotográfico del relevamiento de sus obras.',
    services: ['creacion-de-contenido'],
    tags: ['Relevamiento de obra', 'Fotografía', 'Video'],
    links: [],
    pieces: [
      {
        kind: 'image',
        title: 'El equipo en obra',
        src: '/portfolio/altum-studio/obra-1.jpg',
        alt: 'Obreros con casco trabajando en la estructura de un edificio en construcción.',
        width: 1570,
        height: 2048,
      },
      {
        kind: 'image',
        title: 'Movimiento de suelo',
        src: '/portfolio/altum-studio/obra-2.jpg',
        alt: 'Retroexcavadora amarilla trabajando en la excavación de la obra.',
        width: 1365,
        height: 2048,
      },
      {
        kind: 'image',
        title: 'Avance de la estructura',
        src: '/portfolio/altum-studio/obra-3.jpg',
        alt: 'Obreros sobre la losa de hormigón de un edificio en construcción.',
        width: 1384,
        height: 2048,
      },
      {
        kind: 'image',
        title: 'La obra desde afuera',
        src: '/portfolio/altum-studio/obra-4.jpg',
        alt: 'Cartel de obra de un edificio de apartamentos, rodeado de árboles.',
        width: 1365,
        height: 2048,
      },
    ],
    results: [],
  },
];

export const clientBySlug = (slug: string) => clients.find((c) => c.slug === slug);
