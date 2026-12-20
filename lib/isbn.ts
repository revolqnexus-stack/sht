/**
 * ISBN validation and conversion (R22.2, design §13 property 7).
 * Products store ISBN-13 only; ISBN-10 input is converted.
 */

/** Removes hyphens and spaces and uppercases a trailing x. */
export function cleanIsbn(input: string): string {
  return input.replace(/[\s-]/g, "").toUpperCase();
}

export function isbn10CheckDigit(first9: string): string {
  let sum = 0;
  for (let i = 0; i < 9; i += 1) sum += Number(first9[i]) * (10 - i);
  const check = (11 - (sum % 11)) % 11;
  return check === 10 ? "X" : String(check);
}

export function isbn13CheckDigit(first12: string): string {
  let sum = 0;
  for (let i = 0; i < 12; i += 1) sum += Number(first12[i]) * (i % 2 ? 3 : 1);
  return String((10 - (sum % 10)) % 10);
}

export function isValidIsbn10(input: string): boolean {
  const isbn = cleanIsbn(input);
  return (
    /^\d{9}[\dX]$/.test(isbn) && isbn10CheckDigit(isbn.slice(0, 9)) === isbn[9]
  );
}

export function isValidIsbn13(input: string): boolean {
  const isbn = cleanIsbn(input);
  return (
    /^97[89]\d{10}$/.test(isbn) &&
    isbn13CheckDigit(isbn.slice(0, 12)) === isbn[12]
  );
}

/** Converts a valid ISBN-10 to ISBN-13 (978 prefix). Throws on invalid input. */
export function isbn10to13(input: string): string {
  if (!isValidIsbn10(input)) throw new Error("isbn10to13: invalid ISBN-10");
  const first12 = `978${cleanIsbn(input).slice(0, 9)}`;
  return first12 + isbn13CheckDigit(first12);
}

/** Any valid ISBN-10 or ISBN-13 → ISBN-13. Null if invalid. */
export function toIsbn13(input: string): string | null {
  const isbn = cleanIsbn(input);
  if (isValidIsbn13(isbn)) return isbn;
  if (isValidIsbn10(isbn)) return isbn10to13(isbn);
  return null;
}
