import { z } from 'zod';
import { getSlotMinutes, hasBookingSlotPassed, parseBookingDate } from './bookingDate';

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
  reason: z
    .string()
    .trim()
    .min(3, 'Please describe your concern')
    .refine(
      (value) => value.split(/\s+/).filter(Boolean).length >= 2,
      'Please enter at least 2 words for your consultation reason',
    ),
}).superRefine(({ date, timeSlot }, ctx) => {
  if (!date || !timeSlot) return;
  const day = parseBookingDate(date);
  const minutes = getSlotMinutes(timeSlot);
  if (!day) {
    ctx.addIssue({ code: 'custom', path: ['date'], message: 'Please select a valid booking date.' });
  } else if (minutes === null) {
    ctx.addIssue({ code: 'custom', path: ['timeSlot'], message: 'Please select a valid time slot.' });
  } else if (hasBookingSlotPassed(day, minutes)) {
    ctx.addIssue({ code: 'custom', path: ['date'], message: 'Please select a date and time that have not passed.' });
  }
});

export const bookingUpdateSchema = z.object({
  status: z.enum(['pending', 'confirmed', 'cancelled', 'completed']).optional(),
  date: z.string().trim().min(1).optional(),
  timeSlot: z.string().trim().min(1).optional(),
  meetingLink: z
    .string()
    .trim()
    .max(500)
    .optional()
    .refine(
      (value) => !value || /^https?:\/\//i.test(value),
      'Enter a valid meeting URL starting with https:// or http://',
    ),
  cancellationReason: z.string().trim().max(1000).optional(),
  cancellationScreenshot: z
    .string()
    .trim()
    .max(2_000_000, 'Screenshot is too large')
    .optional()
    .refine(
      (value) =>
        !value ||
        /^\/(?![\/\\])[^\\\s]+$/.test(value) ||
        /^data:image\/(png|jpeg|jpg|webp|gif);base64,[A-Za-z0-9+/=]+$/i.test(value) ||
        /^https?:\/\//i.test(value),
      'Invalid screenshot image format',
    ),
}).refine(
  (data) =>
    data.status !== undefined ||
    data.meetingLink !== undefined ||
    data.date !== undefined ||
    data.timeSlot !== undefined ||
    data.cancellationReason !== undefined ||
    data.cancellationScreenshot !== undefined,
  'Provide a valid field to update',
);

export const healthTipSchema = z.object({
  title: z.string().trim().min(3, 'Title is required'),
  slug: z
    .string()
    .trim()
    .min(3, 'Slug is required')
    .regex(/^[a-z0-9-]+$/, 'Slug must be lowercase letters, numbers and hyphens only'),
  excerpt: z.string().trim().min(3, 'Snippet / Excerpt is required'),
  content: z.string().trim().min(20, 'Content is required').max(150_000, 'Article content is too long'),
  contentFormat: z.enum(['markdown', 'html']).optional(),
  tag: z.string().trim().min(2, 'Category is required'),
  coverImage: z.string().trim().refine(
    (value) => value === '' || /^\/(?![\/\\])[^\\\s]+$/.test(value) || z.url({ protocol: /^https$/ }).safeParse(value).success,
    'Use a local image path or an HTTPS image URL',
  ),
  readMins: z.number().int().positive(),
  published: z.boolean(),
  publishedAt: z
    .string()
    .trim()
    .optional()
    .refine((value) => !value || !Number.isNaN(Date.parse(value)), 'Enter a valid publish date'),
  seoTitle: z.string().trim().max(120).optional(),
  seoDescription: z.string().trim().max(320).optional(),
  canonicalUrl: z
    .string()
    .trim()
    .max(500)
    .optional()
    .refine(
      (value) => !value || z.url({ protocol: /^https?$/ }).safeParse(value).success,
      'Enter a valid Canonical URL (https://...)',
    ),
  focusKeywords: z.array(z.string().trim().min(1).max(80)).max(20).optional(),
  featuredImageAlt: z.string().trim().max(240).optional(),
  author: z.string().trim().max(100).optional(),
  noIndex: z.boolean().optional(),
});

export const loginSchema = z.object({
  email: z.string().trim().email('Enter a valid email'),
  password: z.string().min(1, 'Password is required'),
});

function normalizeInstagramUrl(value: string): string {
  const trimmed = value.trim();
  if (!trimmed) return trimmed;
  if (/^http:\/\//i.test(trimmed)) return trimmed.replace(/^http:\/\//i, 'https://');
  if (/^https:\/\//i.test(trimmed)) return trimmed;
  if (/^(www\.)?(instagram\.com|instagr\.am)(\/|$)/i.test(trimmed)) {
    return `https://${trimmed}`;
  }
  return trimmed;
}

function isValidInstagramUrl(value: string): boolean {
  try {
    const parsed = new URL(value);
    if (parsed.protocol !== 'https:') return false;
    const host = parsed.hostname.toLowerCase();
    return host === 'instagram.com' || host.endsWith('.instagram.com') || host === 'instagr.am';
  } catch {
    return false;
  }
}

export const instagramPostSchema = z.object({
  url: z
    .string()
    .trim()
    .transform(normalizeInstagramUrl)
    .refine(isValidInstagramUrl, 'Enter a valid Instagram link (https://www.instagram.com/...)'),
  title: z.string().trim().min(2, 'Title is required').max(160, 'Title is too long'),
  thumbnail: z
    .string()
    .trim()
    .default('')
    .refine(
      (value) => value === '' || /^\/(?![\/\\])[^\\\s]+$/.test(value) || z.url({ protocol: /^https$/ }).safeParse(value).success,
      'Use a local image path or an HTTPS image URL',
    ),
  published: z.boolean().default(true),
  order: z.number().int().min(0).optional(),
});

export const instagramPostPatchSchema = z.object({
  url: z
    .string()
    .trim()
    .transform(normalizeInstagramUrl)
    .refine(isValidInstagramUrl, 'Enter a valid Instagram link (https://www.instagram.com/...)')
    .optional(),
  title: z.string().trim().min(2, 'Title is required').max(160, 'Title is too long').optional(),
  thumbnail: z
    .string()
    .trim()
    .refine(
      (value) => value === '' || /^\/(?![\/\\])[^\\\s]+$/.test(value) || z.url({ protocol: /^https$/ }).safeParse(value).success,
      'Use a local image path or an HTTPS image URL',
    )
    .optional(),
  published: z.boolean().optional(),
  order: z.number().int().min(0).optional(),
});

export const instagramSettingsSchema = z.object({
  handle: z
    .string()
    .trim()
    .min(2, 'Instagram handle is required')
    .max(60, 'Handle is too long')
    .transform((v) => (v.startsWith('@') ? v : `@${v}`)),
  profileUrl: z
    .string()
    .trim()
    .transform(normalizeInstagramUrl)
    .refine(isValidInstagramUrl, 'Enter a valid Instagram profile link'),
});

export const instagramReorderSchema = z.object({
  orderedIds: z.array(z.string().min(1)).min(1),
});

export function flattenZodError(error: z.ZodError): string {
  return error.issues.map((issue) => issue.message).join(', ');
}
