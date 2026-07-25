'use client';

import { useMemo, useState } from 'react';

type ConsultType = 'quick' | 'detailed';
type PatientType = 'new' | 'existing';
type PaymentMethod = 'upi' | 'card' | 'netbanking';

const STEP_LABELS = ['Consultation', 'Date & Time', 'Your Details', 'Payment', 'Confirmed'];
const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const TIMES = ['10:00 AM', '10:30 AM', '11:00 AM', '11:30 AM', '12:00 PM', '4:00 PM', '4:30 PM', '5:00 PM', '5:30 PM'];

const CONSULT_OPTIONS: { type: ConsultType; price: number; mins: number }[] = [
  { type: 'quick', price: 1000, mins: 15 },
  { type: 'detailed', price: 1500, mins: 30 },
];

function buildUpcomingDates() {
  const today = new Date();
  const out: Date[] = [];
  for (let i = 1; i <= 7; i++) {
    const d = new Date(today);
    d.setDate(today.getDate() + i);
    out.push(d);
  }
  return out;
}

function slotsForDate(dateStr: string) {
  let seed = 0;
  for (const c of dateStr) seed += c.charCodeAt(0);
  return TIMES.map((t, idx) => ({ time: t, unavailable: (seed + idx) % 4 === 0 }));
}

export default function BookingWizard() {
  const [step, setStep] = useState(1);
  const [type, setType] = useState<ConsultType | null>(null);
  const [date, setDate] = useState<string | null>(null);
  const [time, setTime] = useState<string | null>(null);
  const [patientType, setPatientType] = useState<PatientType>('new');
  const [name, setName] = useState('');
  const [age, setAge] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [reason, setReason] = useState('');
  const [method, setMethod] = useState<PaymentMethod | null>(null);
  const [errors, setErrors] = useState<Record<number, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [bookingId, setBookingId] = useState<string | null>(null);
  const [confirmSummary, setConfirmSummary] = useState<string>('');

  const consult = useMemo(() => CONSULT_OPTIONS.find((c) => c.type === type) ?? null, [type]);
  const upcomingDates = useMemo(() => buildUpcomingDates(), []);
  const slots = useMemo(() => (date ? slotsForDate(date) : []), [date]);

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
      setStep(2);
      return;
    }

    if (step === 2) {
      if (!date || !time) return setError(2, 'Please select a date and an available time slot.');
      setError(2, null);
      setStep(3);
      return;
    }

    if (step === 3) {
      if (!name.trim() || !age.trim() || !phone.trim() || !reason.trim()) {
        return setError(3, 'Please fill Name, Age, Phone Number and Reason.');
      }
      setError(3, null);
      setStep(4);
      return;
    }

    if (step === 4) {
      if (!method) return setError(4, 'Please select a payment method.');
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
            date,
            timeSlot: time,
            patientName: name.trim(),
            age: Number(age),
            phone: phone.trim(),
            email: email.trim() || undefined,
            patientType,
            reason: reason.trim(),
            paymentMethod: method,
          }),
        });
        const json = await res.json();
        if (!res.ok) {
          setError(4, json.error || 'Something went wrong. Please try again.');
          setSubmitting(false);
          return;
        }
        const typeLabel = consult.type === 'quick' ? 'Quick Consult (15 min)' : 'Detailed Consult (30 min)';
        setBookingId(json.booking._id);
        setConfirmSummary(`${typeLabel} • ${date}, ${time} • ₹${consult.price} paid via ${method.toUpperCase()}`);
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
      setTime(null);
      setPatientType('new');
      setName('');
      setAge('');
      setPhone('');
      setEmail('');
      setReason('');
      setMethod(null);
      setBookingId(null);
      setConfirmSummary('');
      setErrors({});
      setStep(1);
    }
  }

  const nextLabel =
    step === 4 ? `Pay ₹${consult?.price ?? 0} & Confirm` : step === 5 ? 'Book Another Consultation' : 'Continue';

  return (
    <section className="book-section" id="book-consultation">
      <div className="book-widget">
        <div className="widget-header">
          <div className="eyebrow">Consult Dr. Divya Online</div>
          <h1>Book Your Consultation</h1>
          <p>Pick a slot that works for you &mdash; takes less than 2 minutes.</p>
        </div>

        <div className="stepper">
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
                className={'consult-card' + (type === 'quick' ? ' selected' : '')}
                onClick={() => setType('quick')}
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
                className={'consult-card' + (type === 'detailed' ? ' selected' : '')}
                onClick={() => setType('detailed')}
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
            <div className="date-scroll">
              {upcomingDates.map((d) => {
                const dStr = d.toDateString();
                return (
                  <div
                    key={dStr}
                    className={'date-pill' + (date === dStr ? ' selected' : '')}
                    onClick={() => {
                      setDate(dStr);
                      setTime(null);
                    }}
                  >
                    <div className="d">{DAYS[d.getDay()]}</div>
                    <div className="n">{d.getDate()}</div>
                  </div>
                );
              })}
            </div>
            <div className="slot-grid">
              {!date && <div className="hint">Select a date to see available slots.</div>}
              {date &&
                slots.map((s) => (
                  <div
                    key={s.time}
                    className={
                      'slot' + (s.unavailable ? ' unavailable' : '') + (time === s.time ? ' selected' : '')
                    }
                    onClick={() => !s.unavailable && setTime(s.time)}
                  >
                    {s.time}
                  </div>
                ))}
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
                <label htmlFor="pPhone">Phone Number*</label>
                <input id="pPhone" type="tel" placeholder="10-digit mobile" value={phone} onChange={(e) => setPhone(e.target.value)} />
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
                  id="pReason"
                  rows={3}
                  placeholder="Briefly describe your concern..."
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                />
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
                <span>{date}, {time}</span>
              </div>
              <div className="summary-row">
                <span className="label">Patient</span>
                <span>{name} ({age} yrs)</span>
              </div>
              <div className="summary-row">
                <span className="label">Phone</span>
                <span>{phone}</span>
              </div>
              <div className="summary-row total">
                <span className="label">Total Payable</span>
                <span>&#8377;{consult?.price}</span>
              </div>
            </div>
            <div className="sub" style={{ marginBottom: '10px' }}>Choose payment method</div>
            <div className="pay-methods">
              <div className={'pay-opt' + (method === 'upi' ? ' selected' : '')} onClick={() => setMethod('upi')}>
                <span className="ic">📱</span>UPI
              </div>
              <div className={'pay-opt' + (method === 'card' ? ' selected' : '')} onClick={() => setMethod('card')}>
                <span className="ic">💳</span>Card
              </div>
              <div
                className={'pay-opt' + (method === 'netbanking' ? ' selected' : '')}
                onClick={() => setMethod('netbanking')}
              >
                <span className="ic">🏦</span>Netbanking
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
          <button className="btn btn-ghost" style={{ visibility: step === 1 || step === 5 ? 'hidden' : 'visible' }} onClick={goBack}>
            &larr; Back
          </button>
          <button className="btn btn-primary" onClick={goNext} disabled={submitting}>
            {submitting ? 'Processing payment...' : nextLabel}
          </button>
        </div>
      </div>
    </section>
  );
}
