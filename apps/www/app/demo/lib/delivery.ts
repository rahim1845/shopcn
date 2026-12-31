/**
 * Pretend delivery promise. Orders before 3 pm on a weekday leave the same
 * day; the first digit of the ZIP code stands in for distance.
 */
export interface DeliveryQuote {
  from: string;
  to: string;
  cutoff: string;
  destination?: string;
}

const CUTOFF_HOUR = 15;
const isWeekend = (date: Date) => date.getDay() === 0 || date.getDay() === 6;
const isoDay = (date: Date) =>
  [date.getFullYear(), date.getMonth() + 1, date.getDate()].map((n) => String(n).padStart(2, "0")).join("-");

function addBusinessDays(start: Date, days: number): Date {
  const date = new Date(start);
  for (let left = days; left > 0; ) {
    date.setDate(date.getDate() + 1);
    if (!isWeekend(date)) left -= 1;
  }
  return date;
}

export function quoteDelivery(destination?: string, now = new Date()): DeliveryQuote {
  const ships = new Date(now);
  ships.setHours(CUTOFF_HOUR, 0, 0, 0);
  while (ships <= now || isWeekend(ships)) ships.setDate(ships.getDate() + 1);
  const days = destination ? 2 + Math.floor(Number(destination[0]) / 3) : 4;
  return {
    from: isoDay(addBusinessDays(ships, days)),
    to: isoDay(addBusinessDays(ships, days + 2)),
    cutoff: ships.toISOString(),
    destination,
  };
}
