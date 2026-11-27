import type { Metadata, Viewport } from 'next';
import localFont from 'next/font/local';
import AnimatedGrid from '@/components/background/AnimatedGrid';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import InlineScript from '@/components/layout/InlineScript';
import { site } from '@/content/site';
import './globals.css';

// Inter oficial (Assets/Font), variable y reducida al alfabeto latino.
const inter = localFont({
  src: './fonts/inter-var.woff2',
  weight: '100 900',
  style: 'normal',
  display: 'swap',
  variable: '--font-inter',
  fallback: ['ui-sans-serif', 'system-ui', 'Arial'],
});

const title = 'Fiera — Más cerca de tu marca';
const description = site.description;

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: `${title} | Agencia de marketing digital en Uruguay`,
    template: '%s | Fiera',
  },
  description,
  applicationName: site.name,
  keywords: [
    'agencia de marketing digital',
    'Uruguay',
    'gestión de redes sociales',
    'Meta Ads',
    'diseño gráfico',
    'diseño web',
    'creación de contenido',
    'contenido UGC',
    'producción con inteligencia artificial',
  ],
  authors: [{ name: site.legalName }],
  creator: site.legalName,
  alternates: { canonical: '/' },
  openGraph: {
    type: 'website',
    locale: 'es_UY',
    url: '/',
    siteName: site.name,
    title,
    description,
  },
  twitter: {
    card: 'summary_large_image',
    title,
    description,
  },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  themeColor: '#151515',
  colorScheme: 'dark',
  width: 'device-width',
  initialScale: 1,
};

/*
  Se ejecuta antes del primer pintado:
  - `js`: hay JavaScript.
  - `fx`: se pueden ocultar elementos para revelarlos (sin movimiento reducido).
  - `intro`: primera visita de la sesión a la home → animación de entrada.
  Si las animaciones no se inicializan en 4 s, se quita `fx` para no dejar
  contenido oculto.
*/
const bootScript = `(function(){var d=document.documentElement;d.classList.add('js');try{var r=window.matchMedia('(prefers-reduced-motion: reduce)').matches;if(!r){d.classList.add('fx');if(location.pathname==='/'&&!sessionStorage.getItem('fiera-intro')){d.classList.add('intro');sessionStorage.setItem('fiera-intro','1');}}}catch(e){}setTimeout(function(){if(!d.classList.contains('fx-ready'))d.classList.remove('fx','intro');},4000);})();`;

const organization = {
  '@context': 'https://schema.org',
  '@type': 'ProfessionalService',
  name: site.legalName,
  alternateName: site.name,
  slogan: site.tagline,
  description,
  url: site.url,
  email: site.contact.email,
  telephone: site.contact.whatsapp.map((w) => `+${w.international}`),
  foundingDate: site.foundingDate,
  areaServed: { '@type': 'Country', name: site.country },
  address: { '@type': 'PostalAddress', addressCountry: 'UY' },
  sameAs: [site.social.instagram.url],
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="es-UY" className={inter.variable} data-scroll-behavior="smooth" suppressHydrationWarning>
      <head>
        <InlineScript html={bootScript} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organization).replace(/</g, '\\u003c') }}
        />
      </head>
      <body>
        <a className="skip-link" href="#contenido">
          Saltar al contenido
        </a>
        <AnimatedGrid />
        <Header />
        {children}
        <Footer />
      </body>
    </html>
  );
}
