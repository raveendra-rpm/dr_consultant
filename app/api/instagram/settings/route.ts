import { NextRequest, NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import InstagramSettings from '@/lib/models/InstagramSettings';
import { ensureInstagramSeeded } from '@/lib/instagramPosts';
import { instagramSettingsSchema, flattenZodError } from '@/lib/validation';
import { requireAdmin } from '@/lib/requireAdmin';

export async function PATCH(req: NextRequest) {
  const unauthorized = requireAdmin(req);
  if (unauthorized) return unauthorized;

  try {
    const body = await req.json();
    const data = instagramSettingsSchema.parse(body);

    await ensureInstagramSeeded();
    const updated = await InstagramSettings.findOneAndUpdate(
      { key: 'instagram' },
      { $set: { handle: data.handle, profileUrl: data.profileUrl, seeded: true } },
      { upsert: true, new: true },
    ).lean();

    revalidatePath('/');
    return NextResponse.json({
      settings: {
        handle: updated.handle,
        profileUrl: updated.profileUrl,
      },
    });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json({ error: flattenZodError(err) }, { status: 400 });
    }
    console.error('PATCH /api/instagram/settings error:', err);
    return NextResponse.json({ error: 'Failed to update Instagram profile settings' }, { status: 500 });
  }
}
