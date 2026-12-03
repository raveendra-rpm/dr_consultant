import type { MetadataRoute } from 'next';
import { publicUrl, siteIndexable } from '@/lib/seo';

export const dynamic = 'force-dynamic';

export default function robots(): MetadataRoute.Robots {
  if (!siteIndexable) return { rules: { userAgent: '*', disallow: '/' } };

  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: ['/admin/', '/api/'],
    },
    sitemap: publicUrl('/sitemap.xml'),
  };
}
