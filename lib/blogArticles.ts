import { cache } from 'react';
import { getClaimedBlogSlugs, getHealthTipBySlug, getPublishedBlogSitemapEntries, getPublishedHealthTips } from './getHealthTips';
import HealthTip, { type IHealthTip } from './models/HealthTip';
import { isDuplicateBlogSlug } from './blogRevalidation';

export const BLOG_PAGE_SIZE = 3;

export type BlogArticle = Pick<IHealthTip,
  'title' | 'slug' | 'excerpt' | 'content' | 'tag' | 'contentFormat' | 'seoTitle' |
  'seoDescription' | 'canonicalUrl' | 'focusKeywords' | 'featuredImageAlt' | 'author' | 'noIndex'
> & {
  coverImage?: string;
  createdAt?: string | Date;
  publishedAt?: string | Date;
  updatedAt?: string | Date;
  readMins?: number;
};

export type BlogCardArticle = Pick<BlogArticle,
  'title' | 'slug' | 'excerpt' | 'tag' | 'coverImage' | 'createdAt' | 'publishedAt' | 'readMins'
>;

const clinicGuides: BlogArticle[] = [
  {
    slug: 'first-trimester-pregnancy-care',
    title: 'Essential Diet Tips for a Healthy First Trimester',
    tag: 'Pregnancy',
    coverImage: '/images/reel1.jpg',
    readMins: 5,
    publishedAt: '2026-07-10T00:00:00.000Z',
    excerpt: 'Discover the superfoods and vital nutrients needed during the crucial first three months of pregnancy.',
    content: [
      'In a first-trimester consultation with Dr. Divya Singh, you can discuss your pregnancy history, questions about food and nutrition, and any reports you would like her to review.',
      'You can bring a list of your questions and share any previous scan reports or prescriptions. If you are booking online, the clinic accepts reports through WhatsApp before the appointment.',
    ].join('\n\n'),
  },
  {
    slug: 'pcos-care-consultation',
    title: 'Managing PCOS: Lifestyle Changes That Actually Work',
    tag: 'PCOS',
    coverImage: '/images/reel2.jpg',
    readMins: 4,
    publishedAt: '2026-06-24T00:00:00.000Z',
    excerpt: 'Learn how diet, stress management and exercise help control PCOS symptoms effectively.',
    content: [
      'A PCOS consultation is an opportunity to talk through your symptoms, cycle history, and the questions that matter most to you. You can also discuss the role of lifestyle and any fertility concerns with Dr. Divya Singh.',
      'If you have previous prescriptions, ultrasound scans, or other reports, you can share them before your online appointment so the doctor can review them.',
    ].join('\n\n'),
  },
  {
    slug: 'menopause-care-consultation',
    title: "5 Signs You Shouldn't Ignore During Menopause",
    tag: 'Wellness',
    coverImage: '/images/reel5.jpg',
    readMins: 4,
    publishedAt: '2026-06-15T00:00:00.000Z',
    excerpt: "Understanding what's normal during the transition and when to consult a specialist.",
    content: [
      'You can discuss changes you have noticed during the menopausal transition and how they affect your day-to-day life. The appointment is also a place to ask about questions you have about your care.',
      'If you already have a list of symptoms, questions, or previous reports, you can bring them to the appointment. Online consultations are available in Hindi and English.',
    ].join('\n\n'),
  },
];

export function isBuiltInGuideSlug(slug: string) {
  return clinicGuides.some((guide) => guide.slug === slug);
}

async function getAvailableGuides() {
  const claimed = await getClaimedBlogSlugs(clinicGuides.map(({ slug }) => slug));
  return clinicGuides.filter(({ slug }) => !claimed.has(slug));
}

// Materialize the existing guides for admin editing. Their original dates are unknown.
export async function makeExistingGuidesEditable() {
  const guides = await getAvailableGuides();
  for (const guide of guides.reverse()) {
    try {
      await HealthTip.updateOne(
        { slug: guide.slug },
        { $setOnInsert: { ...guide, published: true, knownSlugs: [guide.slug], contentFormat: 'markdown' } },
        { upsert: true, setDefaultsOnInsert: false },
      );
    } catch (error) {
      if (!isDuplicateBlogSlug(error)) throw error;
    }
  }
}

export const getBlogArticles = cache(async (limit?: number): Promise<BlogCardArticle[]> => {
  const published = await getPublishedHealthTips(limit);
  if (limit && published.length >= limit) return published;

  const guides = await getAvailableGuides().catch(() => []);
  return limit ? [...published, ...guides].slice(0, limit) : [...published, ...guides];
});

export async function getIndexableBlogArticles() {
  const [published, guides] = await Promise.all([getPublishedBlogSitemapEntries(), getAvailableGuides()]);
  return [...published, ...guides.filter((guide) => !guide.noIndex)];
}

export const getBlogArticle = cache(async (slug: string): Promise<BlogArticle | null> => {
  const record = await getHealthTipBySlug(slug);
  if (record) return record.published ? record : null;
  return clinicGuides.find((guide) => guide.slug === slug) ?? null;
});
