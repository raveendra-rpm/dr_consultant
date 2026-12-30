import { connectDB } from './mongodb';
import SiteSettings from './models/SiteSettings';
import { DEFAULT_HERO_IMAGE, normalizeVideoEmbedUrl } from './siteMediaUtils';

export { DEFAULT_HERO_IMAGE, normalizeVideoEmbedUrl };

export type PublicSiteSettings = {
  heroImage: string;
  doctorVideoUrl: string;
};

export async function getPublicSiteSettings(): Promise<PublicSiteSettings> {
  const envVideoFallback = process.env.DOCTOR_VIDEO_EMBED_URL?.trim() || '';
  try {
    await connectDB();
    const doc = await SiteSettings.findOne({ key: 'site' }).lean();
    const heroImage = doc?.heroImage?.trim() || DEFAULT_HERO_IMAGE;
    const rawVideo = doc?.doctorVideoUrl?.trim() || envVideoFallback;
    return {
      heroImage,
      doctorVideoUrl: rawVideo ? normalizeVideoEmbedUrl(rawVideo) : '',
    };
  } catch (err) {
    console.error('getPublicSiteSettings error:', err);
    return {
      heroImage: DEFAULT_HERO_IMAGE,
      doctorVideoUrl: envVideoFallback ? normalizeVideoEmbedUrl(envVideoFallback) : '',
    };
  }
}
