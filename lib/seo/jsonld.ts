import { siteUrl } from "./metadata";
import { business } from "../config/business";

const DAY = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

/**
 * LocalBusiness + BookStore structured data (R16.1). Only facts from the
 * brief. Geo coordinates and the Business Profile link are TODO_CONTENT and
 * omitted until supplied.
 */
export function bookStoreJsonLd() {
  const base = siteUrl();
  return {
    "@context": "https://schema.org",
    "@type": ["BookStore", "LocalBusiness"],
    "@id": `${base}/#store`,
    name: business.name.en,
    alternateName: business.name.te,
    url: base,
    image: `${base}/video/hero-poster.webp`,
    telephone: business.phoneE164,
    priceRange: "₹",
    paymentAccepted: "Cash",
    address: {
      "@type": "PostalAddress",
      streetAddress:
        "Arts College Rd, opposite Venkateswara Theatre, Rameswaram",
      addressLocality: "Proddatur",
      addressRegion: "Andhra Pradesh",
      postalCode: "516360",
      addressCountry: "IN",
    },
    openingHoursSpecification: business.hours.flatMap((slots, day) =>
      slots.map((s) => ({
        "@type": "OpeningHoursSpecification",
        dayOfWeek: `https://schema.org/${DAY[day]}`,
        opens: s.start,
        closes: s.end,
      })),
    ),
    aggregateRating: {
      "@type": "AggregateRating",
      ratingValue: business.googleRating.value,
      reviewCount: business.googleRating.count,
      bestRating: 5,
    },
    ...(business.mapsUrl
      ? { hasMap: business.mapsUrl, sameAs: [business.mapsUrl] }
      : {}),
  };
}

/** Serialise for a <script type="application/ld+json">, safe against "</script>". */
export function jsonLdString(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
