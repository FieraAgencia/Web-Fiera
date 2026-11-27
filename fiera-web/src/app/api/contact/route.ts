/**
 * Recepción de consultas del formulario de contacto.
 *
 * Proveedores soportados (se usa el primero que esté configurado):
 *   1. Resend (email)      RESEND_API_KEY + CONTACT_TO_EMAIL + CONTACT_FROM_EMAIL
 *   2. Webhook genérico    CONTACT_WEBHOOK_URL (Formspree, Make, Zapier, n8n…)
 *
 * Si no hay ninguno configurado responde 503 `not_configured`.
 * Nunca devuelve éxito sin una confirmación real del proveedor.
 */
import { NextResponse } from 'next/server';
import {
  formatMessage,
  normalize,
  serviceLabel,
  validate,
  type ContactInput,
  type ContactResponse,
} from '@/lib/contact';

const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 5;
// Límite en memoria: suficiente como freno básico. En serverless cada
// instancia tiene su propio contador; para algo estricto usar un KV.
const hits = new Map<string, number[]>();

function rateLimited(key: string) {
  const now = Date.now();
  const recent = (hits.get(key) ?? []).filter((t) => now - t < WINDOW_MS);
  recent.push(now);
  hits.set(key, recent);
  return recent.length > MAX_PER_WINDOW;
}

function reply(body: ContactResponse, status: number) {
  return NextResponse.json(body, { status, headers: { 'Cache-Control': 'no-store' } });
}

async function sendWithResend(input: ContactInput) {
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from: process.env.CONTACT_FROM_EMAIL,
      to: process.env.CONTACT_TO_EMAIL!.split(',').map((s) => s.trim()),
      reply_to: input.email,
      subject: `Nueva consulta web: ${input.nombre}${input.empresa ? ` (${input.empresa})` : ''} · ${serviceLabel(input.servicio)}`,
      text: formatMessage(input),
    }),
    signal: AbortSignal.timeout(10_000),
  });
  if (!res.ok) throw new Error(`Resend respondió ${res.status}`);
  const data = (await res.json().catch(() => null)) as { id?: string } | null;
  if (!data?.id) throw new Error('Resend no confirmó el envío');
}

async function sendWithWebhook(input: ContactInput) {
  const res = await fetch(process.env.CONTACT_WEBHOOK_URL!, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({
      ...input,
      servicio_nombre: serviceLabel(input.servicio),
      origen: 'web',
      fecha: new Date().toISOString(),
    }),
    signal: AbortSignal.timeout(10_000),
  });
  if (!res.ok) throw new Error(`El webhook respondió ${res.status}`);
}

export async function POST(request: Request) {
  let raw: Record<string, unknown>;
  try {
    raw = await request.json();
  } catch {
    return reply({ ok: false, code: 'invalid', message: 'No pudimos leer el formulario.' }, 400);
  }

  // Antispam: campo trampa invisible y tiempo mínimo de completado.
  const startedAt = Number(raw.startedAt);
  const tooFast = Number.isFinite(startedAt) && Date.now() - startedAt < 2500;
  if (typeof raw.website === 'string' && raw.website.trim() !== '') {
    return reply({ ok: false, code: 'invalid', message: 'No pudimos procesar la consulta.' }, 400);
  }
  if (tooFast) {
    return reply(
      { ok: false, code: 'invalid', message: 'Fue muy rápido. Revisá los datos y volvé a enviar.' },
      400,
    );
  }

  const input = normalize(raw);
  const errors = validate(input);
  if (Object.keys(errors).length > 0) {
    return reply({ ok: false, code: 'invalid', errors, message: 'Revisá los campos marcados.' }, 422);
  }

  const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'local';
  if (rateLimited(ip)) {
    return reply(
      {
        ok: false,
        code: 'rate_limited',
        message: 'Recibimos varias consultas seguidas. Esperá unos minutos o escribinos directo.',
      },
      429,
    );
  }

  const hasResend =
    !!process.env.RESEND_API_KEY && !!process.env.CONTACT_TO_EMAIL && !!process.env.CONTACT_FROM_EMAIL;
  const hasWebhook = !!process.env.CONTACT_WEBHOOK_URL;

  if (!hasResend && !hasWebhook) {
    return reply(
      {
        ok: false,
        code: 'not_configured',
        message: 'El formulario todavía no está conectado a un servicio de envío.',
      },
      503,
    );
  }

  try {
    if (hasResend) await sendWithResend(input);
    else await sendWithWebhook(input);
    return reply({ ok: true }, 200);
  } catch (error) {
    console.error('[contacto] Error al enviar la consulta:', error);
    return reply(
      {
        ok: false,
        code: 'provider_error',
        message: 'No pudimos enviar la consulta en este momento.',
      },
      502,
    );
  }
}
