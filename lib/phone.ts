/**
 * Indian mobile numbers (design §13 property 5).
 *
 * Accepted input: 10 digits starting 6–9, optionally prefixed with `0`, `91`,
 * `+91` or `0091`, with any spaces, hyphens, dots or parentheses. Landlines
 * are not accepted; every public form asks for a mobile.
 */

const SEPARATORS = /[\s\-.()]/g;
const MOBILE = /^[6-9]\d{9}$/;

/** Returns the bare 10-digit mobile number, or null if the input is not one. */
export function normalizeIndianMobile(input: string): string | null {
  let digits = input.replace(SEPARATORS, "");

  if (digits.startsWith("+91")) digits = digits.slice(3);
  else if (digits.startsWith("0091")) digits = digits.slice(4);
  else if (digits.length === 12 && digits.startsWith("91"))
    digits = digits.slice(2);
  else if (digits.length === 11 && digits.startsWith("0"))
    digits = digits.slice(1);

  return MOBILE.test(digits) ? digits : null;
}

/** `+91XXXXXXXXXX`, or null. Use this for storage and `tel:` links. */
export function toIndianE164(input: string): string | null {
  const mobile = normalizeIndianMobile(input);
  return mobile ? `+91${mobile}` : null;
}

/** Display form, e.g. `+91 98480 18193`. Returns null for invalid input. */
export function formatIndianMobile(input: string): string | null {
  const mobile = normalizeIndianMobile(input);
  return mobile ? `+91 ${mobile.slice(0, 5)} ${mobile.slice(5)}` : null;
}
