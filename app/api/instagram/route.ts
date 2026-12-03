import { NextRequest, NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import mongoose from 'mongoose';
import { z } from 'zod';
import { connectDB } from '@/lib/mongodb';
import InstagramPost from '@/lib/models/InstagramPost';
import { ensureInstagramSeeded, getPublicInstagramSection } from '@/lib/instagramPosts';
import { instagramPostSchema, instagramReorderSchema, flattenZodError } from '@/lib/validation';
import { requireAdmin } from '@/lib/requireAdmin';

export async function GET(req: NextRequest) {
  try {
    const wantsAll = req.nextUrl.searchParams.get('all') === '1';
    if (wantsAll) {
      const unauthorized = requireAdmin(req);
      if (unauthorized) return unauthorized;

      const settings = await ensureInstagramSeeded();
      const posts = await InstagramPost.find().sort({ order: 1, createdAt: -1 }).lean();
      return NextResponse.json({ posts, settings });
    }

    const section = await getPublicInstagramSection();
    return NextResponse.json(section);
  } catch (err) {
    console.error('GET /api/instagram error:', err);
    return NextResponse.json({ error: 'Failed to load Instagram links' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const unauthorized = requireAdmin(req);
  if (unauthorized) return unauthorized;

  try {
    const body = await req.json();
    const data = instagramPostSchema.parse(body);

    await ensureInstagramSeeded();

    let order = data.order;
    if (order === undefined) {
      const lastPost = await InstagramPost.findOne().sort({ order: -1 }).select('order').lean();
      order = lastPost && typeof lastPost.order === 'number' ? lastPost.order + 1 : 0;
    }

    const post = await InstagramPost.create({
      ...data,
      order,
    });

    revalidatePath('/');
    return NextResponse.json({ post }, { status: 201 });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json({ error: flattenZodError(err) }, { status: 400 });
    }
    console.error('POST /api/instagram error:', err);
    return NextResponse.json({ error: 'Failed to add Instagram link' }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  const unauthorized = requireAdmin(req);
  if (unauthorized) return unauthorized;

  try {
    const body = await req.json();
    const { orderedIds } = instagramReorderSchema.parse(body);

    const validIds = orderedIds.filter((id) => mongoose.Types.ObjectId.isValid(id));
    if (validIds.length !== orderedIds.length) {
      return NextResponse.json({ error: 'Invalid item ID in reorder list' }, { status: 400 });
    }

    await connectDB();
    await InstagramPost.bulkWrite(
      validIds.map((id, index) => ({
        updateOne: {
          filter: { _id: new mongoose.Types.ObjectId(id) },
          update: { $set: { order: index } },
        },
      })),
    );

    revalidatePath('/');
    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json({ error: flattenZodError(err) }, { status: 400 });
    }
    console.error('PATCH /api/instagram reorder error:', err);
    return NextResponse.json({ error: 'Failed to reorder Instagram links' }, { status: 500 });
  }
}
