/**
 * Equipo de Fiera.
 * Fuente: Manual de marca, páginas 3 (historia) y 4 (perfiles).
 *
 * Para cambiar una foto: reemplazá el archivo en `src/assets/team/`
 * (o volvé a correr `npm run assets` si cambió en `Assets/Equipo`).
 */
import type { StaticImageData } from 'next/image';
import juntos from '@/assets/team/juntos.jpg';
import joaco from '@/assets/team/joaco.jpg';
import fede from '@/assets/team/fede.jpg';

export type TeamMember = {
  name: string;
  role: string;
  bio: string;
  skills: string[];
  photo: StaticImageData;
  photoAlt: string;
};

export const teamPhoto = {
  image: juntos,
  alt: 'Joaco, a la izquierda con remera negra, y Fede, a la derecha con camisa celeste, los fundadores de Fiera, sobre fondo negro.',
};

export const story = {
  statement: 'La estrategia y la ejecución se sientan en la misma mesa.',
  paragraphs: [
    'Fiera nació en mayo de 2026. Somos dos amigos que estudiamos la Licenciatura en Comunicación y decidimos juntar lo que mejor hace cada uno en un mismo proyecto.',
    'La idea fue armar una agencia ágil, creativa y cercana, que combine estrategia, creatividad, producción y contacto directo. Sin capas entre una buena idea y hacerla realidad: hablás con quienes piensan y hacen el trabajo.',
  ],
  values: ['Contacto directo', 'Criterio', 'Ejecución'],
};

export const team: TeamMember[] = [
  {
    name: 'Joaco',
    role: 'CEO / Producción creativa',
    bio: 'El productor creativo. Hace los videos, las fotos y el diseño, y lleva adelante la producción audiovisual de cada proyecto. Convierte ideas en piezas concretas, con intención visual.',
    skills: ['Video', 'Foto', 'Diseño', 'Producción'],
    photo: joaco,
    photoAlt: 'Retrato de Joaco con remera negra y brazos cruzados.',
  },
  {
    name: 'Fede',
    role: 'CEO / Gestión de cuentas',
    bio: 'Planifica, ordena y lleva adelante la gestión de las cuentas. Organiza prioridades, calendarios y entregas para que el trabajo avance y cada cliente sepa qué está pasando.',
    skills: ['Planificación', 'Cuentas', 'Calendarios', 'Seguimiento'],
    photo: fede,
    photoAlt: 'Retrato de Fede con camisa celeste.',
  },
];
