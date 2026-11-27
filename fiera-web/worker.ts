/**
 * Entrada del Worker de Cloudflare (ver wrangler.jsonc → main).
 *
 * Envuelve el Worker que genera OpenNext con una sola regla: una URL de
 * portfolio de una marca que no existe responde 404 directamente.
 *
 * Por qué: todas las páginas del sitio se generan en el build y el Worker las
 * sirve ya hechas. La única que Next tendría que generar en el momento es la de
 * un slug desconocido (para responder 404), y ese render en vivo con Cache
 * Components todavía no funciona en el runtime de Cloudflare: se cuelga y
 * termina en un error 500. (OpenNext lo avisa en el build: "Cache Components
 * are not fully supported on Cloudflare yet".)
 */
// eslint-disable-next-line @typescript-eslint/ban-ts-comment
// @ts-ignore — .open-next/worker.js se genera en el build (opennextjs-cloudflare build).
import openNext from './.open-next/worker.js';
import { clients } from './src/content/clients';

type Handler = { fetch: (request: Request, env: unknown, ctx: unknown) => Promise<Response> };
const handler = openNext as Handler;

const slugs = new Set(clients.map((c) => c.slug));
const PORTFOLIO_PAGE = /^\/portfolio\/([^/]+)\/?$/;

const worker = {
  async fetch(request: Request, env: unknown, ctx: unknown): Promise<Response> {
    const url = new URL(request.url);
    const match = url.pathname.match(PORTFOLIO_PAGE);
    if (match && !slugs.has(decodeURIComponent(match[1]))) {
      // La página 404 de Next ya está generada: se pide una ruta inexistente
      // fuera de /portfolio y se devuelve con su estado 404.
      const notFound = await handler.fetch(
        new Request(new URL('/_not-found', url), { headers: request.headers }),
        env,
        ctx,
      );
      return new Response(notFound.body, { status: 404, headers: notFound.headers });
    }
    return handler.fetch(request, env, ctx);
  },
};

export default worker;
