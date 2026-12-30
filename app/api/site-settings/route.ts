import { NextRequest, NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { connectDB } from '@/lib/mongodb';
import SiteSettings from '@/lib/models/SiteSettings';
import { DEFAULT_HERO_IMAGE, normalizeVideoEmbedUrl } from '@/lib/siteSettings';
import { requireAdmin } from '@/lib/requireAdmin';
import { flattenZodError } from '@/lib/validation';

const siteSettingsSchema = z.object({
  heroImage: z
    .string()
    .trim()
    .max(2_000_000, 'Image data is too large')
    .refine(
      (value) =>
        value === '' ||
        /^\/(?![\/\\])[^\\\s]+$/.test(value) ||
        /^data:image\/(png|jpeg|jpg|webp|gif);base64,[A-Za-z0-9+/=]+$/i.test(value) ||
        z.url({ protocol: /^https$/ }).safeParse(value).success,
      'Use a local image path, an HTTPS image URL, or an uploaded image',
    ),
  doctorVideoUrl: z
    .string()
    .trim()
    .max(1000)
    .refine(
      (value) => value === '' || z.url({ protocol: /^https?$/ }).safeParse(value).success,
      'Enter a valid video URL starting with https:// or http://',
    ),
});

export async function GET(req: NextRequest) {
  const unauthorized = requireAdmin(req);
  if (unauthorized) return unauthorized;

  try {
    await connectDB();
    const doc = await SiteSettings.findOne({ key: 'site' }).lean();
    return NextResponse.json({
      settings: {
        heroImage: doc?.heroImage?.trim() || DEFAULT_HERO_IMAGE,
        doctorVideoUrl: doc?.doctorVideoUrl?.trim() || process.env.DOCTOR_VIDEO_EMBED_URL?.trim() || '',
      },
    });
  } catch (err) {
    console.error('GET /api/site-settings error:', err);
    return NextResponse.json({ error: 'Failed to load site media settings' }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  const unauthorized = requireAdmin(req);
  if (unauthorized) return unauthorized;

  try {
    const body = await req.json();
    const parsed = siteSettingsSchema.parse(body);

    const heroImage = parsed.heroImage || DEFAULT_HERO_IMAGE;
    const doctorVideoUrl = parsed.doctorVideoUrl ? normalizeVideoEmbedUrl(parsed.doctorVideoUrl) : '';

    await connectDB();
    const updated = await SiteSettings.findOneAndUpdate(
      { key: 'site' },
      { $set: { key: 'site', heroImage, doctorVideoUrl } },
      { upsert: true, new: true },
    ).lean();

    revalidatePath('/');

    return NextResponse.json({
      settings: {
        heroImage: updated?.heroImage || DEFAULT_HERO_IMAGE,
        doctorVideoUrl: updated?.doctorVideoUrl || '',
      },
    });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json({ error: flattenZodError(err) }, { status: 400 });
    }
    console.error('PATCH /api/site-settings error:', err);
    return NextResponse.json({ error: 'Failed to save site media settings' }, { status: 500 });
  }
}
