import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { connectDB } from '@/lib/mongodb';
import HealthTip from '@/lib/models/HealthTip';
import { healthTipSchema, flattenZodError } from '@/lib/validation';
import { requireAdmin } from '@/lib/requireAdmin';
import { prepareBlogContent, sanitizeExcerptHtml, stripHtmlToText } from '@/lib/blogContent';
import { isBuiltInGuideSlug } from '@/lib/blogArticles';
import { isDuplicateBlogSlug, revalidateBlog } from '@/lib/blogRevalidation';

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const unauthorized = requireAdmin(req);
  if (unauthorized) return unauthorized;

  try {
    const { id } = await params;
    await connectDB();
    const healthTip = await HealthTip.findById(id);
    if (!healthTip || healthTip.deleted) {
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

    if (
      body &&
      typeof body === 'object' &&
      !Array.isArray(body) &&
      Object.keys(body).length === 1 &&
      typeof body.published === 'boolean'
    ) {
      await connectDB();
      const updated = await HealthTip.findOneAndUpdate(
        { _id: id, deleted: { $ne: true } },
        { $set: { published: body.published } },
        { new: true },
      ).lean();
      if (!updated) return NextResponse.json({ error: 'Article not found' }, { status: 404 });
      revalidateBlog(updated.slug, updated.knownSlugs ?? []);
      return NextResponse.json({ healthTip: updated });
    }

    const data = healthTipSchema.parse(body);

    await connectDB();
    const current = await HealthTip.findById(id).lean();
    if (!current || current.deleted) return NextResponse.json({ error: 'Article not found' }, { status: 404 });

    const sanitizedExcerpt = sanitizeExcerptHtml(data.excerpt);
    if (stripHtmlToText(sanitizedExcerpt).length < 3) {
      return NextResponse.json({ error: 'Snippet / Excerpt is required.' }, { status: 400 });
    }
    const content = prepareBlogContent(data.content, data.contentFormat ?? current.contentFormat);
    if (!content) return NextResponse.json({ error: 'Enter at least 20 characters of article text.' }, { status: 400 });
    const parsedPublishedAt = data.publishedAt ? new Date(data.publishedAt) : undefined;
    const { publishedAt: _rawPublishedAt, ...restData } = data;
    const changes = {
      ...restData,
      excerpt: sanitizedExcerpt,
      ...content,
      ...(parsedPublishedAt ? { publishedAt: parsedPublishedAt } : {}),
    };
    const hasChanges = Object.entries(changes).some(([key, value]) => {
      if (value === undefined) return false;
      const prev = current[key as keyof typeof current];
      if (Array.isArray(value) || Array.isArray(prev)) {
        return JSON.stringify(prev ?? []) !== JSON.stringify(value ?? []);
      }
      if (value instanceof Date || prev instanceof Date) {
        return new Date(prev as Date).getTime() !== new Date(value as Date).getTime();
      }
      return prev !== value;
    });
    if (!hasChanges) return NextResponse.json({ healthTip: current });

    if (data.slug !== current.slug && isBuiltInGuideSlug(data.slug)) {
      return NextResponse.json({ error: 'That URL is reserved for an existing clinic guide.' }, { status: 409 });
    }

    const duplicate = await HealthTip.exists({
      _id: { $ne: id },
      $or: [{ slug: data.slug }, { knownSlugs: data.slug }],
    });
    if (duplicate) {
      return NextResponse.json({ error: 'An article with this slug already exists' }, { status: 409 });
    }

    const knownSlugs = new Set(current.knownSlugs);
    knownSlugs.add(data.slug);
    knownSlugs.add(current.slug);

    const updatedAt = new Date();
    const healthTip = await HealthTip.findOneAndUpdate(
      { _id: id, deleted: { $ne: true }, updatedAt: current.updatedAt ?? { $exists: false } },
      { ...changes, updatedAt, knownSlugs: Array.from(knownSlugs),
        ...(!parsedPublishedAt && data.published && !current.published && !current.publishedAt ? { publishedAt: updatedAt } : {}) },
      { new: true },
    );
    if (!healthTip) {
      return NextResponse.json({ error: 'This article changed while you were editing. Reload and try again.' }, { status: 409 });
    }
    if (current.published || data.published) revalidateBlog();
    return NextResponse.json({ healthTip });
  } catch (err) {
    if (isDuplicateBlogSlug(err)) {
      return NextResponse.json({ error: 'An article with this slug already exists' }, { status: 409 });
    }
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
    const healthTip = await HealthTip.findOne({ _id: id, deleted: { $ne: true } }).lean();
    if (!healthTip) {
      return NextResponse.json({ error: 'Article not found' }, { status: 404 });
    }
    const ownsGuideUrl = [healthTip.slug, ...(healthTip.knownSlugs ?? [])].some(isBuiltInGuideSlug);
    const filter = { _id: id, deleted: { $ne: true }, updatedAt: healthTip.updatedAt ?? { $exists: false } };
    const result = ownsGuideUrl
      ? await HealthTip.updateOne(filter, {
          // Retain the URL reservation so the original guide cannot reappear.
          $set: { published: false, deleted: true },
          $unset: { title: 1, excerpt: 1, content: 1, coverImage: 1, author: 1, seoTitle: 1, seoDescription: 1, featuredImageAlt: 1 },
        })
      : await HealthTip.deleteOne(filter);
    const removed = 'deletedCount' in result ? result.deletedCount : result.modifiedCount;
    if (!removed) return NextResponse.json({ error: 'This article changed. Reload and try again.' }, { status: 409 });
    if (healthTip.published) revalidateBlog();
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error('DELETE /api/health-tips/[id] error:', err);
    return NextResponse.json({ error: 'Failed to delete article' }, { status: 500 });
  }
}
