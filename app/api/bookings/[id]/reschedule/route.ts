import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { connectDB } from '@/lib/mongodb';
import Booking from '@/lib/models/Booking';
import { requireAdmin } from '@/lib/requireAdmin';
import { flattenZodError } from '@/lib/validation';
import { parseBookingDate, getSlotMinutes } from '@/lib/bookingDate';

const rescheduleSchema = z.object({
  date: z.string().trim().min(1, 'New date is required'),
  timeSlot: z.string().trim().min(1, 'New time slot is required'),
  meetingLink: z
    .string()
    .trim()
    .max(500)
    .optional()
    .refine(
      (value) => !value || /^https?:\/\//i.test(value),
      'New meeting link must start with https:// or http://',
    ),
});

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const unauthorized = requireAdmin(req);
  if (unauthorized) return unauthorized;

  try {
    const { id } = await params;
    const body = await req.json();
    const { date, timeSlot, meetingLink } = rescheduleSchema.parse(body);

    if (!parseBookingDate(date) || getSlotMinutes(timeSlot) === null) {
      return NextResponse.json({ error: 'Please select a valid date and time slot.' }, { status: 400 });
    }

    await connectDB();

    const oldBooking = await Booking.findById(id);
    if (!oldBooking) {
      return NextResponse.json({ error: 'Booking not found' }, { status: 404 });
    }

    // Check if the target date & timeSlot is already booked by any active booking
    const conflict = await Booking.exists({
      date,
      timeSlot,
      status: { $ne: 'cancelled' },
    });
    if (conflict) {
      return NextResponse.json(
        { error: 'This time slot is already booked. Please choose another available slot.' },
        { status: 409 },
      );
    }

    // Create a brand-new booking record with a new Booking ID
    const newBooking = await Booking.create({
      consultationType: oldBooking.consultationType,
      price: oldBooking.price,
      durationMins: oldBooking.durationMins,
      date,
      timeSlot,
      patientName: oldBooking.patientName,
      age: oldBooking.age,
      phone: oldBooking.phone,
      email: oldBooking.email,
      patientType: oldBooking.patientType,
      reason: oldBooking.reason,
      meetingLink: meetingLink?.trim() || '',
      rescheduledFrom: oldBooking._id.toString(),
      status: oldBooking.status === 'cancelled' ? 'confirmed' : oldBooking.status,
    });

    // Mark the previous booking as cancelled with audit note referencing the new Booking ID
    const updatedOldBooking = await Booking.findByIdAndUpdate(
      id,
      {
        $set: {
          status: 'cancelled',
          rescheduledTo: newBooking._id.toString(),
          cancellationReason: `Rescheduled to new Booking ID: ${newBooking._id} (${date} at ${timeSlot})`,
        },
      },
      { new: true },
    );

    return NextResponse.json({ oldBooking: updatedOldBooking, newBooking }, { status: 201 });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json({ error: flattenZodError(err) }, { status: 400 });
    }
    console.error('POST /api/bookings/[id]/reschedule error:', err);
    return NextResponse.json({ error: 'Failed to reschedule booking' }, { status: 500 });
  }
}
