/**
 * Los seis servicios oficiales de Fiera para la web.
 *
 * - El orden del array es el orden en pantalla (y define la numeración).
 * - `id` se usa en el formulario de contacto: no lo cambies sin revisar
 *   `src/lib/contact.ts`.
 * - `icon` es el nombre de un ícono definido en `src/components/ui/ServiceIcon.tsx`.
 * - `includes` es lo que aparece al expandir la tarjeta. Mantenelo corto.
 *
 * Base: Manual de marca, página 6 (cuatro áreas de servicio), adaptada a los
 * seis nombres oficiales definidos para la web.
 */

export type ServiceIconName = 'social' | 'ads' | 'design' | 'content' | 'ai' | 'ugc';

export type Service = {
  id: string;
  title: string;
  /** Frase corta visible en la tarjeta cerrada. */
  summary: string;
  /** Lo que se revela al expandir. */
  includes: string[];
  icon: ServiceIconName;
};

export const services: Service[] = [
  {
    id: 'redes-sociales',
    title: 'Gestión de redes sociales',
    summary:
      'Planificamos, publicamos y acompañamos a tu comunidad. Una presencia constante, con una voz que suena a tu marca.',
    includes: [
      'Estrategia y línea editorial',
      'Calendario de contenidos',
      'Publicación y gestión de comunidad',
      'Seguimiento y ajustes según lo que funciona',
    ],
    icon: 'social',
  },
  {
    id: 'meta-ads',
    title: 'Gestión de campañas de Meta Ads',
    summary:
      'Campañas en Instagram y Facebook con un objetivo claro. Las seguimos de cerca y las ajustamos sobre la marcha.',
    includes: [
      'Definición de objetivos y públicos',
      'Creatividades pensadas para anuncios',
      'Configuración y seguimiento de campañas',
      'Optimización según los resultados',
    ],
    icon: 'ads',
  },
  {
    id: 'diseno-grafico',
    title: 'Diseño',
    summary:
      'Piezas que se reconocen y se entienden, de una publicación a tu sitio web. Todo con una misma lógica visual.',
    includes: [
      'Piezas para redes y campañas',
      'Presentaciones y materiales de comunicación',
      'Adaptación y orden de la identidad visual',
      'Diseño de sitios y páginas web',
    ],
    icon: 'design',
  },
  {
    id: 'creacion-de-contenido',
    title: 'Creación de contenido',
    summary:
      'Fotos y videos hechos para tu marca, de la idea a la edición. Contenido para contar algo, no para rellenar el feed.',
    includes: [
      'Producción audiovisual',
      'Sesiones de fotos',
      'Sesiones de video',
      'Producciones integrales de foto + video',
    ],
    icon: 'content',
  },
  {
    id: 'produccion-ia',
    title: 'Producción con inteligencia artificial',
    summary:
      'Videos y recursos visuales generados con IA, con la misma intención creativa que cualquier otra pieza.',
    includes: [
      'Producciones de video con IA',
      'Recursos visuales generados con IA',
      'IA integrada a producciones tradicionales',
    ],
    icon: 'ai',
  },
  {
    id: 'contenido-ugc',
    title: 'Contenido UGC',
    summary:
      'Videos con la naturalidad del contenido que hacen las personas reales. Ideales para anuncios y redes.',
    includes: [
      'Idea y guion de cada video',
      'Grabación en formato UGC',
      'Edición para Reels, Stories y anuncios',
      'Versiones pensadas para campañas de Meta Ads',
    ],
    icon: 'ugc',
  },
];

export const serviceById = (id: string) => services.find((s) => s.id === id);
