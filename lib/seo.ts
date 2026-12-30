import type { Metadata } from 'next';
import type { BlogArticle } from './blogArticles';
import { stripHtmlToText } from './blogContent';
import { CLINIC_PHONE } from './clinicContact';

export const SITE_NAME = 'Dr. Divya Singh';
export const HOME_TITLE = 'Dr. Divya Singh | Obstetrician & Gynaecologist';
export const HOME_DESCRIPTION =
  'Dr. Divya Singh offers obstetrics, gynaecology, and fertility care in Varanasi, with in-clinic and online consultations.';
export const BLOG_TITLE = 'Blog & Health Insights | Dr. Divya Singh';
export const BLOG_DESCRIPTION =
  'Read about pregnancy care, PCOS, fertility, and women’s wellness at Dr. Divya Singh’s clinic in Varanasi.';

const DEFAULT_KEYWORDS = [
  'Dr. Divya Singh',
  'Gynaecologist in Varanasi',
  'Obstetrician Varanasi',
  'Fertility Specialist Varanasi',
  'Online Gynaecologist Consultation India',
  'PCOS Specialist Varanasi',
  'High Risk Pregnancy Care',
  'Gynae Endoscopy',
  'Sudha Surgical Multispeciality Hospital Varanasi',
];

function configuredSiteUrl() {
  const candidates = [
    process.env.SITE_URL?.trim(),
    process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim()
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL.trim()}`
      : undefined,
  ];

  for (const raw of candidates) {
    if (!raw) continue;
    try {
      const url = new URL(raw);
      if (
        url.protocol === 'https:' &&
        !url.username &&
        !url.password &&
        url.pathname === '/' &&
        !url.search &&
        !url.hash
      ) {
        return url;
      }
    } catch {
      // Ignore malformed origin candidates.
    }
  }
  return undefined;
}

export const siteUrl = configuredSiteUrl();
export const siteIndexable = Boolean(
  siteUrl &&
  process.env.NODE_ENV === 'production' &&
  (!process.env.VERCEL_ENV || process.env.VERCEL_ENV === 'production') &&
  process.env.SITE_INDEXABLE !== 'false',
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
  title,
  description,
  path,
  noIndex = false,
  article,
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
  const images = image
    ? [
        {
          url: image,
          alt: featured ? article?.featuredImageAlt?.trim() || article?.title || SITE_NAME : 'Portrait of Dr. Divya Singh',
          ...(featured ? {} : { width: 1199, height: 1600 }),
        },
      ]
    : undefined;
  const social = { title, description, url: canonical, siteName: SITE_NAME, locale: 'en_IN', images };
  const keywords = article?.focusKeywords?.length ? article.focusKeywords : DEFAULT_KEYWORDS;

  return {
    title: { absolute: title },
    description,
    keywords,
    ...(canonical ? { alternates: { canonical } } : {}),
    robots: { index: siteIndexable && !noIndex, follow: siteIndexable && !noIndex },
    openGraph: article
      ? {
          ...social,
          type: 'article',
          publishedTime: isoDate(article.publishedAt),
          modifiedTime: isoDate(article.updatedAt),
          section: article.tag,
        }
      : { ...social, type: 'website' },
    twitter: { card: 'summary_large_image', title, description, images },
    other: {
      'geo.region': 'IN-UP',
      'geo.placename': 'Varanasi',
      'geo.position': '25.3176;82.9739',
      ICBM: '25.3176, 82.9739',
    },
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
    '@type': ['Person', 'Physician'],
    '@id': publicUrl('/#dr-divya-singh'),
    name: SITE_NAME,
    url: publicUrl('/'),
    image: publicUrl('/assets/dr_divya.jpeg'),
    jobTitle: 'Obstetrician, Gynaecologist and Fertility Specialist',
    description: HOME_DESCRIPTION,
    telephone: CLINIC_PHONE,
    email: 'divyaksinghds@gmail.com',
    medicalSpecialty: ['Obstetrics', 'Gynecology', 'ReproductiveMedicine'],
    availableLanguage: ['English', 'Hindi'],
    areaServed: [
      { '@type': 'City', name: 'Varanasi' },
      { '@type': 'State', name: 'Uttar Pradesh' },
      { '@type': 'Country', name: 'India' },
    ],
    worksFor: {
      '@type': 'Hospital',
      name: 'Sudha Surgical Multispeciality Hospital',
      url: 'https://sudhasurgicalhospital.com',
      address: {
        '@type': 'PostalAddress',
        addressLocality: 'Varanasi',
        addressRegion: 'Uttar Pradesh',
        addressCountry: 'IN',
      },
    },
    sameAs: ['https://www.instagram.com/dr.divya.singh__/'],
  };
}

const HOME_FAQ_ITEMS = [
  {
    q: 'What does Dr. Divya Singh specialize in, and can I discuss pregnancy concerns online?',
    a: 'Dr. Divya Singh is an obstetrician and gynaecologist specializing in high-risk pregnancy, gynae endoscopy, PCOS care, and fertility treatments. Online consultations are ideal for routine pregnancy follow-ups, discussing symptoms, and reviewing scan reports.',
  },
  {
    q: 'How does the video consultation work?',
    a: 'Once you book a slot, you receive a secure video link via WhatsApp and email. Click the link at your scheduled time to connect directly from your phone or computer with no special app required.',
  },
  {
    q: 'Can I share my reports and consult in Hindi?',
    a: 'Yes, you can share past medical reports, prescriptions, or ultrasound scans on WhatsApp before your consultation, and Dr. Divya Singh consults fluently in both Hindi and English.',
  },
  {
    q: 'When will I get my e-prescription, and can I use it at a pharmacy?',
    a: 'Your valid digital e-prescription and advice summary are sent to your WhatsApp and email within 15–30 minutes after the consultation and are accepted at pharmacies and diagnostic centers across India.',
  },
  {
    q: 'What is your refund and reschedule policy?',
    a: 'Appointments can be rescheduled free of charge up to 2 hours before the scheduled time, and cancellations made at least 12 hours in advance are eligible for a full refund.',
  },
  {
    q: 'Is my personal health information kept private and secure?',
    a: 'Yes. All online video consultations are private and encrypted, and patient medical records and history are kept strictly confidential.',
  },
];

export function websiteSchema() {
  if (!siteUrl) return undefined;
  return {
    '@context': 'https://schema.org',
    '@graph': [
      sitePerson(),
      {
        '@type': 'MedicalClinic',
        '@id': publicUrl('/#clinic'),
        name: `${SITE_NAME} — Obstetrics, Gynaecology & Fertility Clinic`,
        url: publicUrl('/'),
        telephone: CLINIC_PHONE,
        email: 'divyaksinghds@gmail.com',
        medicalSpecialty: ['Obstetrics', 'Gynecology', 'ReproductiveMedicine'],
        availableLanguage: ['English', 'Hindi'],
        address: {
          '@type': 'PostalAddress',
          streetAddress: 'Sudha Surgical Multispeciality Hospital',
          addressLocality: 'Varanasi',
          addressRegion: 'Uttar Pradesh',
          addressCountry: 'IN',
        },
        geo: {
          '@type': 'GeoCoordinates',
          latitude: 25.3176,
          longitude: 82.9739,
        },
        areaServed: ['Varanasi', 'Uttar Pradesh', 'India'],
      },
      {
        '@type': 'WebSite',
        '@id': publicUrl('/#website'),
        url: publicUrl('/'),
        name: SITE_NAME,
        inLanguage: ['en-IN', 'hi-IN'],
        publisher: { '@id': publicUrl('/#dr-divya-singh') },
      },
      {
        '@type': 'FAQPage',
        '@id': publicUrl('/#faq'),
        mainEntity: HOME_FAQ_ITEMS.map(({ q, a }) => ({
          '@type': 'Question',
          name: q,
          acceptedAnswer: {
            '@type': 'Answer',
            text: a,
          },
        })),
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
        author: article.author?.trim() ? { '@type': 'Person', name: article.author.trim() } : sitePerson(),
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
