import { connectDB } from './mongodb';
import HealthTip, { IHealthTip } from './models/HealthTip';
import type { BlogCardArticle } from './blogArticles';

export type HealthTipSummary = IHealthTip & { _id: string };

export async function getPublishedHealthTips(limit?: number): Promise<BlogCardArticle[]> {
  try {
    await connectDB();
    const query = HealthTip.find({ published: true })
      .select('title slug excerpt tag coverImage createdAt publishedAt readMins -_id')
      .sort({ publishedAt: -1, createdAt: -1, _id: -1 });
    if (limit) query.limit(limit);
    const tips = await query.lean();
    return JSON.parse(JSON.stringify(tips));
  } catch (err) {
    console.error('getPublishedHealthTips error:', err);
    return [];
  }
}

export async function getHealthTipBySlug(slug: string): Promise<HealthTipSummary | null> {
  await connectDB();
  const tip = await HealthTip.findOne({ $or: [{ slug }, { knownSlugs: slug }] }).lean();
  return tip ? JSON.parse(JSON.stringify(tip)) : null;
}

export async function getClaimedBlogSlugs(slugs: string[]) {
  await connectDB();
  const matches = await HealthTip.find({ $or: [{ slug: { $in: slugs } }, { knownSlugs: { $in: slugs } }] })
    .select('slug knownSlugs')
    .lean();
  return new Set(matches.flatMap(({ slug, knownSlugs }) => [slug, ...(knownSlugs ?? [])]));
}

export async function getPublishedBlogSitemapEntries() {
  await connectDB();
  return HealthTip.find({ published: true, noIndex: { $ne: true } })
    .select('slug updatedAt publishedAt -_id')
    .lean();
}
