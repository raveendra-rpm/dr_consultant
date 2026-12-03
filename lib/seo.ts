import type { Metadata } from 'next';
import type { BlogArticle } from './blogArticles';
import { stripHtmlToText } from './blogContent';

export const SITE_NAME = 'Dr. Divya Singh';
export const HOME_TITLE = 'Dr. Divya Singh | Obstetrician & Gynaecologist';
export const HOME_DESCRIPTION = 'Dr. Divya Singh offers obstetrics, gynaecology, and fertility care in Varanasi, with in-clinic and online consultations.';
export const BLOG_TITLE = 'Blog & Health Insights | Dr. Divya Singh';
export const BLOG_DESCRIPTION = 'Read about pregnancy care, PCOS, fertility, and women’s wellness at Dr. Divya Singh’s clinic in Varanasi.';

function configuredSiteUrl() {
  try {
    const url = new URL(process.env.SITE_URL?.trim() ?? '');
    if (url.protocol === 'https:' && !url.username && !url.password && url.pathname === '/' && !url.search && !url.hash) {
      return url;
    }
  } catch {
    // An unpublished environment has no canonical origin.
  }
  return undefined;
}

export const siteUrl = configuredSiteUrl();
export const siteIndexable = Boolean(
  siteUrl &&
  process.env.NODE_ENV === 'production' &&
  (!process.env.VERCEL_ENV || process.env.VERCEL_ENV === 'production') &&
  process.env.SITE_INDEXABLE !== 'false'
);

export function publicUrl(path: string) {
  if (!siteUrl || !path.startsWith('/') || path.startsWith('//')) return undefined;
  const url = new URL(path, siteUrl);
  return url.origin === siteUrl.origin ? url.href : undefined;
}

export function isoDate(value?: string | Date) {
  if (!value) return undefined;
  const date = new Date(value);
  return Number.isFinite(date.getTime()) ? date.toISOString() : undefined;
}

function imageUrl(image?: string) {
  if (!image) return undefined;
  if (image.startsWith('/')) return publicUrl(image);
  try {
    const url = new URL(image);
    return url.protocol === 'https:' && !url.username && !url.password ? url.href : undefined;
  } catch {
    return undefined;
  }
}

export function articlePath(slug: string) {
  return `/blog/${encodeURIComponent(slug)}`;
}

export function pageMetadata({
  title, description, path, noIndex = false, article,
}: {
  title: string;
  description: string;
  path: string;
  noIndex?: boolean;
  article?: BlogArticle;
}): Metadata {
  const url = publicUrl(path);
  const canonical = article?.canonicalUrl?.trim() || url;
  const featured = imageUrl(article?.coverImage);
  const image = featured ?? publicUrl('/assets/dr_divya.jpeg');
  const images = image ? [{
    url: image,
    alt: featured ? article?.featuredImageAlt?.trim() || article?.title || SITE_NAME : 'Portrait of Dr. Divya Singh',
    ...(featured ? {} : { width: 1199, height: 1600 }),
  }] : undefined;
  const social = { title, description, url: canonical, siteName: SITE_NAME, locale: 'en_IN', images };

  return {
    title: { absolute: title },
    description,
    ...(canonical ? { alternates: { canonical } } : {}),
    robots: { index: siteIndexable && !noIndex, follow: siteIndexable && !noIndex },
    openGraph: article ? {
      ...social,
      type: 'article',
      publishedTime: isoDate(article.publishedAt),
      modifiedTime: isoDate(article.updatedAt),
      section: article.tag,
    } : { ...social, type: 'website' },
    twitter: { card: 'summary_large_image', title, description, images },
  };
}

export function articleMetadata(article: BlogArticle) {
  return pageMetadata({
    title: article.seoTitle?.trim() || `${article.title} | ${SITE_NAME}`,
    description: article.seoDescription?.trim() || stripHtmlToText(article.excerpt),
    path: articlePath(article.slug),
    noIndex: article.noIndex,
    article,
  });
}

function sitePerson() {
  return {
    '@type': 'Person',
    '@id': publicUrl('/#dr-divya-singh'),
    name: SITE_NAME,
    url: publicUrl('/'),
    jobTitle: 'Obstetrician, Gynaecologist and Fertility Specialist',
    sameAs: ['https://www.instagram.com/dr.divya.singh__/'],
  };
}

export function websiteSchema() {
  if (!siteUrl) return undefined;
  return {
    '@context': 'https://schema.org',
    '@graph': [
      sitePerson(),
      {
        '@type': 'WebSite',
        '@id': publicUrl('/#website'),
        url: publicUrl('/'),
        name: SITE_NAME,
        inLanguage: 'en-IN',
        publisher: { '@id': publicUrl('/#dr-divya-singh') },
      },
    ],
  };
}

export function blogArticleSchema(article: BlogArticle) {
  const url = publicUrl(articlePath(article.slug));
  if (!url || article.noIndex) return undefined;

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BlogPosting',
        '@id': `${url}#article`,
        headline: article.title,
        description: stripHtmlToText(article.excerpt),
        url,
        mainEntityOfPage: { '@type': 'WebPage', '@id': url },
        articleSection: article.tag,
        inLanguage: 'en-IN',
        datePublished: isoDate(article.publishedAt),
        dateModified: isoDate(article.updatedAt),
        image: imageUrl(article.coverImage),
        publisher: sitePerson(),
        author: article.author?.trim() ? { '@type': 'Person', name: article.author.trim() } : undefined,
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: publicUrl('/') },
          { '@type': 'ListItem', position: 2, name: 'Health Tips & Insights', item: publicUrl('/blog') },
          { '@type': 'ListItem', position: 3, name: article.title, item: url },
        ],
      },
    ],
  };
}
