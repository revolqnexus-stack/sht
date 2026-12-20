import { business } from "@/lib/config/business";
import { buildWhatsAppLink } from "@/lib/whatsapp/link";

/** wa.me link to the shop with a prefilled message. */
export function shopWhatsApp(message?: string) {
  return buildWhatsAppLink({ phone: business.whatsappE164, message });
}
