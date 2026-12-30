'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { formatBookingDate, getBookingClock, getSlotMinutes, hasBookingSlotPassed } from '@/lib/bookingDate';
import { useLanguage } from './LanguageProvider';

type ConsultType = 'quick' | 'detailed';
type PatientType = 'new' | 'existing';

const STEP_LABELS_EN = ['Consultation', 'Date & Time', 'Your Details', 'Payment', 'Confirmed'];
const STEP_LABELS_HI = ['परामर्श', 'तारीख व समय', 'आपकी जानकारी', 'समीक्षा', 'कन्फर्म'];
const DAYS_EN = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const DAYS_HI = ['रवि', 'सोम', 'मंगल', 'बुध', 'गुरु', 'शुक्र', 'शनि'];
const TIMES = ['10:00 AM', '10:30 AM', '11:00 AM', '11:30 AM', '12:00 PM', '4:00 PM', '4:30 PM', '5:00 PM', '5:30 PM'];
const MONTH_LABEL_EN = new Intl.DateTimeFormat('en-IN', { month: 'long', year: 'numeric', timeZone: 'UTC' });
const MONTH_LABEL_HI = new Intl.DateTimeFormat('hi-IN', { month: 'long', year: 'numeric', timeZone: 'UTC' });
const DATE_LABEL_EN = new Intl.DateTimeFormat('en-IN', { dateStyle: 'full', timeZone: 'UTC' });
const DATE_LABEL_HI = new Intl.DateTimeFormat('hi-IN', { dateStyle: 'full', timeZone: 'UTC' });

const CONSULT_OPTIONS: { type: ConsultType; price: number; mins: number }[] = [
  { type: 'quick', price: 1000, mins: 15 },
  { type: 'detailed', price: 1500, mins: 30 },
];

const CONSULT_HIGHLIGHTS = [
  { en: 'Pregnancy & Antenatal Care', hi: 'गर्भावस्था एवं प्रसवपूर्व देखभाल' },
  { en: 'PCOS & Hormonal Guidance', hi: 'PCOS व हार्मोनल मार्गदर्शन' },
  { en: 'Fertility & Gynae Support', hi: 'फर्टिलिटी एवं स्त्री रोग सलाह' },
  { en: 'Report Review & E-Prescription', hi: 'रिपोर्ट जांच व ई-प्रिस्क्रिप्शन' },
];

const TRUST_PILLARS = [
  { icon: 'fa-comments', en: 'Expert Advice', hi: 'विशेषज्ञ सलाह' },
  { icon: 'fa-heart-pulse', en: 'Tailored Care', hi: 'व्यक्तिगत देखभाल' },
  { icon: 'fa-file-medical', en: 'Instant E-Rx', hi: 'तुरंत ई-प्रिस्क्रिप्शन' },
  { icon: 'fa-shield-halved', en: 'Confidential & Secure', hi: 'गोपनीय व सुरक्षित' },
];

function hasAtLeastTwoWords(value: string) {
  return value.trim().split(/\s+/).filter(Boolean).length >= 2;
}

