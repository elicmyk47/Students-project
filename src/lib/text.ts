/** Malá písmena bez diakritiky – pro vyhledávání ("Novák" najde i "novak"). */
export function normalize(text: string) {
  return text
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .trim();
}

export function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]!.toUpperCase())
    .join("");
}

// Časy vždy v českém pásmu, ať server běží kdekoli – jinak by se lišil
// výstup serveru a prohlížeče.
const timeZone = "Europe/Prague";
export const timeFormat = new Intl.DateTimeFormat("cs-CZ", { hour: "2-digit", minute: "2-digit", timeZone });
export const dayFormat = new Intl.DateTimeFormat("cs-CZ", { weekday: "long", day: "numeric", month: "long", timeZone });
const dateFormat = new Intl.DateTimeFormat("cs-CZ", { day: "numeric", month: "numeric", timeZone });
const dayKeyFormat = new Intl.DateTimeFormat("en-CA", { timeZone });

/** Identifikátor dne (YYYY-MM-DD) v českém pásmu. */
export function dayKey(date: Date) {
  return dayKeyFormat.format(date);
}

/** Krátký čas zprávy: dnes jen hodina, jinak datum. */
export function formatShortTime(date: Date) {
  return dayKey(date) === dayKey(new Date()) ? timeFormat.format(date) : dateFormat.format(date);
}

/** "st 21. 10." */
export const shortDayFormat = new Intl.DateTimeFormat("cs-CZ", {
  weekday: "short",
  day: "numeric",
  month: "numeric",
  timeZone,
});
