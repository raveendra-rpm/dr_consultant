import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import Booking from '@/lib/models/Booking';
import { parseBookingDate } from '@/lib/bookingDate';

export async function GET(req: NextRequest) {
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
