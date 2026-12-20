import { normalizeIndianMobile } from "../phone";

/**
 * Enquiry form → WhatsApp message. No data is stored: the form composes a
 * message and opens WhatsApp, so the customer sends it to the shop directly.
 */
export type Enquiry = {
  who: "parent" | "school" | "other";
  name: string;
  phone: string;
  school?: string;
  classes?: string;
  need: string;
};

export type EnquiryErrors = Partial<
  Record<"name" | "phone" | "need", "required" | "invalid">
>;

export function validateEnquiry(e: Enquiry): EnquiryErrors {
  const errors: EnquiryErrors = {};
  if (!e.name.trim()) errors.name = "required";
  if (!e.phone.trim()) errors.phone = "required";
  else if (!normalizeIndianMobile(e.phone)) errors.phone = "invalid";
  if (!e.need.trim()) errors.need = "required";
  return errors;
}

/** Labels for the message, in the visitor's language. */
export type EnquiryLabels = {
  greeting: string;
  who: Record<Enquiry["who"], string>;
  name: string;
  phone: string;
  school: string;
  classes: string;
  need: string;
};

export function enquiryMessage(e: Enquiry, l: EnquiryLabels): string {
  const lines = [
    l.greeting,
    "",
    `${l.who[e.who]}`,
    `${l.name}: ${e.name.trim()}`,
    `${l.phone}: ${e.phone.trim()}`,
  ];
  if (e.school?.trim()) lines.push(`${l.school}: ${e.school.trim()}`);
  if (e.classes?.trim()) lines.push(`${l.classes}: ${e.classes.trim()}`);
  lines.push("", `${l.need}:`, e.need.trim());
  return lines.join("\n");
}