export default function BookingWizard() {
  const { isHindi, t } = useLanguage();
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
  const [bookedByDate, setBookedByDate] = useState<Record<string, string[]>>({});
  const [prefetchedAll, setPrefetchedAll] = useState(false);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [slotsError, setSlotsError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [bookingId, setBookingId] = useState<string | null>(null);
  const [confirmSummary, setConfirmSummary] = useState<string>('');

  const consult = useMemo(() => CONSULT_OPTIONS.find((c) => c.type === type) ?? null, [type]);
  // Always keep API dateLabel in standard format so backend validation passes
  const dateLabel = date ? formatBookingDate(date) : '';
  const displayDateFull = date ? (isHindi ? DATE_LABEL_HI.format(date) : DATE_LABEL_EN.format(date)) : '';
  const displayedMonth = month ?? date ?? clock.day;
  const year = displayedMonth.getUTCFullYear();
  const monthIndex = displayedMonth.getUTCMonth();
  const firstDay = new Date(Date.UTC(year, monthIndex, 1));
  const daysInMonth = new Date(Date.UTC(year, monthIndex + 1, 0)).getUTCDate();
  const currentMonth = new Date(Date.UTC(clock.day.getUTCFullYear(), clock.day.getUTCMonth(), 1));
  const stepLabels = isHindi ? STEP_LABELS_HI : STEP_LABELS_EN;
  const weekdayLabels = isHindi ? DAYS_HI : DAYS_EN;
  const monthFormatter = isHindi ? MONTH_LABEL_HI : MONTH_LABEL_EN;
  const dateFormatter = isHindi ? DATE_LABEL_HI : DATE_LABEL_EN;

  const bookedSlots = dateLabel ? bookedByDate[dateLabel] ?? [] : [];
  const hasCachedDate = Boolean(dateLabel && (prefetchedAll || dateLabel in bookedByDate));

  // Prefetch all upcoming booked slots in the background so clicking any date in Step 2 is instant
  useEffect(() => {
    const controller = new AbortController();
    fetch('/api/bookings/availability?upcoming=1', {
      signal: controller.signal,
      cache: 'no-store',
    })
      .then(async (res) => {
        if (!res.ok) return;
        const json = await res.json();
        if (json?.byDate && typeof json.byDate === 'object') {
          setBookedByDate((prev) => ({ ...json.byDate, ...prev }));
          setPrefetchedAll(true);
        }
      })
      .catch(() => {
        // Silent background warmup; per-date fetch handles errors if needed
      });

    return () => controller.abort();
  }, []);

  useEffect(() => {
    if (step !== 2) return;
    const timer = window.setInterval(() => setClock(getBookingClock()), 15_000);
    return () => window.clearInterval(timer);
  }, [step]);

  useEffect(() => {
    if (step !== 2 || !dateLabel) {
      setSlotsError(null);
      setLoadingSlots(false);
      return;
    }

    const controller = new AbortController();
    if (!hasCachedDate) {
      setLoadingSlots(true);
    }
    setSlotsError(null);

    fetch(`/api/bookings/availability?date=${encodeURIComponent(dateLabel)}`, {
      signal: controller.signal,
      cache: 'no-store',
    })
      .then(async (res) => {
        const json = await res.json();
        if (!res.ok) throw new Error(json.error || 'Failed to load available slots');
        const booked: string[] = Array.isArray(json.bookedSlots) ? json.bookedSlots : [];
        setBookedByDate((prev) => ({ ...prev, [dateLabel]: booked }));
        setTime((prev) => (prev && booked.includes(prev) ? null : prev));
      })
      .catch((err: unknown) => {
        if (err instanceof DOMException && err.name === 'AbortError') return;
        if (!hasCachedDate) {
          setSlotsError(
            isHindi
              ? 'इस समय स्लॉट की उपलब्धता जांची नहीं जा सकी। कृपया दोबारा प्रयास करें।'
              : 'Unable to check slot availability right now. Please try again.',
          );
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoadingSlots(false);
      });

    return () => controller.abort();
  }, [step, dateLabel, isHindi, hasCachedDate]);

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
      if (!type) {
        return setError(
          1,
          t('Please select a consultation type to continue.', 'आगे बढ़ने के लिए कृपया परामर्श का प्रकार चुनें।'),
        );
      }
      setError(1, null);
      setClock(getBookingClock());
      setStep(2);
      return;
    }

    if (step === 2) {
      if (!date || !time) {
        return setError(
          2,
          t('Please select a date and an available time slot.', 'कृपया तारीख और उपलब्ध समय स्लॉट चुनें।'),
        );
      }
      const minutes = getSlotMinutes(time);
      const currentClock = getBookingClock();
      if (minutes === null || hasBookingSlotPassed(date, minutes, currentClock)) {
        setClock(currentClock);
        setTime(null);
        return setError(
          2,
          t('That time has passed. Please select another date or time.', 'यह समय निकल चुका है। कृपया दूसरी तारीख या समय चुनें।'),
        );
      }
      setError(2, null);
      setStep(3);
      return;
    }

    if (step === 3) {
      const reasonValid = hasAtLeastTwoWords(reason);
      if (!reasonValid) {
        setReasonError(
          t(
            'Please enter at least 2 words for your consultation reason.',
            'कृपया परामर्श के कारण में कम से कम 2 शब्द लिखें।',
          ),
        );
      } else {
        setReasonError(null);
      }

      if (!name.trim() || !age.trim() || !phone.trim()) {
        return setError(
          3,
          t(
            'Please fill Name, Age, WhatsApp Mobile Number and Reason.',
            'कृपया नाम, उम्र, WhatsApp मोबाइल नंबर और परामर्श का कारण भरें।',
          ),
        );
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
            setError(
              2,
              json.error ||
                t(
                  'This time slot is already booked. Please choose another slot.',
                  'यह समय स्लॉट पहले ही बुक हो चुका है। कृपया दूसरा स्लॉट चुनें।',
                ),
            );
            setStep(2);
            setSubmitting(false);
            return;
          }
          setError(
            4,
            json.error || t('Something went wrong. Please try again.', 'कुछ तकनीकी समस्या हुई। कृपया दोबारा प्रयास करें।'),
          );
          setSubmitting(false);
          return;
        }
        const typeLabel =
          consult.type === 'quick'
            ? t('Quick Consult (15 min)', 'त्वरित परामर्श (15 मिनट)')
            : t('Detailed Consult (30 min)', 'विस्तृत परामर्श (30 मिनट)');
        setBookedByDate((prev) => ({
          ...prev,
          [dateLabel]: Array.from(new Set([...(prev[dateLabel] ?? []), time])),
        }));
        setBookingId(json.booking._id);
        setConfirmSummary(`${typeLabel} • ${displayDateFull || dateLabel}, ${time} • ₹${consult.price}`);
        setStep(5);
      } catch {
        setError(
          4,
          t('Could not reach the server. Please try again.', 'सर्वर से संपर्क नहीं हो सका। कृपया दोबारा प्रयास करें।'),
        );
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
    step === 4
      ? t(`Confirm Booking (₹${consult?.price ?? 0})`, `बुकिंग कन्फर्म करें (₹${consult?.price ?? 0})`)
      : step === 5
        ? t('Book Another Consultation', 'नया परामर्श बुक करें')
        : t('Continue', 'आगे बढ़ें');

  const durationDisplay = consult ? `${consult.mins}` : '15';
  const durationSub = consult ? t('Minutes', 'मिनट') : t('–30 Min', '–30 मिनट');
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
        {/* Left: Editorial Showcase */}
        <div className="book-showcase">
          <div className="book-brand-pill">
            <span className="book-brand-dot" aria-hidden="true" />
            <span>{t('Consult Dr. Divya Online', 'डॉ. दिव्या से ऑनलाइन परामर्श')}</span>
          </div>

          <h2 id="book-consultation-title" className="book-showcase-title">
            <span className="book-title-light">{t('BOOK YOUR', 'अपना ऑनलाइन')}</span>
            <strong className="book-title-bold">{t('ONLINE', 'वीडियो परामर्श')}</strong>
            <span className="book-title-light">{t('CONSULTATION', 'बुक करें')}</span>
          </h2>

          <div className="book-timer-banner">
            <div className="book-timer-copy">
              {t(
                'Get expert gynaecology, pregnancy & fertility advice tailored to your health — from the comfort of home.',
                'घर बैठे आराम से स्त्री रोग, गर्भावस्था और फर्टिलिटी से जुड़ी विशेषज्ञ चिकित्सा सलाह पाएं।',
              )}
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
                <strong className="notranslate" translate="no">{durationDisplay}</strong>
                <span>{durationSub}</span>
              </div>
            </div>
          </div>

          <ul className="book-highlights" role="list">
            {CONSULT_HIGHLIGHTS.map((item) => (
              <li key={item.en}>
                <span className="book-check-badge" aria-hidden="true">
                  <i className="fas fa-check" />
                </span>
                <span>{t(item.en, item.hi)}</span>
              </li>
            ))}
          </ul>

          <div className="book-pillars">
            {TRUST_PILLARS.map((pillar) => (
              <div key={pillar.en} className="book-pillar">
                <span className="book-pillar-icon" aria-hidden="true">
                  <i className={`fas ${pillar.icon}`} />
                </span>
                <span className="book-pillar-label">{t(pillar.en, pillar.hi)}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Right: Interactive 5-Step Booking Wizard */}
        <div className="book-widget">
          <div className="widget-header">
            <div className="widget-header-top">
              <div>
                <p className="widget-kicker">{t('Quick 5-Step Booking', 'आसान 5-स्टेप बुकिंग')}</p>
                <h3>{t('Reserve Your Video Slot', 'अपना वीडियो स्लॉट बुक करें')}</h3>
              </div>
              <span className="widget-time-chip">
                <i className="far fa-clock" aria-hidden="true" />{' '}
                {t('Takes < 2 mins', '2 मिनट से कम समय')}
              </span>
            </div>
          </div>

          <div className="stepper">
            <div
              className="stepper-progress"
              style={{ width: `calc((100% - 112px) * ${(step - 1) / 4})` }}
              aria-hidden="true"
            />
            {stepLabels.map((label, i) => {
              const n = i + 1;
              return (
                <div key={STEP_LABELS_EN[i]} className={'step-node' + (n === step ? ' active' : '') + (n < step ? ' done' : '')}>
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
              {t(`Step ${step} of 5 — ${stepLabels[step - 1]}`, `चरण ${step} / 5 — ${stepLabels[step - 1]}`)}
            </div>
          </div>

          {step === 1 && (
            <div className="panel step-panel" id="step-1">
              <h2>{t('Choose consultation type', 'परामर्श का प्रकार चुनें')}</h2>
              <div className="sub">{t('Select the option that fits your need.', 'अपनी ज़रूरत के अनुसार विकल्प चुनें।')}</div>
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
                  <div className="tag">{t('Quick Consult', 'त्वरित परामर्श')}</div>
                  <div className="price">
                    &#8377;1000 <span>/ {t('15 min', '15 मिनट')}</span>
                  </div>
                  <ul>
                    <li>{t('Follow-up or minor concern', 'फॉलो-अप या सामान्य समस्या')}</li>
                    <li>{t('Video call with Dr. Divya', 'डॉ. दिव्या के साथ वीडियो कॉल')}</li>
                    <li>{t('E-prescription after call', 'कॉल के बाद ई-प्रिस्क्रिप्शन')}</li>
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
                  <div className="tag">{t('Detailed Consult', 'विस्तृत परामर्श')}</div>
                  <div className="price">
                    &#8377;1500 <span>/ {t('30 min', '30 मिनट')}</span>
                  </div>
                  <ul>
                    <li>{t('New patient or detailed history', 'नए मरीज़ या विस्तृत केस हिस्ट्री')}</li>
                    <li>{t('Pregnancy / fertility discussion', 'गर्भावस्था / फर्टिलिटी पर विस्तार से चर्चा')}</li>
                    <li>{t('Report review + E-prescription', 'रिपोर्ट समीक्षा + ई-प्रिस्क्रिप्शन')}</li>
                  </ul>
                </div>
              </div>
              {errors[1] && <div className="error" style={{ display: 'block' }}>{errors[1]}</div>}
            </div>
          )}

          {step === 2 && (
            <div className="panel step-panel" id="step-2">
              <h2>{t('Pick date & time', 'तारीख और समय चुनें')}</h2>
              <div className="sub">{t('All times shown are IST.', 'सभी समय भारतीय समयानुसार (IST) दिखाए गए हैं।')}</div>
              <div className="booking-schedule">
                <div className="booking-calendar" role="group" aria-label={t('Select a consultation date', 'परामर्श की तारीख चुनें')}>
                  <div className="calendar-header">
                    <button
                      type="button"
                      className="calendar-nav"
                      aria-label={t('Previous month', 'पिछला महीना')}
                      disabled={firstDay <= currentMonth}
                      onClick={() => setMonth(new Date(Date.UTC(year, monthIndex - 1, 1)))}
                    >
                      <span aria-hidden="true">&lsaquo;</span>
                    </button>
                    <h3 aria-live="polite">{monthFormatter.format(firstDay)}</h3>
                    <button
                      type="button"
                      className="calendar-nav"
                      aria-label={t('Next month', 'अगला महीना')}
                      onClick={() => setMonth(new Date(Date.UTC(year, monthIndex + 1, 1)))}
                    >
                      <span aria-hidden="true">&rsaquo;</span>
                    </button>
                  </div>
                  <div className="calendar-grid">
                    {weekdayLabels.map((day, i) => (
                      <span key={DAYS_EN[i]} className="calendar-weekday">{day}</span>
                    ))}
                    {Array.from({ length: firstDay.getUTCDay() }, (_, index) => <span key={`blank-${index}`} />)}
                    {Array.from({ length: daysInMonth }, (_, index) => {
                      const day = new Date(Date.UTC(year, monthIndex, index + 1));
                      return (
                        <button
                          key={day.toISOString()}
                          type="button"
                          className="calendar-day notranslate"
                          translate="no"
                          aria-label={dateFormatter.format(day)}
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
                  <h3>{t('Time slots', 'समय स्लॉट')}</h3>
                  {!date && (
                    <p className="hint">{t('Select a date to see available slots.', 'उपलब्ध समय देखने के लिए कोई तारीख चुनें।')}</p>
                  )}
                  {date && (
                    <>
                      <p className="hint">{dateFormatter.format(date)}</p>
                      {loadingSlots && <p className="hint">{t('Checking available slots...', 'उपलब्ध स्लॉट जांचे जा रहे हैं...')}</p>}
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
                                className="slot notranslate"
                                translate="no"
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
              <h2>{t('Your details', 'आपकी जानकारी')}</h2>
              <div className="sub">
                {t(
                  "We'll use this to confirm your booking and send the video link.",
                  'आपकी बुकिंग कन्फर्म करने और वीडियो कॉल लिंक भेजने के लिए यह जानकारी उपयोग होगी।',
                )}
              </div>
              <div className="form-grid">
                <div className="field">
                  <label htmlFor="pName">{t('Full Name*', 'पूरा नाम*')}</label>
                  <input
                    id="pName"
                    type="text"
                    placeholder={t('e.g. Priya Sharma', 'जैसे: प्रिया शर्मा')}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                </div>
                <div className="field">
                  <label htmlFor="pAge">{t('Age*', 'उम्र*')}</label>
                  <input
                    id="pAge"
                    type="number"
                    min={1}
                    placeholder={t('e.g. 28', 'जैसे: 28')}
                    value={age}
                    onChange={(e) => setAge(e.target.value)}
                  />
                </div>
                <div className="field">
                  <label htmlFor="pPhone">{t('WhatsApp Mobile Number*', 'WhatsApp मोबाइल नंबर*')}</label>
                  <input
                    id="pPhone"
                    type="tel"
                    placeholder={t('10-digit WhatsApp number', '10 अंकों का WhatsApp नंबर')}
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                  />
                </div>
                <div className="field">
                  <label htmlFor="pEmail">{t('Email (optional)', 'ईमेल (वैकल्पिक)')}</label>
                  <input
                    id="pEmail"
                    type="email"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
                <div className="field full">
                  <label>{t('Are you a', 'क्या आप')}</label>
                  <div className="toggle-row">
                    <div
                      className={'toggle-opt' + (patientType === 'new' ? ' selected' : '')}
                      onClick={() => setPatientType('new')}
                    >
                      {t('New Patient', 'नए मरीज़ हैं')}
                    </div>
                    <div
                      className={'toggle-opt' + (patientType === 'existing' ? ' selected' : '')}
                      onClick={() => setPatientType('existing')}
                    >
                      {t('Existing Patient', 'पुराने मरीज़ हैं')}
                    </div>
                  </div>
                </div>
                <div className="field full">
                  <label htmlFor="pReason">{t('Reason for consultation*', 'परामर्श का कारण*')}</label>
                  <textarea
                    ref={reasonRef}
                    id="pReason"
                    rows={3}
                    className={reasonError ? 'input-error' : undefined}
                    aria-invalid={Boolean(reasonError)}
                    placeholder={t(
                      'Briefly describe your concern (at least 2 words)...',
                      'अपनी समस्या संक्षेप में लिखें (कम से कम 2 शब्द)...',
                    )}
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
              <h2>{t('Review & pay', 'विवरण जांचें और कन्फर्म करें')}</h2>
              <div className="sub">{t('Confirm your details before payment.', 'बुकिंग कन्फर्म करने से पहले अपनी जानकारी जांच लें।')}</div>
              <div className="summary-card">
                <div className="summary-row">
                  <span className="label">{t('Consultation', 'परामर्श')}</span>
                  <span>
                    {consult?.type === 'quick'
                      ? t('Quick Consult (15 min)', 'त्वरित परामर्श (15 मिनट)')
                      : t('Detailed Consult (30 min)', 'विस्तृत परामर्श (30 मिनट)')}
                  </span>
                </div>
                <div className="summary-row">
                  <span className="label">{t('Date & Time', 'तारीख व समय')}</span>
                  <span>{displayDateFull || dateLabel}, {time}</span>
                </div>
                <div className="summary-row">
                  <span className="label">{t('Patient', 'मरीज़')}</span>
                  <span>
                    {name} ({age} {t('yrs', 'वर्ष')})
                  </span>
                </div>
                <div className="summary-row">
                  <span className="label">{t('WhatsApp Number', 'WhatsApp नंबर')}</span>
                  <span className="notranslate" translate="no">{phone}</span>
                </div>
                <div className="summary-row total">
                  <span className="label">{t('Total Payable', 'कुल परामर्श शुल्क')}</span>
                  <span className="notranslate" translate="no">&#8377;{consult?.price}</span>
                </div>
              </div>

              {errors[4] && <div className="error" style={{ display: 'block' }}>{errors[4]}</div>}
            </div>
          )}

          {step === 5 && (
            <div className="panel step-panel" id="step-5">
              <div className="confirm-wrap">
                <div className="confirm-icon">&#10003;</div>
                <h2>{t('Booking Confirmed!', 'बुकिंग कन्फर्म हो गई!')}</h2>
                <div className="bid">
                  {t('Booking ID:', 'बुकिंग आईडी:')} <b className="notranslate" translate="no">{bookingId}</b>
                </div>
                <div className="confirm-note">{confirmSummary}</div>
                <div className="confirm-note">
                  {t(
                    '📲 Your video call link and reminder will be sent on WhatsApp & Email 10 minutes before your slot.',
                    '📲 आपके तय समय से 10 मिनट पहले वीडियो कॉल लिंक और रिमाइंडर WhatsApp व ईमेल पर भेज दिया जाएगा।',
                  )}
                </div>
              </div>
            </div>
          )}

          <div className="panel-footer">
            <button
              type="button"
              className="btn btn-ghost"
              style={{ visibility: step === 1 || step === 5 ? 'hidden' : 'visible' }}
              onClick={goBack}
            >
              &larr; {t('Back', 'पीछे')}
            </button>
            <button type="button" className="btn btn-primary" onClick={goNext} disabled={submitting}>
              {submitting ? t('Processing booking...', 'बुकिंग हो रही है...') : nextLabel}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
