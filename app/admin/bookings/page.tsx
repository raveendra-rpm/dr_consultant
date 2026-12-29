'use client';

import { useEffect, useState, useCallback } from 'react';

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
  paymentMethod?: string;
  status: 'pending' | 'confirmed' | 'cancelled' | 'completed';
  createdAt: string;
};

type ModalState = {
  bookingId: string;
  mode: 'details' | 'whatsapp';
} | null;

const PAGE_SIZE = 15;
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

  lines.push('', 'For any questions, please reply to this message.', '— *Dr. Divya Singh Clinic*');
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
    '— *Dr. Divya Singh Clinic*',
  ];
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
  const [currentPage, setCurrentPage] = useState(1);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [modalState, setModalState] = useState<ModalState>(null);
  const [zoomInput, setZoomInput] = useState('');
  const [savingZoom, setSavingZoom] = useState(false);
  const [zoomError, setZoomError] = useState<string | null>(null);
  const [zoomSavedNote, setZoomSavedNote] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const qs = statusFilter ? `?status=${statusFilter}` : '';
      const res = await fetch(`/api/bookings${qs}`);
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Failed to load bookings');
      setBookings(json.bookings);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load bookings');
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => { load(); }, [load]);

  const activeBooking = modalState ? bookings.find((b) => b._id === modalState.bookingId) ?? null : null;

  useEffect(() => {
    if (!modalState) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') setModalState(null);
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [modalState]);

  function openModal(booking: Booking, mode: 'details' | 'whatsapp') {
    setZoomInput(booking.meetingLink ?? '');
    setZoomError(null);
    setZoomSavedNote(null);
    setModalState({ bookingId: booking._id, mode });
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

  async function saveMeetingLink(booking: Booking): Promise<Booking | null> {
    const trimmed = zoomInput.trim();
    if (!trimmed) {
      setZoomError('Please enter a meeting link first.');
      return null;
    }
    if (!/^https?:\/\//i.test(trimmed)) {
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
      setZoomSavedNote('Meeting link saved.');
      return json.booking as Booking;
    } catch (err) {
      setZoomError(err instanceof Error ? err.message : 'Failed to save meeting link');
      return null;
    } finally {
      setSavingZoom(false);
    }
  }

  async function handleSaveAndSendMeeting(booking: Booking) {
    const updated = await saveMeetingLink(booking);
    if (!updated) return;
    const href = buildWhatsAppHref(updated.phone, buildMeetingMessageLines(updated, zoomInput.trim()));
    if (!href) {
      setZoomError('Patient phone number is invalid for WhatsApp.');
      return;
    }
    window.open(href, '_blank', 'noopener,noreferrer');
  }

  const totalPages = Math.max(1, Math.ceil(bookings.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const startIndex = (safePage - 1) * PAGE_SIZE;
  const paginatedBookings = bookings.slice(startIndex, startIndex + PAGE_SIZE);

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
            onClick={load}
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

      {/* Filter Bar */}
      <div className="mb-5 flex flex-wrap items-center gap-2">
        {['', ...STATUS_OPTIONS].map((s) => (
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

      {!loading && !error && bookings.length === 0 && (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-white py-24 text-center">
          <span className="text-5xl">🗓️</span>
          <p className="mt-4 text-base font-semibold text-slate-700">No bookings found</p>
          <p className="mt-1 text-sm text-slate-400">
            {statusFilter ? `No bookings with status "${statusFilter}"` : "No bookings yet. They'll appear here once patients book."}
          </p>
        </div>
      )}

      {/* Bookings List */}
      {!loading && !error && bookings.length > 0 && (
        <>
          <div className="space-y-3">
            {paginatedBookings.map((b) => {
            const sc = STATUS_CONFIG[b.status];
            const cc = CONSULT_CONFIG[b.consultationType] ?? CONSULT_CONFIG.quick;
            const isBusy = busyId === b._id;

            return (
              <div
                key={b._id}
                className={`overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm transition-all ${isBusy ? 'opacity-60' : ''}`}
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

                  {/* Status dropdown */}
                  <div>
                    <div className={`inline-flex max-w-full items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${sc.bg} ${sc.text}`}>
                      <span className={`h-1.5 w-1.5 rounded-full ${sc.dot}`} />
                      <select
                        value={b.status}
                        aria-label="Booking status"
                        disabled={isBusy}
                        onChange={(e) => updateStatus(b._id, e.target.value as Booking['status'])}
                        className={`cursor-pointer bg-transparent font-semibold outline-none ${sc.text}`}
                      >
                        {STATUS_OPTIONS.map((s) => (
                          <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>
                        ))}
                      </select>
                    </div>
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
              –<span className="font-semibold text-slate-700">{Math.min(startIndex + PAGE_SIZE, bookings.length)}</span> of{' '}
              <span className="font-semibold text-slate-700">{bookings.length}</span> bookings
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
        const sc = STATUS_CONFIG[b.status];
        const cc = CONSULT_CONFIG[b.consultationType] ?? CONSULT_CONFIG.quick;
        const appointmentHref = buildWhatsAppHref(b.phone, buildAppointmentMessageLines(b));
        const isDetailsMode = modalState.mode === 'details';

        return (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
            role="dialog"
            aria-modal="true"
            aria-labelledby="booking-modal-title"
            onClick={() => setModalState(null)}
          >
            <div
              className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Modal Header */}
              <div className="flex items-start justify-between gap-4 border-b border-slate-100 px-6 py-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 id="booking-modal-title" className="text-lg font-bold text-slate-800">
                      {isDetailsMode ? 'Booking Details' : 'Send WhatsApp Message'}
                    </h2>
                    <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${cc.bg} ${cc.text}`}>
                      {cc.fullLabel}
                    </span>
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

              <div className="space-y-6 p-6">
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
                  <div className="grid grid-cols-1 gap-4 rounded-xl border border-slate-100 bg-slate-50 p-4 text-sm sm:grid-cols-2">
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
                      <div className={`mt-1 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${sc.bg} ${sc.text}`}>
                        <span className={`h-1.5 w-1.5 rounded-full ${sc.dot}`} />
                        <select
                          value={b.status}
                          aria-label="Booking status in popup"
                          disabled={busyId === b._id}
                          onChange={(e) => updateStatus(b._id, e.target.value as Booking['status'])}
                          className={`cursor-pointer bg-transparent font-semibold outline-none ${sc.text}`}
                        >
                          {STATUS_OPTIONS.map((s) => (
                            <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>
                          ))}
                        </select>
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
                    <div className="sm:col-span-2">
                      <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Reason for Consultation</p>
                      <p className="mt-1 break-words whitespace-pre-wrap text-slate-700">{b.reason}</p>
                    </div>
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
                        placeholder="https://meet.google.com/... or https://zoom.us/j/..."
                        className="flex-1 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-800 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                      />
                      <button
                        type="button"
                        disabled={savingZoom}
                        onClick={() => saveMeetingLink(b)}
                        className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
                      >
                        {savingZoom ? 'Saving…' : 'Save Link'}
                      </button>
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
                </div>
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
}
