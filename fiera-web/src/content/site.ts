/**
 * Datos generales de Fiera.
 * Fuente: Manual de marca (2026) y Presentación de agencia, páginas 2–5 y 10.
 * Editá este archivo para cambiar textos globales, contacto o redes.
 */

export type WhatsAppLine = {
  /** Como se muestra en la web. */
  display: string;
  /** Número en formato internacional, sin "+" ni espacios (para wa.me). */
  international: string;
};

export const site = {
  name: 'Fiera',
  legalName: 'Fiera Agencia',
  tagline: 'Más cerca de tu marca.',
  country: 'Uruguay',
  foundingDate: '2026-05',
  /**
   * URL pública del sitio. Se define con NEXT_PUBLIC_SITE_URL al desplegar
   * (por ejemplo https://fiera.com.uy). El dominio todavía no está confirmado.
   */
  url: process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000',
  description:
    'Fiera es una agencia de marketing digital de Uruguay. Un equipo chico y presente que gestiona redes, campañas de Meta Ads, diseño, contenido, producción con IA y UGC, con contacto directo.',

  contact: {
    email: 'apfiera@gmail.com',
    whatsapp: [
      { display: '+598 92 176 092', international: '59892176092' },
      { display: '+598 98 199 405', international: '59898199405' },
    ] satisfies WhatsAppLine[],
  },

  social: {
    instagram: {
      handle: '@fieraagencia',
      url: 'https://www.instagram.com/fieraagencia/',
    },
  },
} as const;

export const navigation = [
  { label: 'Inicio', href: '/#inicio', id: 'inicio' },
  { label: 'Servicios', href: '/#servicios', id: 'servicios' },
  { label: 'Equipo', href: '/#equipo', id: 'equipo' },
  { label: 'Marcas', href: '/#marcas', id: 'marcas' },
] as const;

export function whatsappLink(line: WhatsAppLine, text?: string) {
  const query = text ? `?text=${encodeURIComponent(text)}` : '';
  return `https://wa.me/${line.international}${query}`;
}
