import { connectDB } from './mongodb';
import HealthTip, { IHealthTip } from './models/HealthTip';

export type HealthTipSummary = IHealthTip & { _id: string };

export async function getPublishedHealthTips(limit?: number): Promise<HealthTipSummary[]> {
  try {
    await connectDB();
    const query = HealthTip.find({ published: true }).sort({ createdAt: -1 });
    if (limit) query.limit(limit);
    const tips = await query.lean();
    return JSON.parse(JSON.stringify(tips));
  } catch (err) {
    console.error('getPublishedHealthTips error:', err);
    return [];
  }
}

export async function getPublishedHealthTipBySlug(slug: string): Promise<HealthTipSummary | null> {
  try {
    await connectDB();
    const tip = await HealthTip.findOne({ slug, published: true }).lean();
    return tip ? JSON.parse(JSON.stringify(tip)) : null;
  } catch (err) {
    console.error('getPublishedHealthTipBySlug error:', err);
    return null;
  }
}
