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
  paymentMethod: string;
  status: 'pending' | 'confirmed' | 'cancelled' | 'completed';
  createdAt: string;
};

const STATUS_OPTIONS: Booking['status'][] = ['pending', 'confirmed', 'cancelled', 'completed'];

const STATUS_CONFIG: Record<Booking['status'], { label: string; bg: string; text: string; dot: string }> = {
  pending: { label: 'Pending', bg: 'bg-amber-50', text: 'text-amber-700', dot: 'bg-amber-400' },
  confirmed: { label: 'Confirmed', bg: 'bg-emerald-50', text: 'text-emerald-700', dot: 'bg-emerald-400' },
  cancelled: { label: 'Cancelled', bg: 'bg-red-50', text: 'text-red-700', dot: 'bg-red-400' },
  completed: { label: 'Completed', bg: 'bg-slate-100', text: 'text-slate-600', dot: 'bg-slate-400' },
};

const CONSULT_CONFIG: Record<string, { label: string; bg: string; text: string }> = {
  quick: { label: 'Quick', bg: 'bg-violet-50', text: 'text-violet-700' },
  detailed: { label: 'Detailed', bg: 'bg-blue-50', text: 'text-blue-700' },
};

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
  const [busyId, setBusyId] = useState<string | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);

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

  async function deleteBooking(id: string) {
    if (!confirm('Delete this booking? This cannot be undone.')) return;
    setBusyId(id);
    try {
      const res = await fetch(`/api/bookings/${id}`, { method: 'DELETE' });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Failed to delete booking');
      setBookings((prev) => prev.filter((b) => b._id !== id));
      if (expandedId === id) setExpandedId(null);
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Failed to delete booking');
    } finally {
      setBusyId(null);
    }
  }

  const stats = {
    total: bookings.length,
    pending: bookings.filter(b => b.status === 'pending').length,
    confirmed: bookings.filter(b => b.status === 'confirmed').length,
    completed: bookings.filter(b => b.status === 'completed').length,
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
            onClick={() => setStatusFilter(s)}
            className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${statusFilter === s
              ? 'bg-rose-600 text-white shadow'
              : 'bg-white text-slate-500 border border-slate-200 hover:bg-slate-50'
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
            {statusFilter ? `No bookings with status "${statusFilter}"` : "No bookings yet. They&apos;ll appear here once patients book."}
          </p>
        </div>
      )}

      {/* Bookings List */}
      {!loading && !error && bookings.length > 0 && (
        <div className="space-y-3">
          {bookings.map((b) => {
            const sc = STATUS_CONFIG[b.status];
            const cc = CONSULT_CONFIG[b.consultationType] ?? CONSULT_CONFIG.quick;
            const isExpanded = expandedId === b._id;
            const isBusy = busyId === b._id;

            return (
              <div
                key={b._id}
                className={`overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm transition-all ${isBusy ? 'opacity-60' : ''}`}
              >
                {/* Row */}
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
                      onClick={() => setExpandedId(isExpanded ? null : b._id)}
                      className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 transition hover:bg-slate-50"
                    >
                      {isExpanded ? 'Hide' : 'Details'}
                    </button>
                    <button
                      onClick={() => deleteBooking(b._id)}
                      disabled={isBusy}
                      className="rounded-lg border border-red-100 bg-red-50 px-3 py-1.5 text-xs font-medium text-red-600 transition hover:bg-red-100 disabled:opacity-50"
                    >
                      Delete
                    </button>
                  </div>
                </div>

                {/* Expanded Details */}
                {isExpanded && (
                  <div className="border-t border-slate-100 bg-slate-50 px-5 py-4">
                    <div className="grid grid-cols-1 gap-4 text-sm sm:grid-cols-2 lg:grid-cols-3">
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Payment</p>
                        <p className="mt-1 capitalize text-slate-700">{b.paymentMethod}</p>
                      </div>
                      {b.email && (
                        <div>
                          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Email</p>
                        <p className="mt-1 break-all text-slate-700">{b.email}</p>
                        </div>
                      )}
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Booked On</p>
                        <p className="mt-1 text-slate-700">{new Date(b.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</p>
                      </div>
                      <div className="sm:col-span-2 lg:col-span-3">
                        <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Reason for Consultation</p>
                        <p className="mt-1 break-words whitespace-pre-wrap text-slate-700">{b.reason}</p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
