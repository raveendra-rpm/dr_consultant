'use client';

import { useEffect, useState, useCallback, useRef } from 'react';
import { formatBookingDate, getBookingClock, getSlotMinutes, hasBookingSlotPassed, parseBookingDate } from '@/lib/bookingDate';

type Booking = {
  _id: string;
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
  paymentMethod?: string;
  status: 'pending' | 'confirmed' | 'cancelled' | 'completed';
  createdAt: string;
};

type ModalState = {
  bookingId: string;
  mode: 'details' | 'whatsapp';
} | null;

type WhatsAppPreset = 'reminder' | 'unavailable' | 'reschedule' | 'noshow' | 'custom';

const PAGE_SIZE = 15;
const SLOT_TIMES = ['10:00 AM', '10:30 AM', '11:00 AM', '11:30 AM', '12:00 PM', '4:00 PM', '4:30 PM', '5:00 PM', '5:30 PM'];
const STATUS_OPTIONS: Booking['status'][] = ['pending', 'confirmed', 'cancelled', 'completed'];

const STATUS_CONFIG: Record<Booking['status'], { label: string; bg: string; text: string; dot: string }> = {
  pending: { label: 'Pending', bg: 'bg-amber-50', text: 'text-amber-700', dot: 'bg-amber-400' },
  confirmed: { label: 'Confirmed', bg: 'bg-emerald-50', text: 'text-emerald-700', dot: 'bg-emerald-400' },
  cancelled: { label: 'Cancelled', bg: 'bg-red-50', text: 'text-red-700', dot: 'bg-red-400' },
  completed: { label: 'Completed', bg: 'bg-slate-100', text: 'text-slate-600', dot: 'bg-slate-400' },
};

const CONSULT_CONFIG: Record<string, { label: string; fullLabel: string; bg: string; text: string }> = {
  quick: { label: 'Quick', fullLabel: 'Quick Consult', bg: 'bg-violet-50', text: 'text-violet-700' },
  detailed: { label: 'Detailed', fullLabel: 'Detailed Consultation', bg: 'bg-blue-50', text: 'text-blue-700' },
};

function formatWhatsAppDigits(phone: string): string | null {
  const digits = phone.replace(/\D/g, '');
  if (!digits) return null;
  if (digits.length === 10) return `91${digits}`;
  if (digits.length === 11 && digits.startsWith('0')) return `91${digits.slice(1)}`;
  return digits;
}

function buildWhatsAppHref(phone: string, lines: string[]): string | null {
  const digits = formatWhatsAppDigits(phone);
  if (!digits) return null;
  return `https://wa.me/${digits}?text=${encodeURIComponent(lines.join('\n'))}`;
}

function buildAppointmentMessageLines(b: Booking): string[] {
  const consultName = (CONSULT_CONFIG[b.consultationType] ?? CONSULT_CONFIG.quick).fullLabel;

  let greeting = `Hello ${b.patientName}, thank you for booking an online video consultation with *Dr. Divya Singh*!`;
  if (b.status === 'confirmed') {
    greeting = `Hello ${b.patientName}, your online video consultation with *Dr. Divya Singh* is *Confirmed*!`;
  } else if (b.status === 'completed') {
    greeting = `Hello ${b.patientName}, thank you for consulting with *Dr. Divya Singh*!`;
  } else if (b.status === 'cancelled') {
    greeting = `Hello ${b.patientName}, regarding your online consultation with *Dr. Divya Singh*:`;
  }

  const lines = [
    greeting,
    '',
    '*Appointment Details:*',
    `• Booking ID: ${b._id}`,
    `• Consultation: ${consultName} (${b.durationMins} min)`,
    `• Date: ${b.date}`,
    `• Time: ${b.timeSlot}`,
    `• Fee: ₹${b.price}`,
  ];

  if (b.status === 'pending' || b.status === 'confirmed') {
    lines.push(
      '',
      'Your video call link will be shared here 10 minutes before your scheduled slot. Please keep any previous prescriptions or scan reports ready.',
    );
  }

  lines.push('', 'For any questions, please reply to this message.', 'Regards,', '*Dr. Divya Singh Clinic*');
  return lines;
}

function buildMeetingMessageLines(b: Booking, meetingLink: string): string[] {
  const consultName = (CONSULT_CONFIG[b.consultationType] ?? CONSULT_CONFIG.quick).fullLabel;

  return [
    `Hello ${b.patientName}, your online video consultation with *Dr. Divya Singh* is ready!`,
    '',
    '*Join Video Consultation:*',
    meetingLink.trim(),
    '',
    '*Appointment Details:*',
    `• Booking ID: ${b._id}`,
    `• Consultation: ${consultName} (${b.durationMins} min)`,
    `• Date: ${b.date}`,
    `• Time: ${b.timeSlot}`,
    '',
    'Please join 5 minutes before your scheduled time and keep any previous reports or prescriptions handy.',
    'Regards,',
    '*Dr. Divya Singh Clinic*',
  ];
}

function isRescheduledCancelled(b: Booking): boolean {
  return (
    b.status === 'cancelled' &&
    (Boolean(b.rescheduledTo) || Boolean(b.cancellationReason?.startsWith('Rescheduled to new Booking ID:')))
  );
}

function getRemainingSlotSeconds(b: Booking, now: Date): number | null {
  if (b.status === 'cancelled' || b.status === 'completed') return null;
  const bookingDay = parseBookingDate(b.date);
  const slotMinutes = getSlotMinutes(b.timeSlot);
  if (!bookingDay || slotMinutes === null) return null;

  const nowClock = getBookingClock(now);
  const diffDays = Math.round((bookingDay.getTime() - nowClock.day.getTime()) / 86_400_000);
  const elapsedSeconds = (nowClock.minutes - diffDays * 1440 - slotMinutes) * 60 + now.getSeconds();
  const totalSeconds = b.durationMins * 60;
  const remaining = totalSeconds - elapsedSeconds;

  if (elapsedSeconds < 0 || remaining <= 0) return null;
  return remaining;
}

