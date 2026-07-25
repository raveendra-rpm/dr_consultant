import { z } from 'zod';

export const bookingCreateSchema = z.object({
  consultationType: z.enum(['quick', 'detailed']),
  price: z.number().positive(),
  durationMins: z.number().positive(),
  date: z.string().min(1, 'Date is required'),
  timeSlot: z.string().min(1, 'Time slot is required'),
  patientName: z.string().trim().min(2, 'Full name is required'),
  age: z.number().int().positive('Age is required'),
  phone: z.string().trim().regex(/^\d{10}$/, 'Enter a valid 10-digit phone number'),
  email: z.string().trim().email().optional().or(z.literal('')),
  patientType: z.enum(['new', 'existing']),
  reason: z.string().trim().min(3, 'Please describe your concern'),
  paymentMethod: z.enum(['upi', 'card', 'netbanking']),
});

export const bookingUpdateSchema = z.object({
  status: z.enum(['pending', 'confirmed', 'cancelled', 'completed']),
});

export const healthTipSchema = z.object({
  title: z.string().trim().min(3, 'Title is required'),
  slug: z
    .string()
    .trim()
    .min(3, 'Slug is required')
    .regex(/^[a-z0-9-]+$/, 'Slug must be lowercase letters, numbers and hyphens only'),
  excerpt: z.string().trim().min(10, 'Excerpt is required'),
  content: z.string().trim().min(20, 'Content is required'),
  tag: z.string().trim().min(2, 'Tag is required'),
  coverImage: z.string().trim().min(1, 'Cover image is required'),
  readMins: z.number().int().positive(),
  published: z.boolean(),
});

export const loginSchema = z.object({
  email: z.string().trim().email('Enter a valid email'),
  password: z.string().min(1, 'Password is required'),
});

export function flattenZodError(error: z.ZodError): string {
  return error.issues.map((issue) => issue.message).join(', ');
}
