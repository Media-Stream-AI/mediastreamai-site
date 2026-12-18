import type { MetadataRoute } from 'next';
import { SITE } from '@/lib/site/config';

export default function robots(): MetadataRoute.Robots {
  return { rules: [{ userAgent: '*', allow: ['/', '/api/datasheets/'], disallow: ['/api/', '/health'] }], sitemap: `${SITE.url}/sitemap.xml`, host: SITE.url };
}
