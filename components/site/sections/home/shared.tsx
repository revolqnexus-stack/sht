import { business } from "@/lib/config/business";
import { buildWhatsAppLink } from "@/lib/whatsapp/link";

import { WhatsAppIcon } from "../../icons";

import type { ReactNode } from "react";

/** wa.me link to the shop with a prefilled message. */
export function shopWhatsApp(message?: string) {
  return buildWhatsAppLink({ phone: business.whatsappE164, message });
}

export function Kicker({ children }: { children: ReactNode }) {
  return (
    <p className="caption-3 tracking-widest text-margin-red uppercase">
      {children}
    </p>
  );
}

/** Primary WhatsApp button: whatsapp background with ink-deep text (R2.3). */
export function WhatsAppButton({
  href,
  children,
  size = "md",
}: {
  href: string;
  children: ReactNode;
  size?: "md" | "lg";
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={`press inline-flex min-h-11 items-center gap-2 rounded-full border-2 border-ink-deep bg-whatsapp text-ink-deep ${
        size === "lg" ? "px-6 py-3 button-lg" : "px-4 py-2 button-md"
      }`}
    >
      <WhatsAppIcon />
      {children}
    </a>
  );
}

/** Splits text into words for the word-by-word ink reveal ([data-words]). */
export function Words({ text }: { text: string }) {
  return text.split(" ").map((word, i) => (
    <span key={i}>
      <span className="word">{word}</span>{" "}
    </span>
  ));
}
