'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { formatBookingDate, getBookingClock, getSlotMinutes, hasBookingSlotPassed } from '@/lib/bookingDate';

type ConsultType = 'quick' | 'detailed';
type PatientType = 'new' | 'existing';

const STEP_LABELS = ['Consultation', 'Date & Time', 'Your Details', 'Payment', 'Confirmed'];
const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const TIMES = ['10:00 AM', '10:30 AM', '11:00 AM', '11:30 AM', '12:00 PM', '4:00 PM', '4:30 PM', '5:00 PM', '5:30 PM'];
const MONTH_LABEL = new Intl.DateTimeFormat('en-IN', { month: 'long', year: 'numeric', timeZone: 'UTC' });
const DATE_LABEL = new Intl.DateTimeFormat('en-IN', { dateStyle: 'full', timeZone: 'UTC' });

const CONSULT_OPTIONS: { type: ConsultType; price: number; mins: number }[] = [
  { type: 'quick', price: 1000, mins: 15 },
  { type: 'detailed', price: 1500, mins: 30 },
];

const CONSULT_HIGHLIGHTS = [
  'Pregnancy & Antenatal Care',
  'PCOS & Hormonal Guidance',
  'Fertility & Gynae Support',
  'Report Review & E-Prescription',
];

const TRUST_PILLARS = [
  { icon: 'fa-comments', label: 'Expert Advice' },
  { icon: 'fa-heart-pulse', label: 'Tailored Care' },
  { icon: 'fa-file-medical', label: 'Instant E-Rx' },
  { icon: 'fa-shield-halved', label: 'Confidential & Secure' },
];

function hasAtLeastTwoWords(value: string) {
  return value.trim().split(/\s+/).filter(Boolean).length >= 2;
}

