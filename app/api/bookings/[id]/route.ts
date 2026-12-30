import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { connectDB } from '@/lib/mongodb';
import Booking from '@/lib/models/Booking';
import { bookingUpdateSchema, flattenZodError } from '@/lib/validation';
import { requireAdmin } from '@/lib/requireAdmin';

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const unauthorized = requireAdmin(req);
  if (unauthorized) return unauthorized;

  try {
    const { id } = await params;
    const body = await req.json();
    const { status, date, timeSlot, meetingLink, cancellationReason, cancellationScreenshot } =
      bookingUpdateSchema.parse(body);

    const update: Record<string, unknown> = {};
    if (status !== undefined) update.status = status;
    if (date !== undefined) update.date = date;
    if (timeSlot !== undefined) update.timeSlot = timeSlot;
    if (meetingLink !== undefined) update.meetingLink = meetingLink;
    if (cancellationReason !== undefined) update.cancellationReason = cancellationReason;
    if (cancellationScreenshot !== undefined) update.cancellationScreenshot = cancellationScreenshot;

    await connectDB();

    if (status !== undefined) {
      const existing = await Booking.findById(id).select('status rescheduledTo cancellationReason').lean();
      if (!existing) {
        return NextResponse.json({ error: 'Booking not found' }, { status: 404 });
      }
      const isRescheduledOld =
        existing.status === 'cancelled' &&
        (Boolean(existing.rescheduledTo) ||
          Boolean(existing.cancellationReason?.startsWith('Rescheduled to new Booking ID:')));
      if (isRescheduledOld && status !== existing.status) {
        return NextResponse.json(
          { error: 'This booking was rescheduled and its status is locked. Update the new booking instead.' },
          { status: 400 },
        );
      }
    }

    if (date !== undefined && timeSlot !== undefined) {
      const conflict = await Booking.exists({
        _id: { $ne: id },
        date,
        timeSlot,
        status: { $ne: 'cancelled' },
      });
      if (conflict) {
        return NextResponse.json(
          { error: 'Another active booking already exists for this date and time slot.' },
          { status: 409 },
        );
      }
    }

    const booking = await Booking.findByIdAndUpdate(id, update, { new: true });
    if (!booking) {
      return NextResponse.json({ error: 'Booking not found' }, { status: 404 });
    }
    return NextResponse.json({ booking });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json({ error: flattenZodError(err) }, { status: 400 });
    }
    console.error('PATCH /api/bookings/[id] error:', err);
    return NextResponse.json({ error: 'Failed to update booking' }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const unauthorized = requireAdmin(req);
  if (unauthorized) return unauthorized;

  try {
    const { id } = await params;
    await connectDB();
    const booking = await Booking.findByIdAndDelete(id);
    if (!booking) {
      return NextResponse.json({ error: 'Booking not found' }, { status: 404 });
    }
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error('DELETE /api/bookings/[id] error:', err);
    return NextResponse.json({ error: 'Failed to delete booking' }, { status: 500 });
  }
}
