import { normalizeIndianMobile } from "../phone";

/**
 * Click-to-chat links (R14.1, design §13 property 6).
 * `https://wa.me/91XXXXXXXXXX?text=<encoded message>`
 */
export function buildWhatsAppLink({
  phone,
  message,
}: {
  phone: string;
  message?: string;
}): string {
  const mobile = normalizeIndianMobile(phone);
  if (!mobile)
    throw new Error("buildWhatsAppLink: not an Indian mobile number");

  const url = new URL(`https://wa.me/91${mobile}`);
  if (message) {
    // Lone surrogates (rare, from pasted text) cannot be URL-encoded.
    url.searchParams.set("text", message.toWellFormed());
  }
  // URLSearchParams encodes spaces as "+". WhatsApp accepts it, but %20 is the
  // documented form and survives every share sheet, so use it.
  return url.toString().replace(/\+/g, "%20");
}
