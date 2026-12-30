import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import Booking from '@/lib/models/Booking';
import { getBookingClock, parseBookingDate } from '@/lib/bookingDate';

export async function GET(req: NextRequest) {
  const upcoming = req.nextUrl.searchParams.get('upcoming') === '1';

  if (upcoming) {
    try {
      await connectDB();
      const todayMs = getBookingClock().day.getTime();
      const bookings = await Booking.find({
        status: { $ne: 'cancelled' },
      })
        .select('date timeSlot -_id')
        .lean();

      const byDate: Record<string, string[]> = {};
      for (const b of bookings) {
        const parsed = parseBookingDate(b.date);
        if (!parsed || parsed.getTime() < todayMs) continue;
        if (!byDate[b.date]) {
          byDate[b.date] = [b.timeSlot];
        } else if (!byDate[b.date].includes(b.timeSlot)) {
          byDate[b.date].push(b.timeSlot);
        }
      }

      return NextResponse.json(
        { byDate },
        { headers: { 'Cache-Control': 'no-store' } },
      );
    } catch (err) {
      console.error('GET /api/bookings/availability?upcoming=1 error:', err);
      return NextResponse.json({ error: 'Failed to load available slots' }, { status: 500 });
    }
  }

  const date = req.nextUrl.searchParams.get('date')?.trim() ?? '';
  if (!date || !parseBookingDate(date)) {
    return NextResponse.json({ error: 'Valid booking date is required' }, { status: 400 });
  }

  try {
    await connectDB();
    const bookings = await Booking.find({
      date,
      status: { $ne: 'cancelled' },
    })
      .select('timeSlot -_id')
      .lean();

    const bookedSlots = Array.from(new Set(bookings.map((b) => b.timeSlot)));

    return NextResponse.json(
      { date, bookedSlots },
      { headers: { 'Cache-Control': 'no-store' } },
    );
  } catch (err) {
    console.error('GET /api/bookings/availability error:', err);
    return NextResponse.json({ error: 'Failed to load available slots' }, { status: 500 });
  }
}
