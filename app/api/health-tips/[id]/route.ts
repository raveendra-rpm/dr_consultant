import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { connectDB } from '@/lib/mongodb';
import HealthTip from '@/lib/models/HealthTip';
import { healthTipSchema, flattenZodError } from '@/lib/validation';
import { requireAdmin } from '@/lib/requireAdmin';

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const unauthorized = requireAdmin(req);
  if (unauthorized) return unauthorized;

  try {
    const { id } = await params;
    await connectDB();
    const healthTip = await HealthTip.findById(id);
    if (!healthTip) {
      return NextResponse.json({ error: 'Article not found' }, { status: 404 });
    }
    return NextResponse.json({ healthTip });
  } catch (err) {
    console.error('GET /api/health-tips/[id] error:', err);
    return NextResponse.json({ error: 'Failed to load article' }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const unauthorized = requireAdmin(req);
  if (unauthorized) return unauthorized;

  try {
    const { id } = await params;
    const body = await req.json();
    const data = healthTipSchema.parse(body);

    await connectDB();
    const duplicate = await HealthTip.findOne({ slug: data.slug, _id: { $ne: id } });
    if (duplicate) {
      return NextResponse.json({ error: 'An article with this slug already exists' }, { status: 400 });
    }

    const healthTip = await HealthTip.findByIdAndUpdate(id, { ...data, updatedAt: new Date() }, { new: true });
    if (!healthTip) {
      return NextResponse.json({ error: 'Article not found' }, { status: 404 });
    }
    return NextResponse.json({ healthTip });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json({ error: flattenZodError(err) }, { status: 400 });
    }
    console.error('PATCH /api/health-tips/[id] error:', err);
    return NextResponse.json({ error: 'Failed to update article' }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const unauthorized = requireAdmin(req);
  if (unauthorized) return unauthorized;

  try {
    const { id } = await params;
    await connectDB();
    const healthTip = await HealthTip.findByIdAndDelete(id);
    if (!healthTip) {
      return NextResponse.json({ error: 'Article not found' }, { status: 404 });
    }
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error('DELETE /api/health-tips/[id] error:', err);
    return NextResponse.json({ error: 'Failed to delete article' }, { status: 500 });
  }
}
