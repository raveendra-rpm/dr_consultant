const bookingClock = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Asia/Kolkata',
  year: 'numeric',
  month: 'numeric',
  day: 'numeric',
  hour: 'numeric',
  minute: 'numeric',
  hourCycle: 'h23',
});

const dayLabel = new Intl.DateTimeFormat('en-US', {
  timeZone: 'UTC',
  weekday: 'short',
  month: 'short',
  day: '2-digit',
  year: 'numeric',
});

export function getBookingClock(now = new Date()) {
  const parts = Object.fromEntries(bookingClock.formatToParts(now).map(({ type, value }) => [type, Number(value)]));
  // Store the IST calendar day at UTC midnight so date math is independent of the device time zone.
  return { day: new Date(Date.UTC(parts.year, parts.month - 1, parts.day)), minutes: parts.hour * 60 + parts.minute };
}

export function formatBookingDate(date: Date) {
  const parts = Object.fromEntries(dayLabel.formatToParts(date).map(({ type, value }) => [type, value]));
  return `${parts.weekday} ${parts.month} ${parts.day} ${parts.year}`;
}

export function parseBookingDate(value: string) {
  const isIsoDate = /^\d{4}-\d{2}-\d{2}$/.test(value);
  if (!isIsoDate && !/^[A-Za-z]{3} [A-Za-z]{3} \d{2} \d{4}$/.test(value)) return null;
  const parsed = new Date(isIsoDate ? `${value}T00:00:00Z` : `${value} 00:00:00 GMT`);
  if (!Number.isFinite(parsed.getTime())) return null;
  const canonical = isIsoDate ? parsed.toISOString().slice(0, 10) : formatBookingDate(parsed);
  return canonical === value ? parsed : null;
}

export function getSlotMinutes(time: string) {
  const match = /^(0?[1-9]|1[0-2]):([0-5]\d) (AM|PM)$/.exec(time);
  if (!match) return null;
  return (Number(match[1]) % 12) * 60 + Number(match[2]) + (match[3] === 'PM' ? 720 : 0);
}

export function hasBookingSlotPassed(date: Date, slotMinutes: number, clock = getBookingClock()) {
  return date < clock.day || (date.getTime() === clock.day.getTime() && slotMinutes <= clock.minutes);
}