function formatCountdownMMSS(totalSecs: number): string {
  const mins = Math.floor(totalSecs / 60);
  const secs = totalSecs % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

function getMinutesUntilSlot(b: Booking, nowClock = getBookingClock()): number | null {
  const bookingDay = parseBookingDate(b.date);
  const slotMinutes = getSlotMinutes(b.timeSlot);
  if (!bookingDay || slotMinutes === null) return null;
  const diffDays = Math.round((bookingDay.getTime() - nowClock.day.getTime()) / 86_400_000);
  return diffDays * 1440 + slotMinutes - nowClock.minutes;
}

function buildReminderMessageLines(b: Booking): string[] {
  const consultName = (CONSULT_CONFIG[b.consultationType] ?? CONSULT_CONFIG.quick).fullLabel;
  const lines = [
    `Hello ${b.patientName}, this is a gentle reminder for your upcoming online video consultation with *Dr. Divya Singh*.`,
    '',
    '*Appointment Details:*',
    `• Booking ID: ${b._id}`,
    `• Consultation: ${consultName} (${b.durationMins} min)`,
    `• Date: ${b.date}`,
    `• Time: ${b.timeSlot}`,
  ];
  if (b.meetingLink?.trim()) {
    lines.push('', '*Join Video Consultation:*', b.meetingLink.trim());
  }
  lines.push(
    '',
    'Please join 5 minutes before your slot and keep any previous prescriptions or scan reports ready.',
    'Regards,',
    '*Dr. Divya Singh Clinic*',
  );
  return lines;
}

function buildUnavailableMessageLines(b: Booking): string[] {
  const consultName = (CONSULT_CONFIG[b.consultationType] ?? CONSULT_CONFIG.quick).fullLabel;
  return [
    `Hello ${b.patientName}, we sincerely apologize. *Dr. Divya Singh* is currently unavailable at your scheduled slot due to an urgent hospital commitment.`,
    '',
    '*Appointment Details:*',
    `• Booking ID: ${b._id}`,
    `• Consultation: ${consultName} (${b.durationMins} min)`,
    `• Date: ${b.date}`,
    `• Time: ${b.timeSlot}`,
    '',
    'Please reply with your preferred alternative date and time so we can reschedule your consultation on priority.',
    'Regards,',
    '*Dr. Divya Singh Clinic*',
  ];
}

function buildRescheduleMessageLines(
  b: Booking,
  newDateLabel: string,
  newTimeSlot: string,
  newMeetingLink: string,
  overrideBookingId?: string,
): string[] {
  const consultName = (CONSULT_CONFIG[b.consultationType] ?? CONSULT_CONFIG.quick).fullLabel;
  const oldDay = parseBookingDate(b.date);
  const newDay = parseBookingDate(newDateLabel);
  const oldMins = getSlotMinutes(b.timeSlot);
  const newMins = getSlotMinutes(newTimeSlot);

  let intro = `Hello ${b.patientName}, your online video consultation with *Dr. Divya Singh* has been rescheduled.`;
  if (oldDay && newDay && oldMins !== null && newMins !== null) {
    const oldTotal = oldDay.getTime() + oldMins * 60_000;
    const newTotal = newDay.getTime() + newMins * 60_000;
    if (newTotal < oldTotal) {
      intro = `Hello ${b.patientName}, your online video consultation with *Dr. Divya Singh* has been moved a little earlier.`;
    } else if (newTotal > oldTotal) {
      intro = `Hello ${b.patientName}, your online video consultation with *Dr. Divya Singh* has been shifted to a new slot.`;
    }
  }

  const lines = [
    intro,
    '',
    `Previous Slot: ${b.date} at ${b.timeSlot}`,
    '',
    '*Updated Confirmed Schedule:*',
    `*• New Date: ${newDateLabel}*`,
    `*• New Time: ${newTimeSlot}*`,
    `• New Booking ID: ${overrideBookingId || '(generated on confirm)'}`,
    `• Consultation: ${consultName} (${b.durationMins} min)`,
  ];

  const trimmedLink = newMeetingLink.trim();
  if (trimmedLink) {
    lines.push('', '*New Video Consultation Link:*', trimmedLink);
  } else {
    lines.push('', 'Your updated video call link will be shared here 10 minutes before the new slot.');
  }

  lines.push('', 'Please let us know if this updated time works for you.', 'Regards,', '*Dr. Divya Singh Clinic*');
  return lines;
}

function buildNoShowCancelMessageLines(b: Booking, cancelReason: string): string[] {
  const consultName = (CONSULT_CONFIG[b.consultationType] ?? CONSULT_CONFIG.quick).fullLabel;
  return [
    `Hello ${b.patientName}, your online video consultation with *Dr. Divya Singh* has been marked as *Cancelled*.`,
    '',
    '*Appointment Details:*',
    `• Booking ID: ${b._id}`,
    `• Consultation: ${consultName} (${b.durationMins} min)`,
    `• Date: ${b.date}`,
    `• Time: ${b.timeSlot}`,
    '',
    `*Reason:* ${cancelReason.trim() || 'Patient did not join the video consultation within 5 minutes of the scheduled time.'}`,
    '',
    'Please reply to this message if you would like assistance with booking a new slot.',
    'Regards,',
    '*Dr. Divya Singh Clinic*',
  ];
}

function buildCustomMessageLines(b: Booking, customNote: string): string[] {
  const consultName = (CONSULT_CONFIG[b.consultationType] ?? CONSULT_CONFIG.quick).fullLabel;
  return [
    `Hello ${b.patientName},`,
    '',
    customNote.trim(),
    '',
    '*Appointment Details:*',
    `• Booking ID: ${b._id}`,
    `• Consultation: ${consultName} (${b.durationMins} min)`,
    `• Date: ${b.date}`,
    `• Time: ${b.timeSlot}`,
    `• Fee: ₹${b.price}`,
    '',
    'Regards,',
    '*Dr. Divya Singh Clinic*',
  ];
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Failed to read screenshot file'));
    reader.readAsDataURL(file);
  });
}

const WA_PRESET_OPTIONS: {
  value: WhatsAppPreset;
  label: string;
  icon: string;
  desc: string;
}[] = [
  {
    value: 'reminder',
    label: 'Appointment Reminder (30 min before)',
    icon: 'fa-bell',
    desc: 'Enabled 30 min before slot',
  },
  {
    value: 'unavailable',
    label: 'Doctor Unavailable',
    icon: 'fa-user-clock',
    desc: 'Inform unavailability & ask to reschedule',
  },
  {
    value: 'reschedule',
    label: 'Reschedule Appointment',
    icon: 'fa-calendar-days',
    desc: 'Confirm new date & time in bold',
  },
  {
    value: 'noshow',
    label: 'No-Show / Cancel (5+ min)',
    icon: 'fa-user-xmark',
    desc: 'Cancel with reason & proof screenshot',
  },
  {
    value: 'custom',
    label: 'Custom Message',
    icon: 'fa-pen-to-square',
    desc: 'Write custom text with patient details',
  },
];

