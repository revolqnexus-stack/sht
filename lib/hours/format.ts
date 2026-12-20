import type { Slot, WeekHours } from "../config/business";
import type { AppLocale } from "../i18n/routing";

const INTL_LOCALE: Record<AppLocale, string> = { en: "en-IN", te: "te-IN" };

/** Wall-clock "HH:MM" → "7:00 am" / Telugu equivalent. No time zone maths. */
export function formatTime(hhmm: string, locale: AppLocale): string {
  const [h = 0, m = 0] = hhmm.split(":").map(Number);
  return new Intl.DateTimeFormat(INTL_LOCALE[locale], {
    hour: "numeric",
    minute: "2-digit",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(2024, 0, 1, h, m)));
}

/** Short weekday name for 0 = Sunday … 6 = Saturday. */
export function weekdayName(day: number, locale: AppLocale): string {
  // 2024-01-07 was a Sunday.
  return new Intl.DateTimeFormat(INTL_LOCALE[locale], {
    weekday: "short",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(2024, 0, 7 + day)));
}

export type HoursRow = { days: string; slots: string[] };

/**
 * Groups consecutive days with identical slots, Monday first:
 * "Mon–Sat: 7:00 am – 2:30 pm, 4:00 pm – 9:30 pm", "Sun: …".
 */
export function groupHours(hours: WeekHours, locale: AppLocale): HoursRow[] {
  const order = [1, 2, 3, 4, 5, 6, 0];
  const key = (slots: Slot[]) =>
    slots.map((s) => `${s.start}-${s.end}`).join(",");

  const groups: { from: number; to: number; slots: Slot[] }[] = [];
  for (const day of order) {
    const slots = hours[day] ?? [];
    const last = groups.at(-1);
    if (last && key(last.slots) === key(slots)) last.to = day;
    else groups.push({ from: day, to: day, slots });
  }

  return groups.map(({ from, to, slots }) => ({
    days:
      from === to
        ? weekdayName(from, locale)
        : `${weekdayName(from, locale)}–${weekdayName(to, locale)}`,
    slots: slots.map(
      (s) => `${formatTime(s.start, locale)} – ${formatTime(s.end, locale)}`,
    ),
  }));
}
