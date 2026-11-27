import type { MetadataRoute } from 'next';
import { clients } from '@/content/clients';
import { site } from '@/content/site';

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: `${site.url}/`, changeFrequency: 'monthly', priority: 1 },
    ...clients.map((c) => ({
      url: `${site.url}/portfolio/${c.slug}`,
      changeFrequency: 'monthly' as const,
      priority: 0.7,
    })),
  ];
}
