'use client';

import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import { ArrowUpRight, Check, ChevronDown, CircleAlert, Copy, LoaderCircle, Mail } from 'lucide-react';
import {
  UNDECIDED,
  formatMessage,
  limits,
  normalize,
  serviceOptions,
  validate,
  validateField,
  type ContactErrors,
  type ContactField,
  type ContactInput,
  type ContactResponse,
} from '@/lib/contact';
import { SELECT_SERVICE_EVENT } from '@/lib/events';
import { site, whatsappLink } from '@/content/site';
import { WhatsappIcon } from '@/components/ui/icons';
import styles from './ContactForm.module.css';

type Status =
  | { kind: 'idle' }
  | { kind: 'sending' }
  | { kind: 'success'; name: string }
  | { kind: 'unavailable'; message: string }
  | { kind: 'error'; message: string };

const empty: ContactInput = { nombre: '', empresa: '', email: '', servicio: UNDECIDED, mensaje: '' };
const order: ContactField[] = ['nombre', 'empresa', 'email', 'servicio', 'mensaje'];

export default function ContactForm() {
  const [values, setValues] = useState<ContactInput>(empty);
  const [errors, setErrors] = useState<ContactErrors>({});
  const [touched, setTouched] = useState<Partial<Record<ContactField, boolean>>>({});
  const [status, setStatus] = useState<Status>({ kind: 'idle' });
  const [copied, setCopied] = useState(false);
  const startedAt = useRef(0);
  const formRef = useRef<HTMLFormElement>(null);
  const statusRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    startedAt.current = Date.now();
    const onSelect = (e: Event) => {
      const id = (e as CustomEvent<string>).detail;
      if (serviceOptions.some((o) => o.value === id)) setValues((v) => ({ ...v, servicio: id }));
    };
    window.addEventListener(SELECT_SERVICE_EVENT, onSelect);
    return () => window.removeEventListener(SELECT_SERVICE_EVENT, onSelect);
  }, []);

  useEffect(() => {
    if (status.kind === 'success' || status.kind === 'unavailable' || status.kind === 'error') {
      statusRef.current?.focus();
    }
  }, [status.kind]);

  const onChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const field = e.target.name as ContactField;
    const value = e.target.value;
    setValues((v) => ({ ...v, [field]: value }));
    if (touched[field]) setErrors((er) => ({ ...er, [field]: validateField(field, value.trim()) }));
  };

  const onBlur = (field: ContactField) => {
    setTouched((t) => ({ ...t, [field]: true }));
    setErrors((er) => ({ ...er, [field]: validateField(field, values[field].trim()) }));
  };

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (status.kind === 'sending') return;
    const data = normalize(values);
    const found = validate(data);
    setErrors(found);
    setTouched({ nombre: true, empresa: true, email: true, servicio: true, mensaje: true });
    const first = order.find((f) => found[f]);
    if (first) {
      formRef.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }

    setStatus({ kind: 'sending' });
    const honeypot = (formRef.current?.elements.namedItem('website') as HTMLInputElement | null)?.value ?? '';
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...data, website: honeypot, startedAt: startedAt.current }),
      });
      const body = (await res.json().catch(() => null)) as ContactResponse | null;
      if (res.ok && body?.ok) {
        setStatus({ kind: 'success', name: data.nombre });
        return;
      }
      if (body && !body.ok && body.code === 'invalid' && body.errors) {
        setErrors(body.errors);
        setStatus({ kind: 'idle' });
        return;
      }
      if (body && !body.ok && body.code === 'not_configured') {
        setStatus({ kind: 'unavailable', message: body.message });
        return;
      }
      setStatus({
        kind: 'error',
        message: body && !body.ok ? body.message : 'No pudimos enviar la consulta en este momento.',
      });
    } catch {
      setStatus({ kind: 'error', message: 'No pudimos conectarnos. Revisá tu conexión e intentá de nuevo.' });
    }
  };

  const reset = () => {
    setValues(empty);
    setErrors({});
    setTouched({});
    setStatus({ kind: 'idle' });
    startedAt.current = Date.now();
  };

  const message = formatMessage(normalize(values));
  const mailto = `mailto:${site.contact.email}?subject=${encodeURIComponent(
    `Consulta web${values.empresa ? ` · ${values.empresa}` : ''}`,
  )}&body=${encodeURIComponent(message)}`;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(message);
      setCopied(true);
      setTimeout(() => setCopied(false), 3000);
    } catch {
      setCopied(false);
    }
  };

  if (status.kind === 'success') {
    return (
      <div className={styles.result} ref={statusRef} tabIndex={-1} role="status">
        <span className={styles.resultIcon}>
          <Check size={22} aria-hidden="true" />
        </span>
        <h3 className={styles.resultTitle}>¡Gracias, {status.name}!</h3>
        <p className={styles.resultText}>
          Recibimos tu consulta. Te respondemos al email que nos dejaste.
        </p>
        <button type="button" className="text-link" onClick={reset}>
          Enviar otra consulta
        </button>
      </div>
    );
  }

  const field = (name: ContactField) => ({
    id: `contacto-${name}`,
    name,
    value: values[name],
    onChange,
    onBlur: () => onBlur(name),
    'aria-invalid': errors[name] ? true : undefined,
    'aria-describedby': errors[name] ? `contacto-${name}-error` : undefined,
  });

  const errorText = (name: ContactField) =>
    errors[name] ? (
      <p id={`contacto-${name}-error`} className={styles.error}>
        <CircleAlert size={15} aria-hidden="true" />
        {errors[name]}
      </p>
    ) : null;

  const errorCount = Object.values(errors).filter(Boolean).length;

  return (
    <form ref={formRef} className={styles.form} onSubmit={onSubmit} noValidate data-reveal aria-describedby="contacto-ayuda">
      <p id="contacto-ayuda" className={styles.help}>
        Los campos con * son obligatorios.
      </p>

      <div className={styles.field} data-invalid={errors.nombre ? '' : undefined}>
        <label htmlFor="contacto-nombre">Nombre *</label>
        <input {...field('nombre')} type="text" autoComplete="name" maxLength={limits.nombre} placeholder="¿Cómo te llamás?" required />
        {errorText('nombre')}
      </div>

      <div className={styles.field} data-invalid={errors.empresa ? '' : undefined}>
        <label htmlFor="contacto-empresa">Empresa o marca</label>
        <input {...field('empresa')} type="text" autoComplete="organization" maxLength={limits.empresa} placeholder="El nombre de tu proyecto" />
        {errorText('empresa')}
      </div>

      <div className={`${styles.field} ${styles.full}`} data-invalid={errors.email ? '' : undefined}>
        <label htmlFor="contacto-email">Email *</label>
        <input {...field('email')} type="email" inputMode="email" autoComplete="email" maxLength={limits.email} placeholder="nombre@tumarca.com" required />
        {errorText('email')}
      </div>

      <div className={`${styles.field} ${styles.full}`} data-invalid={errors.servicio ? '' : undefined}>
        <label htmlFor="contacto-servicio">Servicio de interés</label>
        <div className={styles.selectWrap}>
          <select {...field('servicio')}>
            {serviceOptions.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
          <ChevronDown size={18} aria-hidden="true" className={styles.chevron} />
        </div>
        {errorText('servicio')}
      </div>

      <div className={`${styles.field} ${styles.full}`} data-invalid={errors.mensaje ? '' : undefined}>
        <label htmlFor="contacto-mensaje">Mensaje *</label>
        <textarea
          {...field('mensaje')}
          rows={4}
          maxLength={limits.mensaje}
          placeholder="Una idea, un desafío o ese proyecto que querés arrancar…"
          required
        />
        <div className={styles.fieldFoot}>
          {errorText('mensaje')}
          <span className={styles.count} aria-hidden="true">
            {values.mensaje.length}/{limits.mensaje}
          </span>
        </div>
      </div>

      {/* Campo trampa para bots: invisible para personas y lectores de pantalla. */}
      <div className={styles.trap} aria-hidden="true">
        <label htmlFor="contacto-website">No completar</label>
        <input id="contacto-website" name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      <div className={styles.bottom}>
        <button type="submit" className="pill dark" disabled={status.kind === 'sending'} data-magnetic>
          {status.kind === 'sending' ? 'Enviando…' : 'Enviar consulta'}
          <span className="pill-icon">
            {status.kind === 'sending' ? <LoaderCircle className={styles.spin} /> : <ArrowUpRight />}
          </span>
        </button>
        <p className={styles.note}>Te respondemos al email que nos dejes.</p>
      </div>

      <div aria-live="polite" className={styles.live}>
        {errorCount > 0 && status.kind === 'idle' && touched.nombre ? (
          <p className={styles.summary}>
            <CircleAlert size={16} aria-hidden="true" />
            {errorCount === 1 ? 'Revisá el campo marcado.' : `Revisá los ${errorCount} campos marcados.`}
          </p>
        ) : null}
      </div>

      {(status.kind === 'unavailable' || status.kind === 'error') && (
        <div className={styles.fallback} ref={statusRef} tabIndex={-1} role="alert">
          <p className={styles.fallbackTitle}>
            <CircleAlert size={18} aria-hidden="true" />
            Tu consulta no se envió.
          </p>
          <p className={styles.fallbackText}>
            {status.message} Mientras tanto, podés mandárnosla directo, ya armada con lo que escribiste:
          </p>
          <div className={styles.fallbackActions}>
            <a href={mailto} className={styles.fallbackBtn}>
              <Mail size={17} aria-hidden="true" />
              Enviar por email
            </a>
            <a
              href={whatsappLink(site.contact.whatsapp[0], message)}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.fallbackBtn}
            >
              <WhatsappIcon size={17} />
              Enviar por WhatsApp
            </a>
            <button type="button" className={styles.fallbackBtn} onClick={copy}>
              {copied ? <Check size={17} aria-hidden="true" /> : <Copy size={17} aria-hidden="true" />}
              {copied ? 'Copiado' : 'Copiar mensaje'}
            </button>
          </div>
        </div>
      )}
    </form>
  );
}