export default function BookingWizard() {
  const [step, setStep] = useState(1);
  const [type, setType] = useState<ConsultType | null>(null);
  const [date, setDate] = useState<Date | null>(null);
  const [month, setMonth] = useState<Date | null>(null);
  const [clock, setClock] = useState(() => getBookingClock());
  const [time, setTime] = useState<string | null>(null);
  const [patientType, setPatientType] = useState<PatientType>('new');
  const [name, setName] = useState('');
  const [age, setAge] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [reason, setReason] = useState('');
  const [reasonError, setReasonError] = useState<string | null>(null);
  const reasonRef = useRef<HTMLTextAreaElement | null>(null);

  const [errors, setErrors] = useState<Record<number, string>>({});
  const [bookedSlots, setBookedSlots] = useState<string[]>([]);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [slotsError, setSlotsError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [bookingId, setBookingId] = useState<string | null>(null);
  const [confirmSummary, setConfirmSummary] = useState<string>('');

  const consult = useMemo(() => CONSULT_OPTIONS.find((c) => c.type === type) ?? null, [type]);
  const dateLabel = date ? formatBookingDate(date) : '';
  const displayedMonth = month ?? date ?? clock.day;
  const year = displayedMonth.getUTCFullYear();
  const monthIndex = displayedMonth.getUTCMonth();
  const firstDay = new Date(Date.UTC(year, monthIndex, 1));
  const daysInMonth = new Date(Date.UTC(year, monthIndex + 1, 0)).getUTCDate();
  const currentMonth = new Date(Date.UTC(clock.day.getUTCFullYear(), clock.day.getUTCMonth(), 1));

  useEffect(() => {
    if (step !== 2) return;
    const timer = window.setInterval(() => setClock(getBookingClock()), 15_000);
    return () => window.clearInterval(timer);
  }, [step]);

  useEffect(() => {
    if (step !== 2 || !dateLabel) {
      setBookedSlots([]);
      setSlotsError(null);
      setLoadingSlots(false);
      return;
    }

    const controller = new AbortController();
    setLoadingSlots(true);
    setSlotsError(null);

    fetch(`/api/bookings/availability?date=${encodeURIComponent(dateLabel)}`, {
      signal: controller.signal,
      cache: 'no-store',
    })
      .then(async (res) => {
        const json = await res.json();
        if (!res.ok) throw new Error(json.error || 'Failed to load available slots');
        const booked: string[] = Array.isArray(json.bookedSlots) ? json.bookedSlots : [];
        setBookedSlots(booked);
        setTime((prev) => (prev && booked.includes(prev) ? null : prev));
      })
      .catch((err: unknown) => {
        if (err instanceof DOMException && err.name === 'AbortError') return;
        setBookedSlots([]);
        setSlotsError('Unable to check slot availability right now. Please try again.');
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoadingSlots(false);
      });

    return () => controller.abort();
  }, [step, dateLabel]);

  function setError(n: number, msg: string | null) {
    setErrors((prev) => {
      const next = { ...prev };
      if (msg) next[n] = msg;
      else delete next[n];
      return next;
    });
  }

  function goBack() {
    if (step > 1 && step < 5) setStep(step - 1);
  }

  async function goNext() {
    if (step === 1) {
      if (!type) return setError(1, 'Please select a consultation type to continue.');
      setError(1, null);
      setClock(getBookingClock());
      setStep(2);
      return;
    }

    if (step === 2) {
      if (!date || !time) return setError(2, 'Please select a date and an available time slot.');
      const minutes = getSlotMinutes(time);
      const currentClock = getBookingClock();
      if (minutes === null || hasBookingSlotPassed(date, minutes, currentClock)) {
        setClock(currentClock);
        setTime(null);
        return setError(2, 'That time has passed. Please select another date or time.');
      }
      setError(2, null);
      setStep(3);
      return;
    }

    if (step === 3) {
      const reasonValid = hasAtLeastTwoWords(reason);
      if (!reasonValid) {
        setReasonError('Please enter at least 2 words for your consultation reason.');
      } else {
        setReasonError(null);
      }

      if (!name.trim() || !age.trim() || !phone.trim()) {
        return setError(3, 'Please fill Name, Age, WhatsApp Mobile Number and Reason.');
      }
      if (!reasonValid) {
        setError(3, null);
        reasonRef.current?.focus();
        return;
      }
      setError(3, null);
      setStep(4);
      return;
    }

    if (step === 4) {
      setError(4, null);
      if (!consult || !date || !time) return;

      setSubmitting(true);
      try {
        const res = await fetch('/api/bookings', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            consultationType: consult.type,
            price: consult.price,
            durationMins: consult.mins,
            date: dateLabel,
            timeSlot: time,
            patientName: name.trim(),
            age: Number(age),
            phone: phone.trim(),
            email: email.trim() || undefined,
            patientType,
            reason: reason.trim(),
          }),
        });
        const json = await res.json();
        if (!res.ok) {
          if (res.status === 409) {
            setTime(null);
            setError(2, json.error || 'This time slot is already booked. Please choose another slot.');
            setStep(2);
            setSubmitting(false);
            return;
          }
          setError(4, json.error || 'Something went wrong. Please try again.');
          setSubmitting(false);
          return;
        }
        const typeLabel = consult.type === 'quick' ? 'Quick Consult (15 min)' : 'Detailed Consult (30 min)';
        setBookingId(json.booking._id);
        setConfirmSummary(`${typeLabel} • ${dateLabel}, ${time} • ₹${consult.price}`);
        setStep(5);
      } catch {
        setError(4, 'Could not reach the server. Please try again.');
      } finally {
        setSubmitting(false);
      }
      return;
    }

    if (step === 5) {
      setType(null);
      setDate(null);
      setMonth(null);
      setTime(null);
      setPatientType('new');
      setName('');
      setAge('');
      setPhone('');
      setEmail('');
      setReason('');

      setBookingId(null);
      setConfirmSummary('');
      setErrors({});
      setStep(1);
    }
  }

  const nextLabel =
    step === 4 ? `Confirm Booking (₹${consult?.price ?? 0})` : step === 5 ? 'Book Another Consultation' : 'Continue';

  const durationDisplay = consult ? `${consult.mins}` : '15';
  const durationSub = consult ? 'Minutes' : '–30 Min';
  const handAngle = consult?.type === 'detailed' ? 90 : 32;

  return (
    <section className="book-section" id="book-consultation" aria-labelledby="book-consultation-title">
      <div className="book-bg-deco" aria-hidden="true">
        <span className="book-ring book-ring--tl" />
        <span className="book-ring book-ring--tr" />
        <span className="book-ring book-ring--bl" />
        <span className="book-ring book-ring--br" />
      </div>

      <div className="book-shell">
        {/* Left: Editorial Showcase inspired by consultation card design */}
        <div className="book-showcase">
          <div className="book-brand-pill">
            <span className="book-brand-dot" aria-hidden="true" />
            <span>Consult Dr. Divya Online</span>
          </div>

          <h2 id="book-consultation-title" className="book-showcase-title">
            <span className="book-title-light">BOOK YOUR</span>
            <strong className="book-title-bold">ONLINE</strong>
            <span className="book-title-light">CONSULTATION</span>
          </h2>

          {/* Signature Gradient Pill + Stopwatch Duration Dial */}
          <div className="book-timer-banner">
            <div className="book-timer-copy">
              Get expert gynaecology, pregnancy &amp; fertility advice tailored to your health — from the comfort of home.
            </div>

            <div className="book-timer-dial-group" aria-hidden="true">
              <div className="book-stopwatch">
                <span className="book-stopwatch-crown" />
                <span className="book-stopwatch-lug book-stopwatch-lug--l" />
                <span className="book-stopwatch-lug book-stopwatch-lug--r" />
                <svg viewBox="0 0 100 100" className="book-stopwatch-svg">
                  <defs>
                    <linearGradient id="bookDialSweep" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#7e3878" stopOpacity="0.38" />
                      <stop offset="100%" stopColor="#edc9d8" stopOpacity="0.06" />
                    </linearGradient>
                  </defs>
                  <circle cx="50" cy="50" r="44" fill="#ffffff" stroke="#7e3878" strokeWidth="6" />
                  <path
                    d={
                      consult?.type === 'detailed'
                        ? 'M50 50 L50 12 A38 38 0 0 1 88 50 Z'
                        : 'M50 50 L50 12 A38 38 0 0 1 72 19 Z'
                    }
                    fill="url(#bookDialSweep)"
                  />
                  {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg) => (
                    <line
                      key={deg}
                      x1="50"
                      y1="12"
                      x2="50"
                      y2={deg % 90 === 0 ? '20' : '17'}
                      stroke="#4a1a45"
                      strokeWidth={deg % 90 === 0 ? '2.4' : '1.4'}
                      strokeLinecap="round"
                      transform={`rotate(${deg} 50 50)`}
                      opacity={deg % 90 === 0 ? '0.85' : '0.4'}
                    />
                  ))}
                  <line
                    x1="50"
                    y1="54"
                    x2="50"
                    y2="20"
                    stroke="#7e3878"
                    strokeWidth="2.8"
                    strokeLinecap="round"
                    style={{
                      transformOrigin: '50px 50px',
                      transform: `rotate(${handAngle}deg)`,
                      transition: 'transform 0.45s cubic-bezier(0.22, 1, 0.36, 1)',
                    }}
                  />
                  <circle cx="50" cy="50" r="3.6" fill="#4a1a45" />
                </svg>
              </div>
              <div className="book-timer-readout">
                <strong>{durationDisplay}</strong>
                <span>{durationSub}</span>
              </div>
            </div>
          </div>

          {/* 2x2 Checkmark Highlights */}
          <ul className="book-highlights" role="list">
            {CONSULT_HIGHLIGHTS.map((item) => (
              <li key={item}>
                <span className="book-check-badge" aria-hidden="true">
                  <i className="fas fa-check" />
                </span>
                <span>{item}</span>
              </li>
            ))}
          </ul>

          {/* 4 Circular Trust Icons */}
          <div className="book-pillars">
            {TRUST_PILLARS.map((pillar) => (
              <div key={pillar.label} className="book-pillar">
                <span className="book-pillar-icon" aria-hidden="true">
                  <i className={`fas ${pillar.icon}`} />
                </span>
                <span className="book-pillar-label">{pillar.label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Right: Interactive 5-Step Booking Wizard (all functionality preserved) */}
        <div className="book-widget">
          <div className="widget-header">
            <div className="widget-header-top">
              <div>
                <p className="widget-kicker">Quick 5-Step Booking</p>
                <h3>Reserve Your Video Slot</h3>
              </div>
              <span className="widget-time-chip">
                <i className="far fa-clock" aria-hidden="true" /> Takes &lt; 2 mins
              </span>
            </div>
          </div>

          <div className="stepper">
            <div
              className="stepper-progress"
              style={{ width: `calc((100% - 112px) * ${(step - 1) / 4})` }}
              aria-hidden="true"
            />
            {STEP_LABELS.map((label, i) => {
              const n = i + 1;
              return (
                <div key={label} className={'step-node' + (n === step ? ' active' : '') + (n < step ? ' done' : '')}>
                  <div className="step-circle">{n < step ? '✓' : n}</div>
                  <div className="step-label">{label}</div>
                </div>
              );
            })}
          </div>
          <div className="progress-mobile">
            <div className="progress-track">
              <div className="progress-fill" style={{ width: `${((step - 1) / 4) * 100}%` }} />
            </div>
            <div className="progress-text">
              Step {step} of 5 — {STEP_LABELS[step - 1]}
            </div>
          </div>

          {step === 1 && (
            <div className="panel step-panel" id="step-1">
              <h2>Choose consultation type</h2>
              <div className="sub">Select the option that fits your need.</div>
              <div className="consult-cards">
                <div
                  role="button"
                  tabIndex={0}
                  className={'consult-card' + (type === 'quick' ? ' selected' : '')}
                  onClick={() => {
                    setType('quick');
                    setError(1, null);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setType('quick');
                      setError(1, null);
                    }
                  }}
                >
                  <div className="check">&#10003;</div>
                  <div className="tag">Quick Consult</div>
                  <div className="price">&#8377;1000 <span>/ 15 min</span></div>
                  <ul>
                    <li>Follow-up or minor concern</li>
                    <li>Video call with Dr. Divya</li>
                    <li>E-prescription after call</li>
                  </ul>
                </div>
                <div
                  role="button"
                  tabIndex={0}
                  className={'consult-card' + (type === 'detailed' ? ' selected' : '')}
                  onClick={() => {
                    setType('detailed');
                    setError(1, null);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setType('detailed');
                      setError(1, null);
                    }
                  }}
                >
                  <div className="check">&#10003;</div>
                  <div className="tag">Detailed Consult</div>
                  <div className="price">&#8377;1500 <span>/ 30 min</span></div>
                  <ul>
                    <li>New patient or detailed history</li>
                    <li>Pregnancy / fertility discussion</li>
                    <li>Report review + E-prescription</li>
                  </ul>
                </div>
              </div>
              {errors[1] && <div className="error" style={{ display: 'block' }}>{errors[1]}</div>}
            </div>
          )}

          {step === 2 && (
            <div className="panel step-panel" id="step-2">
              <h2>Pick date &amp; time</h2>
              <div className="sub">All times shown are IST.</div>
              <div className="booking-schedule">
                <div className="booking-calendar" role="group" aria-label="Select a consultation date">
                  <div className="calendar-header">
                    <button
                      type="button"
                      className="calendar-nav"
                      aria-label="Previous month"
                      disabled={firstDay <= currentMonth}
                      onClick={() => setMonth(new Date(Date.UTC(year, monthIndex - 1, 1)))}
                    >
                      <span aria-hidden="true">&lsaquo;</span>
                    </button>
                    <h3 aria-live="polite">{MONTH_LABEL.format(firstDay)}</h3>
                    <button
                      type="button"
                      className="calendar-nav"
                      aria-label="Next month"
                      onClick={() => setMonth(new Date(Date.UTC(year, monthIndex + 1, 1)))}
                    >
                      <span aria-hidden="true">&rsaquo;</span>
                    </button>
                  </div>
                  <div className="calendar-grid">
                    {DAYS.map((day) => <span key={day} className="calendar-weekday">{day}</span>)}
                    {Array.from({ length: firstDay.getUTCDay() }, (_, index) => <span key={`blank-${index}`} />)}
                    {Array.from({ length: daysInMonth }, (_, index) => {
                      const day = new Date(Date.UTC(year, monthIndex, index + 1));
                      return (
                        <button
                          key={day.toISOString()}
                          type="button"
                          className="calendar-day"
                          aria-label={DATE_LABEL.format(day)}
                          aria-current={day.getTime() === clock.day.getTime() ? 'date' : undefined}
                          aria-pressed={day.getTime() === date?.getTime()}
                          disabled={day < clock.day}
                          onClick={() => {
                            if (day.getTime() === date?.getTime()) return;
                            setDate(day);
                            setTime(null);
                            setError(2, null);
                          }}
                        >
                          {index + 1}
                        </button>
                      );
                    })}
                  </div>
                </div>
                <div className="booking-times">
                  <h3>Time slots</h3>
                  {!date && <p className="hint">Select a date to see available slots.</p>}
                  {date && (
                    <>
                      <p className="hint">{DATE_LABEL.format(date)}</p>
                      {loadingSlots && <p className="hint">Checking available slots...</p>}
                      {!loadingSlots && slotsError && (
                        <div className="error" style={{ display: 'block' }}>{slotsError}</div>
                      )}
                      {!loadingSlots && !slotsError && (
                        <div className="slot-grid">
                          {TIMES.map((slotTime) => {
                            const minutes = getSlotMinutes(slotTime);
                            const isBooked = bookedSlots.includes(slotTime);
                            const disabled = isBooked || minutes === null || hasBookingSlotPassed(date, minutes, clock);
                            return (
                              <button
                                key={slotTime}
                                type="button"
                                className="slot"
                                disabled={disabled}
                                aria-pressed={!disabled && time === slotTime}
                                onClick={() => {
                                  setTime(slotTime);
                                  setError(2, null);
                                }}
                              >
                                {slotTime}
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </>
                  )}
                </div>
              </div>
              {errors[2] && <div className="error" style={{ display: 'block' }}>{errors[2]}</div>}
            </div>
          )}

          {step === 3 && (
            <div className="panel step-panel" id="step-3">
              <h2>Your details</h2>
              <div className="sub">We&apos;ll use this to confirm your booking and send the video link.</div>
              <div className="form-grid">
                <div className="field">
                  <label htmlFor="pName">Full Name*</label>
                  <input id="pName" type="text" placeholder="e.g. Priya Sharma" value={name} onChange={(e) => setName(e.target.value)} />
                </div>
                <div className="field">
                  <label htmlFor="pAge">Age*</label>
                  <input id="pAge" type="number" min={1} placeholder="e.g. 28" value={age} onChange={(e) => setAge(e.target.value)} />
                </div>
                <div className="field">
                  <label htmlFor="pPhone">WhatsApp Mobile Number*</label>
                  <input id="pPhone" type="tel" placeholder="10-digit WhatsApp number" value={phone} onChange={(e) => setPhone(e.target.value)} />
                </div>
                <div className="field">
                  <label htmlFor="pEmail">Email (optional)</label>
                  <input id="pEmail" type="email" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} />
                </div>
                <div className="field full">
                  <label>Are you a</label>
                  <div className="toggle-row">
                    <div
                      className={'toggle-opt' + (patientType === 'new' ? ' selected' : '')}
                      onClick={() => setPatientType('new')}
                    >
                      New Patient
                    </div>
                    <div
                      className={'toggle-opt' + (patientType === 'existing' ? ' selected' : '')}
                      onClick={() => setPatientType('existing')}
                    >
                      Existing Patient
                    </div>
                  </div>
                </div>
                <div className="field full">
                  <label htmlFor="pReason">Reason for consultation*</label>
                  <textarea
                    ref={reasonRef}
                    id="pReason"
                    rows={3}
                    className={reasonError ? 'input-error' : undefined}
                    aria-invalid={Boolean(reasonError)}
                    placeholder="Briefly describe your concern (at least 2 words)..."
                    value={reason}
                    onChange={(e) => {
                      const val = e.target.value;
                      setReason(val);
                      if (reasonError && hasAtLeastTwoWords(val)) {
                        setReasonError(null);
                      }
                    }}
                  />
                  {reasonError && (
                    <span className="field-error" role="alert">{reasonError}</span>
                  )}
                </div>
              </div>
              {errors[3] && <div className="error" style={{ display: 'block' }}>{errors[3]}</div>}
            </div>
          )}

          {step === 4 && (
            <div className="panel step-panel" id="step-4">
              <h2>Review &amp; pay</h2>
              <div className="sub">Confirm your details before payment.</div>
              <div className="summary-card">
                <div className="summary-row">
                  <span className="label">Consultation</span>
                  <span>{consult?.type === 'quick' ? 'Quick Consult (15 min)' : 'Detailed Consult (30 min)'}</span>
                </div>
                <div className="summary-row">
                  <span className="label">Date &amp; Time</span>
                  <span>{dateLabel}, {time}</span>
                </div>
                <div className="summary-row">
                  <span className="label">Patient</span>
                  <span>{name} ({age} yrs)</span>
                </div>
                <div className="summary-row">
                  <span className="label">WhatsApp Number</span>
                  <span>{phone}</span>
                </div>
                <div className="summary-row total">
                  <span className="label">Total Payable</span>
                  <span>&#8377;{consult?.price}</span>
                </div>
              </div>

              {errors[4] && <div className="error" style={{ display: 'block' }}>{errors[4]}</div>}
            </div>
          )}

          {step === 5 && (
            <div className="panel step-panel" id="step-5">
              <div className="confirm-wrap">
                <div className="confirm-icon">&#10003;</div>
                <h2>Booking Confirmed!</h2>
                <div className="bid">Booking ID: <b>{bookingId}</b></div>
                <div className="confirm-note">{confirmSummary}</div>
                <div className="confirm-note">📲 Your video call link and reminder will be sent on WhatsApp &amp; Email 10 minutes before your slot.</div>
              </div>
            </div>
          )}

          <div className="panel-footer">
            <button type="button" className="btn btn-ghost" style={{ visibility: step === 1 || step === 5 ? 'hidden' : 'visible' }} onClick={goBack}>
              &larr; Back
            </button>
            <button type="button" className="btn btn-primary" onClick={goNext} disabled={submitting}>
              {submitting ? 'Processing booking...' : nextLabel}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
