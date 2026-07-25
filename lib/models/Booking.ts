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
  paymentMethod: 'upi' | 'card' | 'netbanking';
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
  paymentMethod: { type: String, enum: ['upi', 'card', 'netbanking'], required: true },
  status: { type: String, enum: ['pending', 'confirmed', 'cancelled', 'completed'], default: 'pending' },
  createdAt: { type: Date, default: Date.now },
});

export default (models.Booking as mongoose.Model<IBooking>) || model<IBooking>('Booking', BookingSchema);
