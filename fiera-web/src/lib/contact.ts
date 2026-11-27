/**
 * Validación del formulario de contacto.
 * Se usa en el navegador (mensajes inmediatos) y en el servidor
 * (`/api/contact`), que es la validación que realmente cuenta.
 */
import { services } from '@/content/services';

export const UNDECIDED = 'a-definir';

export const serviceOptions = [
  ...services.map((s) => ({ value: s.id, label: s.title })),
  { value: UNDECIDED, label: 'Todavía no lo sé, lo charlamos' },
];

export type ContactInput = {
  nombre: string;
  empresa: string;
  email: string;
  servicio: string;
  mensaje: string;
};

export type ContactField = keyof ContactInput;
export type ContactErrors = Partial<Record<ContactField, string>>;

export const limits = {
  nombre: 80,
  empresa: 120,
  email: 160,
  mensaje: 3000,
} as const;

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function normalize(raw: Partial<Record<string, unknown>>): ContactInput {
  const text = (v: unknown) => (typeof v === 'string' ? v.trim() : '');
  return {
    nombre: text(raw.nombre),
    empresa: text(raw.empresa),
    email: text(raw.email).toLowerCase(),
    servicio: text(raw.servicio) || UNDECIDED,
    mensaje: text(raw.mensaje),
  };
}

export function validateField(field: ContactField, value: string): string | undefined {
  switch (field) {
    case 'nombre':
      if (!value) return 'Contanos cómo te llamás.';
      if (value.length < 2) return 'El nombre es demasiado corto.';
      if (value.length > limits.nombre) return `Usá hasta ${limits.nombre} caracteres.`;
      return;
    case 'empresa':
      if (value.length > limits.empresa) return `Usá hasta ${limits.empresa} caracteres.`;
      return;
    case 'email':
      if (!value) return 'Necesitamos un email para responderte.';
      if (!EMAIL.test(value) || value.length > limits.email)
        return 'Revisá el email: parece que falta algo (ej.: nombre@marca.com).';
      return;
    case 'servicio':
      if (!serviceOptions.some((o) => o.value === value)) return 'Elegí una opción de la lista.';
      return;
    case 'mensaje':
      if (!value) return 'Contanos un poco sobre tu marca o tu idea.';
      if (value.length < 10) return 'Contanos un poco más (al menos 10 caracteres).';
      if (value.length > limits.mensaje) return `Usá hasta ${limits.mensaje} caracteres.`;
      return;
  }
}

export function validate(input: ContactInput): ContactErrors {
  const errors: ContactErrors = {};
  (Object.keys(input) as ContactField[]).forEach((field) => {
    const error = validateField(field, input[field]);
    if (error) errors[field] = error;
  });
  return errors;
}

export function serviceLabel(value: string) {
  return serviceOptions.find((o) => o.value === value)?.label ?? value;
}

/** Texto plano de la consulta, para email o para copiarlo. */
export function formatMessage(input: ContactInput) {
  return [
    `Nombre: ${input.nombre}`,
    `Empresa / marca: ${input.empresa || '—'}`,
    `Email: ${input.email}`,
    `Servicio de interés: ${serviceLabel(input.servicio)}`,
    '',
    input.mensaje,
  ].join('\n');
}

export type ContactResponse =
  | { ok: true }
  | {
      ok: false;
      code: 'invalid' | 'not_configured' | 'rate_limited' | 'provider_error';
      errors?: ContactErrors;
      message: string;
    };
