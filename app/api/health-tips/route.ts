import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { connectDB } from '@/lib/mongodb';
import HealthTip from '@/lib/models/HealthTip';
import { healthTipSchema, flattenZodError } from '@/lib/validation';
import { requireAdmin } from '@/lib/requireAdmin';
import { COOKIE_NAME, verifyAdminToken } from '@/lib/auth';

export async function GET(req: NextRequest) {
  try {
    await connectDB();

    const wantsAll = req.nextUrl.searchParams.get('all') === '1';
    let isAdmin = false;
    if (wantsAll) {
      const token = req.cookies.get(COOKIE_NAME)?.value;
      isAdmin = !!(token && verifyAdminToken(token));
      if (!isAdmin) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
      }
    }

    const filter = isAdmin ? {} : { published: true };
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

    await connectDB();
    const existing = await HealthTip.findOne({ slug: data.slug });
    if (existing) {
      return NextResponse.json({ error: 'An article with this slug already exists' }, { status: 400 });
    }

    const healthTip = await HealthTip.create(data);
    return NextResponse.json({ healthTip }, { status: 201 });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json({ error: flattenZodError(err) }, { status: 400 });
    }
    console.error('POST /api/health-tips error:', err);
    return NextResponse.json({ error: 'Failed to create article' }, { status: 500 });
  }
}
