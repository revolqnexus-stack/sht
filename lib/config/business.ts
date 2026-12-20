/**
 * Business facts from the brief (requirements.md, "Business facts").
 *
 * The live values come from `site_settings` (editable in the admin). This file
 * is the fallback when the database is unreachable, and the seed source.
 * Nothing here may be invented: unknown values are `null` and render as
 * hidden or TODO_CONTENT.
 */

/** "HH:MM" in IST, 24-hour. Slots are half-open: [start, end). */
export type Slot = { start: string; end: string };
/** Index 0 = Sunday … 6 = Saturday (same as Date#getDay). */
export type WeekHours = readonly [
  Slot[],
  Slot[],
  Slot[],
  Slot[],
  Slot[],
  Slot[],
  Slot[],
];

const weekday: Slot[] = [
  { start: "07:00", end: "14:30" },
  { start: "16:00", end: "21:30" },
];

export const business = {
  name: { en: "Sri Hari Traders", te: "శ్రీ హరి ట్రేడర్స్" },
  /** Same number for calls and WhatsApp. */
  phoneE164: "+919848018193",
  whatsappE164: "+919848018193",
  address: {
    en: "Arts College Rd, opposite Venkateswara Theatre, Rameswaram (Sarvakatta / Andhra Kesari Nagar area), Proddatur, Andhra Pradesh 516360",
    // Draft translation (A3), pending native-speaker review.
    te: "ఆర్ట్స్ కాలేజ్ రోడ్, వెంకటేశ్వర థియేటర్ ఎదురుగా, రామేశ్వరం (సర్వకట్ట / ఆంధ్ర కేసరి నగర్ ప్రాంతం), ప్రొద్దుటూరు, ఆంధ్ర ప్రదేశ్ 516360",
    teNeedsReview: true,
  },
  hours: [
    [{ start: "09:00", end: "13:30" }], // Sunday
    weekday,
    weekday,
    weekday,
    weekday,
    weekday,
    weekday,
  ] satisfies WeekHours as WeekHours,
  googleRating: { value: 4.4, count: 138 },
  domain: "sriharitraders.com",
  /** Named in the brief as examples. Shown as text, never as partners (A7). */
  publishers: ["Oxford", "Orange"],
  /** TODO_CONTENT: not supplied yet. Hidden while null. */
  gstin: null as string | null,
  /** TODO_CONTENT: Google Maps listing URL (Open Question 5). */
  mapsUrl: null as string | null,
} as const;

/** Directions link. Uses the listing URL once supplied, else an address search. */
export function directionsUrl(): string {
  if (business.mapsUrl) return business.mapsUrl;
  const query = encodeURIComponent(
    `${business.name.en}, ${business.address.en}`,
  );
  return `https://www.google.com/maps/search/?api=1&query=${query}`;
}
