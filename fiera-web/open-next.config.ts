import { defineCloudflareConfig } from '@opennextjs/cloudflare';
import staticAssetsIncrementalCache from '@opennextjs/cloudflare/overrides/incremental-cache/static-assets-incremental-cache';

/*
  El sitio es casi todo estático: las páginas se generan en el build y no se
  revalidan en producción. Por eso la caché se lee de los archivos estáticos
  del Worker, sin necesidad de R2, KV ni otras bases de Cloudflare.
  (enableCacheInterception queda apagado: no es compatible con el prerender
  parcial que usa cacheComponents.)
*/
export default defineCloudflareConfig({
  incrementalCache: staticAssetsIncrementalCache,
});
