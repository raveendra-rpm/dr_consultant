import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { connectDB } from '@/lib/mongodb';
import Booking from '@/lib/models/Booking';
import { bookingCreateSchema, flattenZodError } from '@/lib/validation';
import { requireAdmin } from '@/lib/requireAdmin';
import { sendBookingEmail } from '@/lib/mailer';

export async function GET(req: NextRequest) {
  const unauthorized = requireAdmin(req);
  if (unauthorized) return unauthorized;

  try {
    await connectDB();
    const status = req.nextUrl.searchParams.get('status');
    const filter = status ? { status } : {};
    const bookings = await Booking.find(filter).sort({ createdAt: -1 }).lean();
    return NextResponse.json({ bookings });
  } catch (err) {
    console.error('GET /api/bookings error:', err);
    return NextResponse.json({ error: 'Failed to load bookings' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const data = bookingCreateSchema.parse(body);

    await connectDB();

    const existingBooking = await Booking.exists({
      date: data.date,
      timeSlot: data.timeSlot,
      status: { $ne: 'cancelled' },
    });
    if (existingBooking) {
      return NextResponse.json(
        { error: 'This time slot is already booked. Please choose another slot.' },
        { status: 409 },
      );
    }

    const booking = await Booking.create({ ...data, status: 'pending' });

    // Send email notification asynchronously
    sendBookingEmail(booking).catch(console.error);

    return NextResponse.json({ booking }, { status: 201 });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json({ error: flattenZodError(err) }, { status: 400 });
    }
    console.error('POST /api/bookings error:', err);
    return NextResponse.json({ error: 'Failed to create booking. Please try again.' }, { status: 500 });
  }
}
