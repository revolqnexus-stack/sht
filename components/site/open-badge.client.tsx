"use client";

import { useEffect, useState } from "react";

import type { WeekHours } from "@/lib/config/business";
import { formatTime, weekdayName } from "@/lib/hours/format";
import { getOpenStatus, type OpenStatus } from "@/lib/hours/open-status";
import type { AppLocale } from "@/lib/i18n/routing";

/**
 * Live open/closed badge (R9). Server HTML renders a fixed-width placeholder,
 * then the status is computed in IST on mount and every minute.
 */
export function OpenBadge({
  week,
  locale,
  text,
  tone = "light",
}: {
  week: WeekHours;
  locale: AppLocale;
  text: {
    open: string;
    closingSoon: string;
    closed: string;
    opensAt: string;
    closesAt: string;
  };
  tone?: "light" | "dark";
}) {
  const [status, setStatus] = useState<OpenStatus | null>(null);

  useEffect(() => {
    const tick = () => setStatus(getOpenStatus(new Date(), week));
    tick();
    const id = setInterval(tick, 60_000);
    return () => clearInterval(id);
  }, [week]);

  const dot =
    status?.kind === "open"
      ? "bg-[#3f9b6e]"
      : status?.kind === "closing_soon"
        ? "bg-brass"
        : "bg-brick";
  const label = !status
    ? "\u00a0"
    : status.kind === "closed"
      ? `${text.closed} · ${text.opensAt.replace(
          "{time}",
          `${status.today ? "" : `${weekdayName(status.opensDay, locale)} `}${formatTime(status.opensAt, locale)}`,
        )}`
      : `${status.kind === "open" ? text.open : text.closingSoon} · ${text.closesAt.replace(
          "{time}",
          formatTime(status.closesAt, locale),
        )}`;

  return (
    <span
      className={`inline-flex min-h-9 min-w-56 items-center gap-2.5 rounded-full border px-4 text-sm ${
        tone === "dark"
          ? "border-ivory/20 text-ivory"
          : "border-charcoal/15 bg-[#fbf8f1] text-charcoal"
      }`}
      aria-live="polite"
    >
      <span className="relative flex size-2.5" aria-hidden="true">
        {status && status.kind !== "closed" && (
          <span
            className={`absolute inset-0 animate-ping rounded-full opacity-60 ${dot}`}
          />
        )}
        <span
          className={`relative size-2.5 rounded-full ${status ? dot : "bg-charcoal/20"}`}
        />
      </span>
      {label}
    </span>
  );
}
