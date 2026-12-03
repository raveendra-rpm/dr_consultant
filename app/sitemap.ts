import type { MetadataRoute } from 'next';
import { getIndexableBlogArticles } from '@/lib/blogArticles';
import { articlePath, isoDate, publicUrl, siteIndexable } from '@/lib/seo';

export const dynamic = 'force-dynamic';

const publicPaths = ['/', '/book-online', '/blog', '/campaign', '/privacy', '/refund', '/terms'];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  if (!siteIndexable) return [];

  const entries: MetadataRoute.Sitemap = [];
  for (const path of publicPaths) {
    const url = publicUrl(path);
    if (url) entries.push({ url });
  }

  const articles = await getIndexableBlogArticles();
  for (const article of articles) {
    const url = publicUrl(articlePath(article.slug));
    const lastModified = isoDate(article.updatedAt ?? article.publishedAt);
    if (url) entries.push({ url, lastModified });
  }

  return entries;
}
