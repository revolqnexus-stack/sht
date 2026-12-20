/**
 * Analytics event layer (A21). Stub for now: events are typed and called from
 * components, but nothing is sent until the cookieless `/api/events` endpoint
 * lands (R28).
 */
export type AnalyticsEvent = {
  language_switched: { from: string; to: string; path: string };
};

export function track<E extends keyof AnalyticsEvent>(
  _name: E,
  _props: AnalyticsEvent[E],
): void {
  // Intentionally empty until R28.
}
