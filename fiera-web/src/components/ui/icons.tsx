/**
 * Íconos de marcas (Lucide no incluye logos de terceros) e íconos de servicios.
 */
import type { SVGProps } from 'react';
import { Clapperboard, MessagesSquare, PenTool, Smartphone, Sparkles, Target } from 'lucide-react';
import type { ServiceIconName } from '@/content/services';

type IconProps = SVGProps<SVGSVGElement> & { size?: number };

const base = (size = 20): SVGProps<SVGSVGElement> => ({
  width: size,
  height: size,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.6,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': true,
  focusable: false,
});

export function InstagramIcon({ size, ...props }: IconProps) {
  return (
    <svg {...base(size)} {...props}>
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4.2" />
      <circle cx="17.4" cy="6.6" r="0.6" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function LinkedinIcon({ size, ...props }: IconProps) {
  return (
    <svg {...base(size)} {...props}>
      <rect x="3" y="3" width="18" height="18" rx="3" />
      <path d="M8 10.5V16M8 7.6v.01M11.5 16v-5.5m0 2.3c0-1.4 1-2.3 2.3-2.3s2.2.9 2.2 2.3V16" />
    </svg>
  );
}

export function WhatsappIcon({ size, ...props }: IconProps) {
  return (
    <svg {...base(size)} {...props}>
      <path d="M4.2 19.8 5.3 16A8 8 0 1 1 8.2 18.8Z" />
      <path d="M9.2 8.6c.2-.4.5-.5.8-.5h.5l.8 1.8-.6.8c.5 1 1.3 1.8 2.3 2.3l.8-.6 1.8.8v.5c0 .3-.1.6-.5.8-.7.4-1.7.4-2.6 0a7 7 0 0 1-3.6-3.6c-.4-.9-.4-1.9 0-2.6Z" />
    </svg>
  );
}

const serviceIcons = {
  social: MessagesSquare,
  ads: Target,
  design: PenTool,
  content: Clapperboard,
  ai: Sparkles,
  ugc: Smartphone,
} satisfies Record<ServiceIconName, unknown>;

export function ServiceIcon({ name, size = 30 }: { name: ServiceIconName; size?: number }) {
  const Icon = serviceIcons[name];
  return <Icon size={size} strokeWidth={1.3} aria-hidden="true" focusable="false" />;
}
