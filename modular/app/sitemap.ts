import type { MetadataRoute } from 'next';
import { SITE } from '@/lib/site/config';

const ROUTES = ['', '/modular-systems', '/products/sofc', '/products/power-pod', '/products/gpu-pod', '/products/cooling-pod', '/explorer', '/configurator', '/engineering', '/sustainability', '/deployment', '/sentinel', '/resources', '/contact', '/about', '/privacy'];

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date('2027-01-01');
  return ROUTES.map((r) => ({ url: `${SITE.url}${r}`, lastModified: now, changeFrequency: 'monthly', priority: r === '' ? 1 : r.startsWith('/products') ? 0.9 : 0.7 }));
}
