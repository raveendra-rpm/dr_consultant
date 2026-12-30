import mongoose, { Schema, models, model } from 'mongoose';

export type BookingStatus = 'pending' | 'confirmed' | 'cancelled' | 'completed';

export interface IBooking {
  consultationType: 'quick' | 'detailed';
  price: number;
  durationMins: number;
  date: string;
  timeSlot: string;
  patientName: string;
  age: number;
  phone: string;
  email?: string;
  patientType: 'new' | 'existing';
  reason: string;
  meetingLink?: string;
  cancellationReason?: string;
  cancellationScreenshot?: string;
  rescheduledFrom?: string;
  rescheduledTo?: string;
  status: BookingStatus;
  createdAt: Date;
}

const BookingSchema = new Schema<IBooking>({
  consultationType: { type: String, enum: ['quick', 'detailed'], required: true },
  price: { type: Number, required: true },
  durationMins: { type: Number, required: true },
  date: { type: String, required: true },
  timeSlot: { type: String, required: true },
  patientName: { type: String, required: true },
  age: { type: Number, required: true },
  phone: { type: String, required: true },
  email: { type: String },
  patientType: { type: String, enum: ['new', 'existing'], required: true },
  reason: { type: String, required: true },
  meetingLink: { type: String },
  cancellationReason: { type: String },
  cancellationScreenshot: { type: String },
  rescheduledFrom: { type: String },
  rescheduledTo: { type: String },
  status: { type: String, enum: ['pending', 'confirmed', 'cancelled', 'completed'], default: 'pending' },
  createdAt: { type: Date, default: Date.now },
});

BookingSchema.index({ date: 1, status: 1 });

delete mongoose.models.Booking;
export default model<IBooking>('Booking', BookingSchema);
