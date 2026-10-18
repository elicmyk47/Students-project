// Práce s časem v českém pásmu. Dostupnost i termíny doučování se zadávají
// v českém čase; v databázi jsou termíny uložené jako okamžik (UTC).
// Soubor nemá žádné importy, aby ho mohl použít i seed a klientské komponenty.

export const TIME_ZONE = "Europe/Prague";

// Index 0 = pondělí (weekday 1) … 6 = neděle (weekday 7).
export const WEEKDAYS_SHORT = ["Po", "Út", "St", "Čt", "Pá", "So", "Ne"];
export const WEEKDAYS_LONG = ["Pondělí", "Úterý", "Středa", "Čtvrtek", "Pátek", "Sobota", "Neděle"];

export type CalendarDate = { year: number; month: number; day: number };
export type MinuteRange = { startMinute: number; endMinute: number };

const partsFormat = new Intl.DateTimeFormat("en-GB", {
  timeZone: TIME_ZONE,
  year: "numeric",
  month: "numeric",
  day: "numeric",
  hour: "numeric",
  minute: "numeric",
  hourCycle: "h23",
});

/** Datum, den v týdnu a minuty od půlnoci daného okamžiku v českém čase. */
export function pragueParts(date: Date) {
  const parts = Object.fromEntries(partsFormat.formatToParts(date).map((p) => [p.type, p.value]));
  const year = Number(parts.year);
  const month = Number(parts.month);
  const day = Number(parts.day);
  return {
    year,
    month,
    day,
    weekday: weekdayOf({ year, month, day }),
    minutes: Number(parts.hour) * 60 + Number(parts.minute),
  };
}

/** Den v týdnu: 1 = pondělí … 7 = neděle. */
export function weekdayOf({ year, month, day }: CalendarDate) {
  const jsDay = new Date(Date.UTC(year, month - 1, day)).getUTCDay(); // 0 = neděle
  return jsDay === 0 ? 7 : jsDay;
}

export function addDays({ year, month, day }: CalendarDate, days: number): CalendarDate {
  const d = new Date(Date.UTC(year, month - 1, day + days));
  return { year: d.getUTCFullYear(), month: d.getUTCMonth() + 1, day: d.getUTCDate() };
}

/** Okamžik odpovídající českému datu a času. */
export function pragueToDate({ year, month, day }: CalendarDate, minutes: number) {
  const guess = Date.UTC(year, month - 1, day, 0, minutes);
  // Rozdíl mezi českým časem a UTC (1 nebo 2 hodiny podle letního času).
  const offset = (ts: number) => {
    const p = pragueParts(new Date(ts));
    return Date.UTC(p.year, p.month - 1, p.day, 0, p.minutes) - ts;
  };
  let ts = guess - offset(guess);
  const second = offset(ts);
  if (guess - second !== ts) ts = guess - second;
  return new Date(ts);
}

export function minutesToTime(minutes: number) {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

/** "14:15" → 855; neplatný vstup → null. */
export function timeToMinutes(time: string) {
  const match = /^(\d{1,2}):(\d{2})$/.exec(time.trim());
  if (!match) return null;
  const h = Number(match[1]);
  const m = Number(match[2]);
  if (h > 23 || m > 59) return null;
  return h * 60 + m;
}

export function toDateKey({ year, month, day }: CalendarDate) {
  return `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

/** "2026-10-21" → datum; neplatný vstup → null. */
export function parseDateKey(key: string): CalendarDate | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(key);
  if (!match) return null;
  const date = { year: Number(match[1]), month: Number(match[2]), day: Number(match[3]) };
  const check = addDays(date, 0);
  return check.month === date.month && check.day === date.day ? date : null;
}

/** Spojí překrývající se nebo navazující úseky a seřadí je. */
export function mergeRanges(ranges: MinuteRange[]): MinuteRange[] {
  const sorted = [...ranges].sort((a, b) => a.startMinute - b.startMinute);
  const result: MinuteRange[] = [];
  for (const range of sorted) {
    const last = result.at(-1);
    if (last && range.startMinute <= last.endMinute) {
      last.endMinute = Math.max(last.endMinute, range.endMinute);
    } else {
      result.push({ ...range });
    }
  }
  return result;
}

/** Průnik dvou seznamů úseků (oba musí být sloučené). */
export function intersectRanges(a: MinuteRange[], b: MinuteRange[]): MinuteRange[] {
  const result: MinuteRange[] = [];
  for (const x of a) {
    for (const y of b) {
      const startMinute = Math.max(x.startMinute, y.startMinute);
      const endMinute = Math.min(x.endMinute, y.endMinute);
      if (endMinute > startMinute) result.push({ startMinute, endMinute });
    }
  }
  return result;
}

/** Odečte obsazené úseky od volných. */
export function subtractRanges(free: MinuteRange[], busy: MinuteRange[]): MinuteRange[] {
  let result = free;
  for (const b of busy) {
    result = result.flatMap((f) => {
      if (b.endMinute <= f.startMinute || b.startMinute >= f.endMinute) return [f];
      const parts: MinuteRange[] = [];
      if (b.startMinute > f.startMinute) parts.push({ startMinute: f.startMinute, endMinute: b.startMinute });
      if (b.endMinute < f.endMinute) parts.push({ startMinute: b.endMinute, endMinute: f.endMinute });
      return parts;
    });
  }
  return result;
}

/** Nejbližší daný den v týdnu a čas, který je aspoň `minHoursAhead` hodin v budoucnu. */
export function nextOccurrence(weekday: number, minutes: number, minHoursAhead = 2, now = new Date()) {
  const today = pragueParts(now);
  for (let i = 0; i < 15; i++) {
    const date = addDays(today, i);
    if (weekdayOf(date) !== weekday) continue;
    const at = pragueToDate(date, minutes);
    if (at.getTime() - now.getTime() >= minHoursAhead * 3600_000) return at;
  }
  throw new Error("Nenalezen termín");
}
