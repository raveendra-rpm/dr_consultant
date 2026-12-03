import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { connectDB } from '@/lib/mongodb';
import HealthTip from '@/lib/models/HealthTip';
import { healthTipSchema, flattenZodError } from '@/lib/validation';
import { requireAdmin } from '@/lib/requireAdmin';
import { prepareBlogContent, sanitizeExcerptHtml, stripHtmlToText } from '@/lib/blogContent';
import { isBuiltInGuideSlug, makeExistingGuidesEditable } from '@/lib/blogArticles';
import { isDuplicateBlogSlug, revalidateBlog } from '@/lib/blogRevalidation';

export async function GET(req: NextRequest) {
  try {
    const wantsAll = req.nextUrl.searchParams.get('all') === '1';
    if (wantsAll) {
      const unauthorized = requireAdmin(req);
      if (unauthorized) return unauthorized;
    }

    await connectDB();
    if (wantsAll) await makeExistingGuidesEditable();
    const filter = wantsAll ? { deleted: { $ne: true } } : { published: true };
    const healthTips = await HealthTip.find(filter).sort({ createdAt: -1 }).lean();
    return NextResponse.json({ healthTips });
  } catch (err) {
    console.error('GET /api/health-tips error:', err);
    return NextResponse.json({ error: 'Failed to load articles' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const unauthorized = requireAdmin(req);
  if (unauthorized) return unauthorized;

  try {
    const body = await req.json();
    const data = healthTipSchema.parse(body);
    const sanitizedExcerpt = sanitizeExcerptHtml(data.excerpt);
    if (stripHtmlToText(sanitizedExcerpt).length < 3) {
      return NextResponse.json({ error: 'Snippet / Excerpt is required.' }, { status: 400 });
    }
    const content = prepareBlogContent(data.content, data.contentFormat);
    if (!content) return NextResponse.json({ error: 'Enter at least 20 characters of article text.' }, { status: 400 });
    if (isBuiltInGuideSlug(data.slug)) {
      return NextResponse.json({ error: 'That URL is reserved for an existing clinic guide.' }, { status: 409 });
    }

    await connectDB();
    const existing = await HealthTip.exists({ $or: [{ slug: data.slug }, { knownSlugs: data.slug }] });
    if (existing) {
      return NextResponse.json({ error: 'An article with this slug already exists' }, { status: 409 });
    }

    const parsedPublishedAt = data.publishedAt ? new Date(data.publishedAt) : undefined;
    const { publishedAt: _rawPublishedAt, ...restData } = data;
    const healthTip = await HealthTip.create({
      ...restData,
      excerpt: sanitizedExcerpt,
      ...content,
      knownSlugs: [data.slug],
      ...(parsedPublishedAt
        ? { publishedAt: parsedPublishedAt }
        : data.published
          ? { publishedAt: new Date() }
          : {}),
    });
    if (data.published) revalidateBlog();
    return NextResponse.json({ healthTip }, { status: 201 });
  } catch (err) {
    if (isDuplicateBlogSlug(err)) {
      return NextResponse.json({ error: 'An article with this slug already exists' }, { status: 409 });
    }
    if (err instanceof z.ZodError) {
      return NextResponse.json({ error: flattenZodError(err) }, { status: 400 });
    }
    console.error('POST /api/health-tips error:', err);
    return NextResponse.json({ error: 'Failed to create article' }, { status: 500 });
  }
}