function WhatsAppPresetDropdown({
  value,
  isWithin30Mins,
  onChange,
}: {
  value: WhatsAppPreset;
  isWithin30Mins: boolean;
  onChange: (next: WhatsAppPreset) => void;
}) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);
  const active = WA_PRESET_OPTIONS.find((o) => o.value === value) ?? WA_PRESET_OPTIONS[0];

  useEffect(() => {
    if (!open) return;
    function onDocClick(e: MouseEvent) {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) setOpen(false);
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') setOpen(false);
    }
    document.addEventListener('mousedown', onDocClick);
    window.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDocClick);
      window.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <div ref={wrapRef} className="relative flex-1">
      <button
        type="button"
        aria-label="Select WhatsApp message type"
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
        className="flex w-full items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-left text-xs font-semibold text-slate-700 transition hover:border-emerald-300 hover:bg-white focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-100"
      >
        <span className="inline-flex min-w-0 items-center gap-2">
          <i className={`fas ${active.icon} text-emerald-600`} aria-hidden="true" />
          <span className="truncate">{active.label}</span>
          {active.value === 'reminder' && !isWithin30Mins && (
            <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-semibold text-amber-700">
              30m window
            </span>
          )}
        </span>
        <i
          className={`fas fa-chevron-down text-[10px] text-slate-400 transition-transform ${open ? 'rotate-180' : ''}`}
          aria-hidden="true"
        />
      </button>

      {open && (
        <div
          role="listbox"
          className="absolute left-0 right-0 top-full z-50 mt-1.5 rounded-xl border border-slate-200 bg-white p-1.5 shadow-xl"
        >
          {WA_PRESET_OPTIONS.map((opt) => {
            const isSelected = opt.value === value;
            return (
              <button
                key={opt.value}
                type="button"
                role="option"
                aria-selected={isSelected}
                onClick={() => {
                  setOpen(false);
                  onChange(opt.value);
                }}
                className={`flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2 text-left transition ${
                  isSelected ? 'bg-emerald-50 text-emerald-800' : 'text-slate-700 hover:bg-slate-50'
                }`}
              >
                <span className="flex items-start gap-2.5">
                  <i
                    className={`fas ${opt.icon} mt-0.5 text-xs ${isSelected ? 'text-emerald-600' : 'text-slate-400'}`}
                    aria-hidden="true"
                  />
                  <span>
                    <span className="block text-xs font-semibold">{opt.label}</span>
                    <span className="block text-[11px] text-slate-400">{opt.desc}</span>
                  </span>
                </span>
                {isSelected && <i className="fas fa-check text-[11px] text-emerald-600" aria-hidden="true" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

function StatusDropdown({
  value,
  disabled,
  ariaLabel,
  onChange,
}: {
  value: Booking['status'];
  disabled?: boolean;
  ariaLabel: string;
  onChange: (next: Booking['status']) => void;
}) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);
  const sc = STATUS_CONFIG[value];

  useEffect(() => {
    if (!open) return;
    function onDocClick(e: MouseEvent) {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') setOpen(false);
    }
    document.addEventListener('mousedown', onDocClick);
    window.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDocClick);
      window.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <div ref={wrapRef} className="relative inline-block">
      <button
        type="button"
        disabled={disabled}
        aria-label={ariaLabel}
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
        className={`inline-flex items-center gap-2 rounded-full border border-black/5 px-3 py-1.5 text-xs font-semibold shadow-xs transition hover:brightness-95 focus:outline-none focus:ring-2 focus:ring-rose-200 disabled:opacity-50 ${sc.bg} ${sc.text}`}
      >
        <span className={`h-1.5 w-1.5 rounded-full ${sc.dot}`} />
        <span>{sc.label}</span>
        <i
          className={`fas fa-chevron-down text-[10px] opacity-70 transition-transform ${open ? 'rotate-180' : ''}`}
          aria-hidden="true"
        />
      </button>

      {open && (
        <div
          role="listbox"
          className="absolute left-0 top-full z-50 mt-1.5 w-40 rounded-xl border border-slate-200 bg-white p-1.5 shadow-xl"
        >
          {STATUS_OPTIONS.map((statusOption) => {
            const cfg = STATUS_CONFIG[statusOption];
            const isSelected = statusOption === value;
            return (
              <button
                key={statusOption}
                type="button"
                role="option"
                aria-selected={isSelected}
                onClick={() => {
                  setOpen(false);
                  if (statusOption !== value) onChange(statusOption);
                }}
                className={`flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-xs font-semibold transition ${
                  isSelected ? `${cfg.bg} ${cfg.text}` : 'text-slate-600 hover:bg-slate-50'
                }`}
              >
                <span className="inline-flex items-center gap-2">
                  <span className={`h-2 w-2 rounded-full ${cfg.dot}`} />
                  <span>{cfg.label}</span>
                </span>
                {isSelected && <i className="fas fa-check text-[10px]" aria-hidden="true" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

function StatCard({ label, value, icon, color }: { label: string; value: number; icon: string; color: string }) {
  return (
    <div className="admin-stat-card rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-slate-400">{label}</p>
          <p className={`mt-1 text-3xl font-bold ${color}`}>{value}</p>
        </div>
        <span className={`admin-stat-icon ${color}`} aria-hidden="true"><i className={`fas ${icon}`} /></span>
      </div>
    </div>
  );
}

export default function BookingsPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [slotDateIso, setSlotDateIso] = useState<string>(() => getBookingClock().day.toISOString().slice(0, 10));
  const [filterBySlotDate, setFilterBySlotDate] = useState(false);
  const [clock, setClock] = useState(() => getBookingClock());
  const [currentPage, setCurrentPage] = useState(1);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [modalState, setModalState] = useState<ModalState>(null);
  const [zoomInput, setZoomInput] = useState('');
  const [savingZoom, setSavingZoom] = useState(false);
  const [zoomError, setZoomError] = useState<string | null>(null);
  const [zoomSavedNote, setZoomSavedNote] = useState<string | null>(null);
  const [waPreset, setWaPreset] = useState<WhatsAppPreset>('reminder');
  const [customWaText, setCustomWaText] = useState('');
  const [rescheduleDateIso, setRescheduleDateIso] = useState('');
  const [rescheduleTime, setRescheduleTime] = useState(SLOT_TIMES[0]);
  const [rescheduleMeetingLink, setRescheduleMeetingLink] = useState('');
  const [rescheduleSaving, setRescheduleSaving] = useState(false);
  const [rescheduleError, setRescheduleError] = useState<string | null>(null);
  const [rescheduleSavedNote, setRescheduleSavedNote] = useState<string | null>(null);
  const [rescheduleConfirmed, setRescheduleConfirmed] = useState<{
    prevDate: string;
    prevTime: string;
    newBooking: Booking;
  } | null>(null);
  const [noshowReason, setNoshowReason] = useState('');
  const [noshowScreenshot, setNoshowScreenshot] = useState('');
  const [noshowUploading, setNoshowUploading] = useState(false);
  const [noshowSaving, setNoshowSaving] = useState(false);
  const [noshowError, setNoshowError] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState<'reason' | 'screenshot' | 'opt1' | 'opt2' | 'opt3' | null>(null);
  const [liveNow, setLiveNow] = useState(() => new Date());

  const load = useCallback(async (silent = false) => {
    if (!silent) {
      setLoading(true);
      setError(null);
    }
    try {
      const res = await fetch('/api/bookings', { cache: 'no-store' });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Failed to load bookings');
      setBookings(json.bookings);
      setClock(getBookingClock());
    } catch (err) {
      if (!silent) {
        setError(err instanceof Error ? err.message : 'Failed to load bookings');
      }
    } finally {
      if (!silent) setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
    const timer = window.setInterval(() => {
      load(true);
    }, 30_000);
    return () => window.clearInterval(timer);
  }, [load]);

  const activeBooking = modalState ? bookings.find((b) => b._id === modalState.bookingId) ?? null : null;

  useEffect(() => {
    if (!modalState) return;
    setLiveNow(new Date());
    const secTimer = window.setInterval(() => setLiveNow(new Date()), 1000);
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') setModalState(null);
    }
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.clearInterval(secTimer);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [modalState]);

  function openModal(booking: Booking, mode: 'details' | 'whatsapp') {
    const freshClock = getBookingClock();
    setClock(freshClock);
    const mins = getMinutesUntilSlot(booking, freshClock);
    setWaPreset(
      mins !== null && mins > 0 && mins <= 30
        ? 'reminder'
        : mins !== null && mins <= -5
          ? 'noshow'
          : 'reschedule',
    );
    setCustomWaText('');
    const parsed = parseBookingDate(booking.date);
    setRescheduleDateIso((parsed ?? freshClock.day).toISOString().slice(0, 10));
    setRescheduleTime(booking.timeSlot || SLOT_TIMES[0]);
    setRescheduleMeetingLink('');
    setRescheduleError(null);
    setRescheduleSavedNote(null);
    setRescheduleConfirmed(null);
    setNoshowReason(
      booking.cancellationReason ||
        'Patient did not join the video consultation within 5 minutes of the scheduled time.',
    );
    setNoshowScreenshot(booking.cancellationScreenshot || '');
    setNoshowError(null);
    setCopiedKey(null);
    setZoomInput(booking.meetingLink ?? '');
    setZoomError(null);
    setZoomSavedNote(null);
    setModalState({ bookingId: booking._id, mode });
  }

  async function handleNoShowScreenshotUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    if (file.size > 1.5 * 1024 * 1024) {
      setNoshowError('Screenshot must be under 1.5 MB.');
      return;
    }

    setNoshowUploading(true);
    setNoshowError(null);
    try {
      const formData = new FormData();
      formData.append('file', file);
      const res = await fetch('/api/upload', { method: 'POST', body: formData });
      if (res.ok) {
        const json = await res.json();
        if (json.url) {
          setNoshowScreenshot(json.url);
          return;
        }
      }
      const dataUrl = await readFileAsDataUrl(file);
      setNoshowScreenshot(dataUrl);
    } catch {
      try {
        const dataUrl = await readFileAsDataUrl(file);
        setNoshowScreenshot(dataUrl);
      } catch (err) {
        setNoshowError(err instanceof Error ? err.message : 'Screenshot upload failed');
      }
    } finally {
      setNoshowUploading(false);
    }
  }

  async function handleNoShowCancelAndSend(booking: Booking) {
    const reasonText = noshowReason.trim();
    if (!reasonText) {
      setNoshowError('Please enter a cancellation reason.');
      return;
    }

    setNoshowSaving(true);
    setNoshowError(null);
    try {
      const res = await fetch(`/api/bookings/${booking._id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          status: 'cancelled',
          cancellationReason: reasonText,
          cancellationScreenshot: noshowScreenshot,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Failed to cancel booking');
      setBookings((prev) => prev.map((b) => (b._id === booking._id ? json.booking : b)));
      const href = buildWhatsAppHref(booking.phone, buildNoShowCancelMessageLines(booking, reasonText));
      if (href) window.open(href, '_blank', 'noopener,noreferrer');
    } catch (err) {
      setNoshowError(err instanceof Error ? err.message : 'Failed to cancel booking');
    } finally {
      setNoshowSaving(false);
    }
  }

  async function handleCopyText(text: string, key: 'reason' | 'screenshot' | 'opt1' | 'opt2' | 'opt3') {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey((curr) => (curr === key ? null : curr)), 2000);
    } catch {
      alert('Copy failed. Please copy manually.');
    }
  }

  async function handleCopyScreenshot(src: string) {
    try {
      if (typeof ClipboardItem !== 'undefined' && navigator.clipboard?.write) {
        const res = await fetch(src);
        const blob = await res.blob();
        const pngBlob = blob.type === 'image/png' ? blob : blob;
        await navigator.clipboard.write([new ClipboardItem({ [pngBlob.type]: pngBlob })]);
        setCopiedKey('screenshot');
        window.setTimeout(() => setCopiedKey((curr) => (curr === 'screenshot' ? null : curr)), 2000);
        return;
      }
    } catch {
      // Fallback to copying image URL/data string
    }
    await handleCopyText(src, 'screenshot');
  }

  async function handleConfirmReschedule(booking: Booking) {
    const parsedDate = parseBookingDate(rescheduleDateIso);
    if (!parsedDate || !rescheduleTime) {
      setRescheduleError('Please select a valid new date and time slot.');
      return;
    }
    const trimmedNewLink = rescheduleMeetingLink.trim();
    if (trimmedNewLink && !/^https?:\/\//i.test(trimmedNewLink)) {
      setRescheduleError('New meeting link must start with https:// or http://');
      return;
    }

    const newDateLabel = formatBookingDate(parsedDate);
    if (bookings.some((item) => item.date === newDateLabel && item.timeSlot === rescheduleTime && item.status !== 'cancelled')) {
      setRescheduleError('This time slot is already booked. Please select an available slot.');
      return;
    }

    setRescheduleSaving(true);
    setRescheduleError(null);
    setRescheduleSavedNote(null);
    try {
      const res = await fetch(`/api/bookings/${booking._id}/reschedule`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          date: newDateLabel,
          timeSlot: rescheduleTime,
          meetingLink: trimmedNewLink,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Failed to reschedule booking');
      const { oldBooking, newBooking } = json as { oldBooking: Booking; newBooking: Booking };
      setBookings((prev) => [newBooking, ...prev.map((b) => (b._id === oldBooking._id ? oldBooking : b))]);
      setModalState((prev) => (prev ? { ...prev, bookingId: newBooking._id } : prev));
      setZoomInput(newBooking.meetingLink ?? '');
      setZoomSavedNote(null);
      setRescheduleConfirmed({
        prevDate: booking.date,
        prevTime: booking.timeSlot,
        newBooking,
      });
      setRescheduleSavedNote(
        `Confirmed! New Booking ID: ${newBooking._id} (${newDateLabel} at ${rescheduleTime}). You can now send on WhatsApp.`,
      );
    } catch (err) {
      setRescheduleError(err instanceof Error ? err.message : 'Failed to reschedule booking');
    } finally {
      setRescheduleSaving(false);
    }
  }

  async function updateStatus(id: string, status: Booking['status']) {
    setBusyId(id);
    try {
      const res = await fetch(`/api/bookings/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Failed to update status');
      setBookings((prev) => prev.map((b) => (b._id === id ? json.booking : b)));
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Failed to update status');
    } finally {
      setBusyId(null);
    }
  }

  async function saveMeetingLink(booking: Booking, overrideValue?: string): Promise<Booking | null> {
    const trimmed = (overrideValue !== undefined ? overrideValue : zoomInput).trim();
    if (trimmed && !/^https?:\/\//i.test(trimmed)) {
      setZoomError('Meeting link must start with https:// or http://');
      return null;
    }

    setSavingZoom(true);
    setZoomError(null);
    setZoomSavedNote(null);
    try {
      const res = await fetch(`/api/bookings/${booking._id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ meetingLink: trimmed }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Failed to save meeting link');
      setBookings((prev) => prev.map((b) => (b._id === booking._id ? json.booking : b)));
      setZoomInput(json.booking.meetingLink ?? '');
      setZoomSavedNote(trimmed ? 'Meeting link saved.' : 'Meeting link cleared.');
      return json.booking as Booking;
    } catch (err) {
      setZoomError(err instanceof Error ? err.message : 'Failed to save meeting link');
      return null;
    } finally {
      setSavingZoom(false);
    }
  }

  async function handleSaveAndSendMeeting(booking: Booking) {
    const trimmed = zoomInput.trim();
    if (!trimmed) {
      setZoomError('Please enter a meeting link first.');
      return;
    }
    const updated = await saveMeetingLink(booking, trimmed);
    if (!updated) return;
    const href = buildWhatsAppHref(updated.phone, buildMeetingMessageLines(updated, trimmed));
    if (!href) {
      setZoomError('Patient phone number is invalid for WhatsApp.');
      return;
    }
    window.open(href, '_blank', 'noopener,noreferrer');
  }

  const selectedSlotDate = parseBookingDate(slotDateIso) ?? clock.day;
  const selectedSlotDateLabel = formatBookingDate(selectedSlotDate);
  const todayIso = clock.day.toISOString().slice(0, 10);
  const tomorrowIso = new Date(clock.day.getTime() + 86_400_000).toISOString().slice(0, 10);

  const activeBookingsForDate = bookings.filter(
    (b) => b.date === selectedSlotDateLabel && b.status !== 'cancelled',
  );

  const slotDetails = SLOT_TIMES.map((slotTime) => {
    const booking = activeBookingsForDate.find((b) => b.timeSlot === slotTime) ?? null;
    const minutes = getSlotMinutes(slotTime);
    const passed = minutes === null || hasBookingSlotPassed(selectedSlotDate, minutes, clock);
    const state: 'booked' | 'passed' | 'available' = booking ? 'booked' : passed ? 'passed' : 'available';
    return { slotTime, booking, state };
  });

  const availableSlotCount = slotDetails.filter((s) => s.state === 'available').length;
  const bookedSlotCount = slotDetails.filter((s) => s.state === 'booked').length;
  const passedSlotCount = slotDetails.filter((s) => s.state === 'passed').length;

  const filteredBookings = bookings.filter((b) => {
    if (statusFilter === 'rescheduled') {
      if (!b.rescheduledFrom) return false;
    } else if (statusFilter && b.status !== statusFilter) {
      return false;
    }
    if (filterBySlotDate && b.date !== selectedSlotDateLabel) return false;
    return true;
  });

  const totalPages = Math.max(1, Math.ceil(filteredBookings.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const startIndex = (safePage - 1) * PAGE_SIZE;
  const paginatedBookings = filteredBookings.slice(startIndex, startIndex + PAGE_SIZE);

  const stats = {
    total: bookings.length,
    pending: bookings.filter((b) => b.status === 'pending').length,
    confirmed: bookings.filter((b) => b.status === 'confirmed').length,
    completed: bookings.filter((b) => b.status === 'completed').length,
  };

  return (
    <div>
      {/* Header */}
      <div className="mb-8">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-800">Bookings</h1>
            <p className="mt-0.5 text-sm text-slate-500">Manage all patient consultation bookings</p>
          </div>
          <button
            onClick={() => load(false)}
            className="mt-3 flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-600 shadow-sm transition hover:bg-slate-50 sm:mt-0"
          >
            <span>↻</span> Refresh
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="mb-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Total" value={stats.total} icon="fa-clipboard-list" color="text-rose-700" />
        <StatCard label="Pending" value={stats.pending} icon="fa-clock" color="text-amber-600" />
        <StatCard label="Confirmed" value={stats.confirmed} icon="fa-calendar-check" color="text-emerald-600" />
        <StatCard label="Completed" value={stats.completed} icon="fa-circle-check" color="text-slate-700" />
      </div>

      {/* Real-Time Date-Wise Slot Availability */}
      <div className="mb-7 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex flex-col gap-3 border-b border-slate-100 pb-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-base font-bold text-slate-800">Real-Time Time Slots</h2>
              <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                {availableSlotCount} Available
              </span>
              <span className="rounded-full bg-rose-50 px-2.5 py-0.5 text-xs font-semibold text-rose-700">
                {bookedSlotCount} Booked
              </span>
              {passedSlotCount > 0 && (
                <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-500">
                  {passedSlotCount} Passed
                </span>
              )}
            </div>
            <p className="mt-0.5 text-xs text-slate-500">
              Showing slot status for <span className="font-semibold text-slate-700">{selectedSlotDateLabel}</span> (IST &bull; auto-refreshes every 30s)
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setSlotDateIso(todayIso);
                setCurrentPage(1);
              }}
              className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                slotDateIso === todayIso
                  ? 'border-rose-200 bg-rose-50 text-rose-700'
                  : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
              }`}
            >
              Today
            </button>
            <button
              type="button"
              onClick={() => {
                setSlotDateIso(tomorrowIso);
                setCurrentPage(1);
              }}
              className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                slotDateIso === tomorrowIso
                  ? 'border-rose-200 bg-rose-50 text-rose-700'
                  : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
              }`}
            >
              Tomorrow
            </button>
            <input
              type="date"
              aria-label="Check slots for date"
              value={slotDateIso}
              onChange={(e) => {
                if (!e.target.value) return;
                setSlotDateIso(e.target.value);
                setCurrentPage(1);
              }}
              className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 outline-none focus:border-rose-400 focus:bg-white"
            />
            <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700">
              <input
                type="checkbox"
                checked={filterBySlotDate}
                onChange={(e) => {
                  setFilterBySlotDate(e.target.checked);
                  setCurrentPage(1);
                }}
                className="accent-rose-600"
              />
              Filter list by date
            </label>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-5">
          {slotDetails.map(({ slotTime, booking, state }) => {
            if (state === 'booked' && booking) {
              const cc = CONSULT_CONFIG[booking.consultationType] ?? CONSULT_CONFIG.quick;
              return (
                <button
                  key={slotTime}
                  type="button"
                  onClick={() => openModal(booking, 'details')}
                  className="flex flex-col items-start rounded-xl border border-[#4a1a45] bg-[#4a1a45] p-3 text-left text-white shadow-sm transition hover:bg-[#3a1336]"
                >
                  <div className="flex w-full items-center justify-between gap-1">
                    <span className="text-xs font-bold text-white">{slotTime}</span>
                    <div className="flex items-center gap-1">
                      {booking.rescheduledFrom && (
                        <span className="rounded-full bg-amber-400/25 px-1.5 py-0.5 text-[9px] font-semibold text-amber-200">
                          Rescheduled
                        </span>
                      )}
                      <span className="rounded-full bg-white/15 px-2 py-0.5 text-[10px] font-semibold text-rose-100">
                        {cc.label}
                      </span>
                    </div>
                  </div>
                  <p className="mt-1 w-full truncate text-xs font-medium text-rose-100">{booking.patientName}</p>
                  <span className="mt-0.5 text-[10px] capitalize text-rose-200">Booked &bull; {booking.status}</span>
                </button>
              );
            }

            if (state === 'passed') {
              return (
                <div
                  key={slotTime}
                  className="flex flex-col justify-between rounded-xl border border-slate-100 bg-slate-50 p-3 opacity-60"
                >
                  <span className="text-xs font-semibold text-slate-500">{slotTime}</span>
                  <span className="mt-1 text-[11px] font-medium text-slate-400">Time passed</span>
                </div>
              );
            }

            return (
              <div
                key={slotTime}
                className="flex flex-col justify-between rounded-xl border border-emerald-200 bg-emerald-50/60 p-3"
              >
                <span className="text-xs font-bold text-slate-800">{slotTime}</span>
                <span className="mt-1 inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                  Available
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Filter Bar */}
      <div className="mb-5 flex flex-wrap items-center gap-2">
        {['', ...STATUS_OPTIONS, 'rescheduled'].map((s) => (
          <button
            key={s}
            onClick={() => {
              setStatusFilter(s);
              setCurrentPage(1);
            }}
            className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${statusFilter === s
              ? 'bg-rose-600 text-white shadow'
              : 'border border-slate-200 bg-white text-slate-500 hover:bg-slate-50'
              }`}
          >
            {s === '' ? 'All' : s.charAt(0).toUpperCase() + s.slice(1)}
          </button>
        ))}
      </div>

      {/* States */}
      {loading && (
        <div className="flex items-center justify-center py-24">
          <div className="flex flex-col items-center gap-3 text-slate-400">
            <div className="h-8 w-8 animate-spin rounded-full border-2 border-rose-300 border-t-rose-600" />
            <p className="text-sm">Loading bookings…</p>
          </div>
        </div>
      )}

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          ⚠️ {error}
        </div>
      )}

      {!loading && !error && filteredBookings.length === 0 && (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-white py-24 text-center">
          <span className="text-5xl">🗓️</span>
          <p className="mt-4 text-base font-semibold text-slate-700">No bookings found</p>
          <p className="mt-1 text-sm text-slate-400">
            {filterBySlotDate
              ? `No bookings on ${selectedSlotDateLabel}${statusFilter ? ` with status "${statusFilter}"` : ''}.`
              : statusFilter
                ? `No bookings with status "${statusFilter}"`
                : "No bookings yet. They'll appear here once patients book."}
          </p>
        </div>
      )}

      {/* Bookings List */}
      {!loading && !error && filteredBookings.length > 0 && (
        <>
          <div className="space-y-3">
            {paginatedBookings.map((b) => {
            const cc = CONSULT_CONFIG[b.consultationType] ?? CONSULT_CONFIG.quick;
            const isBusy = busyId === b._id;

            return (
              <div
                key={b._id}
                className={`rounded-2xl border border-slate-100 bg-white shadow-sm transition-all ${isBusy ? 'opacity-60' : ''}`}
              >
                <div className="admin-booking-row p-4">
                  {/* Patient Info */}
                  <div className="admin-booking-patient flex items-center gap-3">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-rose-400 to-pink-500 text-lg font-bold text-white shadow">
                      {b.patientName.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <p className="font-semibold text-slate-800">{b.patientName}</p>
                      <p className="text-xs text-slate-400">
                        {b.age} yrs &bull; {b.patientType} patient &bull; {b.phone}
                      </p>
                    </div>
                  </div>

                  {/* Consult type */}
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${cc.bg} ${cc.text}`}>
                      {cc.label}
                    </span>
                    {b.rescheduledFrom && (
                      <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-semibold text-amber-700">
                        Rescheduled
                      </span>
                    )}
                    <div>
                      <p className="text-xs font-medium text-slate-600">₹{b.price}</p>
                      <p className="text-xs text-slate-400">{b.durationMins} min</p>
                    </div>
                  </div>

                  {/* Date */}
                  <div>
                    <p className="text-xs font-medium text-slate-700">{b.date}</p>
                    <p className="text-xs text-slate-400">{b.timeSlot}</p>
                  </div>

                  {/* Status dropdown (locked if cancelled due to reschedule) */}
                  <div>
                    {isRescheduledCancelled(b) ? (
                      <span
                        title="Rescheduled booking — status locked"
                        className="inline-flex items-center gap-1.5 rounded-full border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-700"
                      >
                        <i className="fas fa-lock text-[10px]" aria-hidden="true" />
                        <span>Cancelled</span>
                        <span className="rounded-full bg-amber-100 px-1.5 py-0.5 text-[10px] text-amber-800">
                          Rescheduled
                        </span>
                      </span>
                    ) : (
                      <StatusDropdown
                        value={b.status}
                        disabled={isBusy}
                        ariaLabel="Booking status"
                        onChange={(next) => updateStatus(b._id, next)}
                      />
                    )}
                  </div>

                  {/* Actions */}
                  <div className="admin-booking-actions flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => openModal(b, 'whatsapp')}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-medium text-emerald-700 transition hover:bg-emerald-100"
                    >
                      <i className="fab fa-whatsapp" aria-hidden="true" />
                      Send WhatsApp
                    </button>
                    <button
                      type="button"
                      onClick={() => openModal(b, 'details')}
                      className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 transition hover:bg-slate-50"
                    >
                      Details
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
          </div>

          {/* Pagination */}
          <div className="mt-5 flex flex-col items-center justify-between gap-3 rounded-2xl border border-slate-100 bg-white px-4 py-3 shadow-sm sm:flex-row">
            <p className="text-xs text-slate-500">
              Showing <span className="font-semibold text-slate-700">{startIndex + 1}</span>
              –<span className="font-semibold text-slate-700">{Math.min(startIndex + PAGE_SIZE, filteredBookings.length)}</span> of{' '}
              <span className="font-semibold text-slate-700">{filteredBookings.length}</span> bookings
            </p>
            {totalPages > 1 && (
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  disabled={safePage <= 1}
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Previous
                </button>
                {Array.from({ length: totalPages }, (_, idx) => idx + 1)
                  .filter((p) => p === 1 || p === totalPages || Math.abs(p - safePage) <= 1)
                  .reduce<(number | 'ellipsis')[]>((acc, p, idx, arr) => {
                    if (idx > 0 && p - arr[idx - 1] > 1) acc.push('ellipsis');
                    acc.push(p);
                    return acc;
                  }, [])
                  .map((item, idx) =>
                    item === 'ellipsis' ? (
                      <span key={`ellipsis-${idx}`} className="px-1.5 text-xs text-slate-400">…</span>
                    ) : (
                      <button
                        key={item}
                        type="button"
                        onClick={() => setCurrentPage(item)}
                        className={`min-w-[32px] rounded-lg px-2.5 py-1.5 text-xs font-semibold transition ${
                          item === safePage
                            ? 'bg-rose-600 text-white shadow-sm'
                            : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                        }`}
                      >
                        {item}
                      </button>
                    ),
                  )}
                <button
                  type="button"
                  disabled={safePage >= totalPages}
                  onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                  className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Next
                </button>
              </div>
            )}
          </div>
        </>
      )}

      {/* Details & WhatsApp Modal Popup */}
      {modalState && activeBooking && (() => {
        const b = activeBooking;
        const cc = CONSULT_CONFIG[b.consultationType] ?? CONSULT_CONFIG.quick;
        const appointmentHref = buildWhatsAppHref(b.phone, buildAppointmentMessageLines(b));
        const isDetailsMode = modalState.mode === 'details';
        const remainingSlotSeconds = getRemainingSlotSeconds(b, liveNow);
        const isLastTwoMinutes = remainingSlotSeconds !== null && remainingSlotSeconds <= 120;
        const lockedRescheduled = isRescheduledCancelled(b);
        const targetNewBookingId =
          b.rescheduledTo ||
          b.cancellationReason?.match(/Rescheduled to new Booking ID:\s*([a-f0-9]+)/i)?.[1] ||
          null;
        const targetNewBooking = targetNewBookingId
          ? bookings.find((item) => item._id === targetNewBookingId) ?? null
          : null;

        return (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-3 backdrop-blur-xs sm:p-6"
            role="dialog"
            aria-modal="true"
            aria-labelledby="booking-modal-title"
            onClick={() => setModalState(null)}
          >
            <div
              className="max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Modal Header */}
              <div className="flex items-start justify-between gap-4 border-b border-slate-100 px-4 py-4 sm:px-6">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 id="booking-modal-title" className="text-lg font-bold text-slate-800">
                      {isDetailsMode ? 'Booking Details' : 'Send WhatsApp Message'}
                    </h2>
                    <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${cc.bg} ${cc.text}`}>
                      {cc.fullLabel}
                    </span>
                    {remainingSlotSeconds !== null && (
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-bold tabular-nums ${
                          isLastTwoMinutes
                            ? 'animate-pulse border-red-300 bg-red-600 text-white'
                            : 'border-emerald-200 bg-emerald-50 text-emerald-700'
                        }`}
                      >
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${
                            isLastTwoMinutes ? 'bg-white' : 'bg-emerald-500 animate-pulse'
                          }`}
                        />
                        Live &bull; {formatCountdownMMSS(remainingSlotSeconds)} left
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 text-xs text-slate-400">
                    {b.patientName} &bull; {b.phone} &bull; ID: {b._id}
                  </p>
                </div>
                <button
                  type="button"
                  aria-label="Close popup"
                  onClick={() => setModalState(null)}
                  className="rounded-lg border border-slate-200 px-2.5 py-1 text-sm font-medium text-slate-500 transition hover:bg-slate-50 hover:text-slate-700"
                >
                  ✕
                </button>
              </div>

              <div className="space-y-6 p-4 sm:p-6">
                {/* Mode switcher tabs */}
                <div className="flex gap-2 rounded-xl bg-slate-100 p-1">
                  <button
                    type="button"
                    onClick={() => setModalState({ bookingId: b._id, mode: 'details' })}
                    className={`flex-1 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${isDetailsMode ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                  >
                    Booking Details
                  </button>
                  <button
                    type="button"
                    onClick={() => setModalState({ bookingId: b._id, mode: 'whatsapp' })}
                    className={`flex-1 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${!isDetailsMode ? 'bg-white text-emerald-700 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                  >
                    <i className="fab fa-whatsapp mr-1.5" aria-hidden="true" />
                    WhatsApp Options
                  </button>
                </div>

                {/* Details Grid (shown in Details mode) */}
                {isDetailsMode && (
                  <div className="grid grid-cols-1 gap-4 rounded-xl border border-slate-100 bg-slate-50 p-4 text-sm sm:grid-cols-2 lg:grid-cols-3">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Patient</p>
                      <p className="mt-1 font-medium text-slate-800">
                        {b.patientName} ({b.age} yrs, {b.patientType})
                      </p>
                    </div>
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">WhatsApp Number</p>
                      <p className="mt-1 font-medium text-slate-800">{b.phone}</p>
                    </div>
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Date &amp; Time</p>
                      <p className="mt-1 font-medium text-slate-800">{b.date} &bull; {b.timeSlot}</p>
                    </div>
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Consultation &amp; Fee</p>
                      <p className="mt-1 font-medium text-slate-800">
                        {cc.fullLabel} ({b.durationMins} min) &bull; ₹{b.price}
                      </p>
                    </div>
                    {b.email && (
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Email</p>
                        <p className="mt-1 break-all text-slate-700">{b.email}</p>
                      </div>
                    )}
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Status</p>
                      <div className="mt-1.5">
                        {lockedRescheduled ? (
                          <span className="inline-flex items-center gap-1.5 rounded-full border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-700">
                            <i className="fas fa-lock text-[10px]" aria-hidden="true" />
                            <span>Cancelled (Rescheduled)</span>
                          </span>
                        ) : (
                          <StatusDropdown
                            value={b.status}
                            disabled={busyId === b._id}
                            ariaLabel="Booking status in popup"
                            onChange={(next) => updateStatus(b._id, next)}
                          />
                        )}
                      </div>
                    </div>
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Booked On</p>
                      <p className="mt-1 text-slate-700">
                        {new Date(b.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                      </p>
                    </div>
                    {b.paymentMethod && (
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Payment</p>
                        <p className="mt-1 capitalize text-slate-700">{b.paymentMethod}</p>
                      </div>
                    )}
                    {lockedRescheduled && (
                      <div className="sm:col-span-2 lg:col-span-3 rounded-xl border border-amber-200 bg-amber-50/70 p-3.5">
                        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                          <div>
                            <p className="text-xs font-bold text-amber-900">
                              <i className="fas fa-lock mr-1.5" aria-hidden="true" />
                              This appointment has been rescheduled (Status Locked)
                            </p>
                            {targetNewBooking ? (
                              <p className="mt-1 text-xs text-amber-800">
                                New Booking ID: <span className="font-semibold">{targetNewBooking._id}</span> &bull;{' '}
                                <span className="font-semibold">{targetNewBooking.date}</span> at{' '}
                                <span className="font-semibold">{targetNewBooking.timeSlot}</span> ({targetNewBooking.status})
                              </p>
                            ) : (
                              <p className="mt-1 text-xs text-amber-800">
                                {b.cancellationReason || `Moved to new Booking ID: ${targetNewBookingId}`}
                              </p>
                            )}
                          </div>
                          {targetNewBooking && (
                            <button
                              type="button"
                              onClick={() => openModal(targetNewBooking, 'details')}
                              className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-[#4a1a45] px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-[#3a1336]"
                            >
                              View New Booking &rarr;
                            </button>
                          )}
                        </div>
                      </div>
                    )}
                    <div className="sm:col-span-2 lg:col-span-3">
                      <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Reason for Consultation</p>
                      <p className="mt-1 break-words whitespace-pre-wrap text-slate-700">{b.reason}</p>
                    </div>
                    <div className="sm:col-span-2 lg:col-span-3">
                      <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Meeting Link</p>
                      {b.meetingLink ? (
                        <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-emerald-200 bg-white px-3 py-2">
                          <span className="min-w-0 flex-1 truncate text-xs text-slate-600">{b.meetingLink}</span>
                          <a
                            href={b.meetingLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-[#4a1a45] px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-[#3a1336]"
                          >
                            <i className="fas fa-video" aria-hidden="true" />
                            Join Meeting
                          </a>
                        </div>
                      ) : (
                        <p className="mt-1 text-xs text-slate-400">No meeting link saved yet. Add one below to join or send.</p>
                      )}
                    </div>
                    {(b.cancellationReason || b.cancellationScreenshot) && (
                      <div className="space-y-3 rounded-xl border border-red-200 bg-red-50/50 p-3.5 sm:col-span-2 lg:col-span-3">
                        {b.cancellationReason && (
                          <div>
                            <div className="flex items-center justify-between gap-2">
                              <p className="text-xs font-semibold uppercase tracking-wider text-red-700">
                                Cancellation Reason
                              </p>
                              <button
                                type="button"
                                onClick={() => handleCopyText(b.cancellationReason!, 'reason')}
                                className="inline-flex items-center gap-1 rounded-lg border border-red-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-red-700 transition hover:bg-red-50"
                              >
                                <i className="fas fa-copy" aria-hidden="true" />
                                {copiedKey === 'reason' ? 'Copied!' : 'Copy Reason'}
                              </button>
                            </div>
                            <p className="mt-1 text-xs leading-relaxed text-slate-700">{b.cancellationReason}</p>
                          </div>
                        )}
                        {b.cancellationScreenshot && (
                          <div>
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <p className="text-xs font-semibold uppercase tracking-wider text-red-700">
                                Proof Screenshot
                              </p>
                              <div className="flex items-center gap-2">
                                <button
                                  type="button"
                                  onClick={() => handleCopyScreenshot(b.cancellationScreenshot!)}
                                  className="inline-flex items-center gap-1 rounded-lg border border-red-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-red-700 transition hover:bg-red-50"
                                >
                                  <i className="fas fa-copy" aria-hidden="true" />
                                  {copiedKey === 'screenshot' ? 'Copied!' : 'Copy'}
                                </button>
                                <a
                                  href={b.cancellationScreenshot}
                                  download={`booking-${b._id}-proof.png`}
                                  className="inline-flex items-center gap-1 rounded-lg bg-red-600 px-2.5 py-1 text-[11px] font-semibold text-white transition hover:bg-red-700"
                                >
                                  <i className="fas fa-download" aria-hidden="true" />
                                  Download
                                </a>
                              </div>
                            </div>
                            <div className="mt-2 overflow-hidden rounded-lg border border-red-200 bg-white">
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img
                                src={b.cancellationScreenshot}
                                alt="Cancellation proof screenshot"
                                className="max-h-56 w-auto object-contain"
                              />
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}

                {/* WhatsApp Send Options (always available in Details popup AND WhatsApp popup) */}
                <div className="space-y-4">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Send on WhatsApp to {b.patientName} ({b.phone})
                  </h3>

                  {/* Option 1: Appointment Details */}
                  <div className="rounded-xl border border-slate-200 bg-white p-4">
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                      <div>
                        <p className="text-sm font-semibold text-slate-800">1. Send Appointment Details</p>
                        <p className="mt-0.5 text-xs text-slate-500">
                          Sends booking ID, {cc.fullLabel} ({b.durationMins} min), {b.date} at {b.timeSlot}, and ₹{b.price} summary.
                        </p>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleCopyText(buildAppointmentMessageLines(b).join('\n'), 'opt1')}
                          className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
                        >
                          <i className="fas fa-copy" aria-hidden="true" />
                          {copiedKey === 'opt1' ? 'Copied!' : 'Copy Message'}
                        </button>
                        {appointmentHref && (
                          <a
                            href={appointmentHref}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs font-semibold text-emerald-700 transition hover:bg-emerald-100"
                          >
                            <i className="fab fa-whatsapp" aria-hidden="true" />
                            Send Appointment Details
                          </a>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Option 2: Meeting Link (Zoom / Google Meet / Any Video Link) */}
                  <div className="rounded-xl border border-emerald-200 bg-emerald-50/40 p-4">
                    <p className="text-sm font-semibold text-slate-800">2. Send Meeting Link</p>
                    <p className="mt-0.5 text-xs text-slate-500">
                      Paste your Google Meet, Zoom, or any video call link below to save it and send it with appointment details on WhatsApp.
                    </p>

                    <div className="mt-3 flex flex-col gap-2 sm:flex-row">
                      <input
                        type="url"
                        value={zoomInput}
                        onChange={(e) => {
                          setZoomInput(e.target.value);
                          setZoomError(null);
                          setZoomSavedNote(null);
                        }}
                        onPaste={(e) => {
                          const pasted = e.clipboardData.getData('text').trim();
                          if (/^https?:\/\//i.test(pasted)) {
                            window.setTimeout(() => {
                              saveMeetingLink(b, pasted);
                            }, 0);
                          }
                        }}
                        placeholder="https://meet.google.com/... or https://zoom.us/j/..."
                        className="flex-1 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-800 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                      />
                      {(zoomInput || b.meetingLink) && (
                        <button
                          type="button"
                          disabled={savingZoom}
                          onClick={() => {
                            setZoomInput('');
                            saveMeetingLink(b, '');
                          }}
                          className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
                        >
                          Clear
                        </button>
                      )}
                      <button
                        type="button"
                        disabled={savingZoom}
                        onClick={() => saveMeetingLink(b)}
                        className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
                      >
                        {savingZoom ? 'Saving…' : 'Save Link'}
                      </button>
                      {(zoomInput.trim() || b.meetingLink) && (
                        <button
                          type="button"
                          onClick={() =>
                            handleCopyText(
                              buildMeetingMessageLines(b, zoomInput.trim() || b.meetingLink || '').join('\n'),
                              'opt2',
                            )
                          }
                          className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
                        >
                          <i className="fas fa-copy" aria-hidden="true" />
                          {copiedKey === 'opt2' ? 'Copied!' : 'Copy Message'}
                        </button>
                      )}
                      <button
                        type="button"
                        disabled={savingZoom}
                        onClick={() => handleSaveAndSendMeeting(b)}
                        className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-emerald-700 disabled:opacity-50"
                      >
                        <i className="fab fa-whatsapp" aria-hidden="true" />
                        Send Meeting Link
                      </button>
                    </div>

                    {zoomError && <p className="mt-2 text-xs font-medium text-red-600">{zoomError}</p>}
                    {zoomSavedNote && <p className="mt-2 text-xs font-medium text-emerald-700">{zoomSavedNote}</p>}
                  </div>

                  {/* Option 3: Appointment Reminder (30m window) / Doctor Unavailable / Reschedule / Custom Message */}
                  {(() => {
                    const minsUntil = getMinutesUntilSlot(b, clock);
                    const isWithin30Mins = minsUntil !== null && minsUntil > 0 && minsUntil <= 30;
                    const isAfter5Mins = minsUntil !== null && minsUntil <= -5;
                    const hasPassed = minsUntil !== null && minsUntil <= 0;
                    const parsedNewDate = parseBookingDate(rescheduleDateIso);
                    const newDateLabel = parsedNewDate ? formatBookingDate(parsedNewDate) : b.date;
                    const bookedForRescheduleDate = bookings
                      .filter((item) => item.date === newDateLabel && item.status !== 'cancelled')
                      .map((item) => item.timeSlot);
                    const isRescheduleSlotTaken = bookedForRescheduleDate.includes(rescheduleTime);

                    let option3Lines: string[] = [];
                    if (waPreset === 'reminder') {
                      option3Lines = buildReminderMessageLines(b);
                    } else if (waPreset === 'unavailable') {
                      option3Lines = buildUnavailableMessageLines(b);
                    } else if (waPreset === 'reschedule') {
                      if (rescheduleConfirmed && rescheduleConfirmed.newBooking._id === b._id) {
                        option3Lines = buildRescheduleMessageLines(
                          { ...b, date: rescheduleConfirmed.prevDate, timeSlot: rescheduleConfirmed.prevTime },
                          rescheduleConfirmed.newBooking.date,
                          rescheduleConfirmed.newBooking.timeSlot,
                          rescheduleConfirmed.newBooking.meetingLink ?? '',
                          rescheduleConfirmed.newBooking._id,
                        );
                      } else {
                        option3Lines = buildRescheduleMessageLines(b, newDateLabel, rescheduleTime, rescheduleMeetingLink);
                      }
                    } else if (waPreset === 'noshow') {
                      option3Lines = buildNoShowCancelMessageLines(b, noshowReason);
                    } else {
                      option3Lines = buildCustomMessageLines(b, customWaText);
                    }

                    const option3Href = buildWhatsAppHref(b.phone, option3Lines);
                    const canSendOption3 =
                      Boolean(option3Href) &&
                      (waPreset === 'unavailable' ||
                        (waPreset === 'reschedule' && !isRescheduleSlotTaken) ||
                        (waPreset === 'reminder' && isWithin30Mins) ||
                        (waPreset === 'noshow' && (isAfter5Mins || b.status === 'cancelled') && noshowReason.trim().length > 0) ||
                        (waPreset === 'custom' && customWaText.trim().length > 0));

                    return (
                      <div className="rounded-xl border border-slate-200 bg-white p-4">
                        <div>
                          <p className="text-sm font-semibold text-slate-800">
                            3. Send Reminder / Reschedule / Custom Message
                          </p>
                          <p className="mt-0.5 text-xs text-slate-500">
                            Reminder enables 30 minutes before the slot. Doctor unavailable, reschedule &amp; custom messages work anytime.
                          </p>
                        </div>

                        <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-center">
                          <WhatsAppPresetDropdown
                            value={waPreset}
                            isWithin30Mins={isWithin30Mins}
                            onChange={(next) => {
                              setWaPreset(next);
                              setRescheduleError(null);
                              setRescheduleSavedNote(null);
                            }}
                          />

                          {waPreset === 'reschedule' ? (
                            <div className="flex flex-wrap items-center gap-2">
                              <button
                                type="button"
                                disabled={lockedRescheduled || isRescheduleSlotTaken || rescheduleSaving}
                                onClick={() => handleConfirmReschedule(b)}
                                className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-[#4a1a45] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#3a1336] disabled:cursor-not-allowed disabled:opacity-50"
                              >
                                <i className="fas fa-calendar-check" aria-hidden="true" />
                                {rescheduleSaving ? 'Confirming…' : 'Confirm Reschedule'}
                              </button>
                              {rescheduleConfirmed && rescheduleConfirmed.newBooking._id === b._id && option3Href ? (
                                <a
                                  href={option3Href}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-emerald-700"
                                >
                                  <i className="fab fa-whatsapp" aria-hidden="true" />
                                  Send on WhatsApp
                                </a>
                              ) : (
                                <button
                                  type="button"
                                  disabled
                                  title="Confirm reschedule first to generate the new Booking ID"
                                  className="inline-flex shrink-0 cursor-not-allowed items-center justify-center gap-1.5 rounded-xl bg-slate-200 px-4 py-2.5 text-xs font-semibold text-slate-500"
                                >
                                  <i className="fab fa-whatsapp" aria-hidden="true" />
                                  Send on WhatsApp
                                </button>
                              )}
                            </div>
                          ) : waPreset === 'noshow' ? (
                            <button
                              type="button"
                              disabled={!canSendOption3 || noshowSaving || noshowUploading}
                              onClick={() => handleNoShowCancelAndSend(b)}
                              className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-red-600 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                              <i className="fab fa-whatsapp" aria-hidden="true" />
                              {noshowSaving ? 'Cancelling…' : 'Mark Cancelled & Send'}
                            </button>
                          ) : canSendOption3 && option3Href ? (
                            <a
                              href={option3Href}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-emerald-700"
                            >
                              <i className="fab fa-whatsapp" aria-hidden="true" />
                              Send on WhatsApp
                            </a>
                          ) : (
                            <button
                              type="button"
                              disabled
                              className="inline-flex shrink-0 cursor-not-allowed items-center justify-center gap-1.5 rounded-xl bg-slate-200 px-4 py-2.5 text-xs font-semibold text-slate-500"
                            >
                              <i className="fab fa-whatsapp" aria-hidden="true" />
                              Send on WhatsApp
                            </button>
                          )}
                        </div>

                        {waPreset === 'reminder' && (
                          <p className={`mt-2.5 text-xs font-medium ${isWithin30Mins ? 'text-emerald-700' : 'text-amber-700'}`}>
                            {isWithin30Mins
                              ? `✓ Reminder enabled — slot starts in ${minsUntil} min.`
                              : hasPassed
                                ? 'Slot time has already passed. Choose Doctor Unavailable, Reschedule, or Custom Message.'
                                : 'Reminder will enable automatically 30 minutes before the scheduled slot.'}
                          </p>
                        )}

                        {waPreset === 'reschedule' && (
                          <div className="mt-3 space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-3.5">
                            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                              <div>
                                <label htmlFor="reschedule-date" className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                                  New Date
                                </label>
                                <input
                                  id="reschedule-date"
                                  type="date"
                                  value={rescheduleDateIso}
                                  onChange={(e) => {
                                    setRescheduleDateIso(e.target.value);
                                    setRescheduleError(null);
                                    setRescheduleSavedNote(null);
                                  }}
                                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 outline-none focus:border-emerald-500"
                                />
                              </div>
                              <div>
                                <label htmlFor="reschedule-time" className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                                  New Time Slot
                                </label>
                                <select
                                  id="reschedule-time"
                                  value={rescheduleTime}
                                  onChange={(e) => {
                                    setRescheduleTime(e.target.value);
                                    setRescheduleError(null);
                                    setRescheduleSavedNote(null);
                                  }}
                                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 outline-none focus:border-emerald-500"
                                >
                                  {SLOT_TIMES.map((slot) => {
                                    const taken = bookedForRescheduleDate.includes(slot);
                                    return (
                                      <option key={slot} value={slot} disabled={taken}>
                                        {slot}{taken ? ' — Already Booked' : ''}
                                      </option>
                                    );
                                  })}
                                </select>
                              </div>
                            </div>
                            {isRescheduleSlotTaken && (
                              <p className="text-xs font-medium text-red-600">
                                This time slot is already booked on {newDateLabel}. Please select an available slot.
                              </p>
                            )}
                            <div>
                              <label htmlFor="reschedule-meeting-link" className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                                New Meeting Link (Optional — leave empty to clear old link)
                              </label>
                              <input
                                id="reschedule-meeting-link"
                                type="url"
                                value={rescheduleMeetingLink}
                                onChange={(e) => {
                                  setRescheduleMeetingLink(e.target.value);
                                  setRescheduleError(null);
                                  setRescheduleSavedNote(null);
                                }}
                                placeholder="https://meet.google.com/... or leave empty to clear"
                                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-800 outline-none focus:border-emerald-500"
                              />
                            </div>
                            {rescheduleError && <p className="text-xs font-medium text-red-600">{rescheduleError}</p>}
                            {rescheduleSavedNote && <p className="text-xs font-medium text-emerald-700">✓ {rescheduleSavedNote}</p>}
                          </div>
                        )}

                        {waPreset === 'noshow' && (
                          <div className="mt-3 space-y-3 rounded-xl border border-red-200 bg-red-50/40 p-3.5">
                            <p className={`text-xs font-medium ${isAfter5Mins || b.status === 'cancelled' ? 'text-red-700' : 'text-amber-700'}`}>
                              {b.status === 'cancelled'
                                ? 'This booking is already Cancelled. You can update the reason/screenshot or resend WhatsApp.'
                                : isAfter5Mins
                                  ? `✓ Slot started ${Math.abs(minsUntil!)} min ago — eligible to mark Cancelled for no-show.`
                                  : 'No-show cancel enables 5 minutes after the scheduled slot start time.'}
                            </p>

                            <div>
                              <label htmlFor="noshow-reason" className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                                Cancellation Reason
                              </label>
                              <textarea
                                id="noshow-reason"
                                rows={2}
                                value={noshowReason}
                                onChange={(e) => {
                                  setNoshowReason(e.target.value);
                                  setNoshowError(null);
                                }}
                                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-800 outline-none focus:border-red-400"
                              />
                            </div>

                            <div className="flex flex-wrap items-center gap-3">
                              <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50">
                                <i className="fas fa-upload" aria-hidden="true" />
                                {noshowUploading ? 'Uploading…' : 'Upload Proof Screenshot'}
                                <input
                                  type="file"
                                  accept="image/png,image/jpeg,image/webp"
                                  onChange={handleNoShowScreenshotUpload}
                                  disabled={noshowUploading}
                                  className="hidden"
                                />
                              </label>
                              {noshowScreenshot && (
                                <button
                                  type="button"
                                  onClick={() => setNoshowScreenshot('')}
                                  className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50"
                                >
                                  Remove Screenshot
                                </button>
                              )}
                            </div>

                            {noshowScreenshot && (
                              <div className="overflow-hidden rounded-lg border border-slate-200 bg-white p-2">
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img src={noshowScreenshot} alt="Uploaded proof preview" className="max-h-40 w-auto object-contain" />
                              </div>
                            )}

                            {noshowError && <p className="text-xs font-medium text-red-600">{noshowError}</p>}
                          </div>
                        )}

                        {waPreset === 'custom' && (
                          <div className="mt-3">
                            <textarea
                              rows={3}
                              value={customWaText}
                              onChange={(e) => setCustomWaText(e.target.value)}
                              placeholder={`Write your custom message for ${b.patientName}... (Appointment details will be included automatically)`}
                              className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-800 outline-none focus:border-emerald-500 focus:bg-white focus:ring-2 focus:ring-emerald-100"
                            />
                          </div>
                        )}

                        {/* Live Message Preview */}
                        <div className="mt-3 rounded-lg border border-slate-100 bg-slate-50 p-3">
                          <div className="mb-1.5 flex items-center justify-between gap-2">
                            <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                              Message Preview
                            </p>
                            <button
                              type="button"
                              onClick={() => handleCopyText(option3Lines.join('\n'), 'opt3')}
                              className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 transition hover:bg-slate-100"
                            >
                              <i className="fas fa-copy" aria-hidden="true" />
                              {copiedKey === 'opt3' ? 'Copied!' : 'Copy Message'}
                            </button>
                          </div>
                          <pre className="whitespace-pre-wrap font-sans text-xs leading-relaxed text-slate-700">
                            {option3Lines.join('\n')}
                          </pre>
                        </div>
                      </div>
                    );
                  })()}
                </div>
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
}
