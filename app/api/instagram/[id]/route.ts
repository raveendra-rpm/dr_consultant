import { NextRequest, NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import mongoose from 'mongoose';
import { z } from 'zod';
import { connectDB } from '@/lib/mongodb';
import InstagramPost from '@/lib/models/InstagramPost';
import { instagramPostPatchSchema, flattenZodError } from '@/lib/validation';
import { requireAdmin } from '@/lib/requireAdmin';

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const unauthorized = requireAdmin(req);
  if (unauthorized) return unauthorized;

  try {
    const { id } = await params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ error: 'Invalid Instagram link ID' }, { status: 400 });
    }

    const body = await req.json();
    const data = instagramPostPatchSchema.parse(body);

    await connectDB();
    const post = await InstagramPost.findByIdAndUpdate(id, { $set: data }, { new: true }).lean();
    if (!post) {
      return NextResponse.json({ error: 'Instagram link not found' }, { status: 404 });
    }

    revalidatePath('/');
    return NextResponse.json({ post });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json({ error: flattenZodError(err) }, { status: 400 });
    }
    console.error('PATCH /api/instagram/[id] error:', err);
    return NextResponse.json({ error: 'Failed to update Instagram link' }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const unauthorized = requireAdmin(req);
  if (unauthorized) return unauthorized;

  try {
    const { id } = await params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ error: 'Invalid Instagram link ID' }, { status: 400 });
    }

    await connectDB();
    const deleted = await InstagramPost.findByIdAndDelete(id).lean();
    if (!deleted) {
      return NextResponse.json({ error: 'Instagram link not found' }, { status: 404 });
    }

    revalidatePath('/');
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error('DELETE /api/instagram/[id] error:', err);
    return NextResponse.json({ error: 'Failed to delete Instagram link' }, { status: 500 });
  }
}
