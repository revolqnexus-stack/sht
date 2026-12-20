import type { WeekHours } from "../config/business";

/**
 * Live open/closed status (R9), computed in shop time (IST) whatever the
 * visitor's time zone. Slots are half-open: [start, end).
 */
export type OpenStatus =
  | { kind: "open"; closesAt: string }
  | { kind: "closing_soon"; closesAt: string }
  | { kind: "closed"; opensAt: string; opensDay: number; today: boolean };

const fmt = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Asia/Kolkata",
  weekday: "short",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});
const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

/** IST weekday (0 = Sunday) and minutes since midnight. */
export function istClock(now: Date): { day: number; minutes: number } {
  const parts = Object.fromEntries(
    fmt.formatToParts(now).map((p) => [p.type, p.value]),
  );
  return {
    day: DAYS.indexOf(parts.weekday ?? "Sun"),
    minutes: Number(parts.hour) * 60 + Number(parts.minute),
  };
}

const toMin = (hhmm: string) => {
  const [h = 0, m = 0] = hhmm.split(":").map(Number);
  return h * 60 + m;
};

export function getOpenStatus(
  now: Date,
  week: WeekHours,
  soonMinutes = 30,
): OpenStatus {
  const { day, minutes } = istClock(now);

  for (const slot of week[day] ?? []) {
    const start = toMin(slot.start);
    const end = toMin(slot.end);
    if (minutes >= start && minutes < end) {
      return end - minutes <= soonMinutes
        ? { kind: "closing_soon", closesAt: slot.end }
        : { kind: "open", closesAt: slot.end };
    }
  }

  // Next opening, today or within the coming week.
  for (let offset = 0; offset < 8; offset += 1) {
    const d = (day + offset) % 7;
    const next = (week[d] ?? []).find(
      (slot) => offset > 0 || toMin(slot.start) > minutes,
    );
    if (next)
      return {
        kind: "closed",
        opensAt: next.start,
        opensDay: d,
        today: offset === 0,
      };
  }
  return { kind: "closed", opensAt: "", opensDay: day, today: false };
}
