import createMiddleware from "next-intl/middleware";

import { routing } from "@/lib/i18n/routing";

/**
 * Request interception (Next 16 `proxy.ts`, A18). For now only next-intl
 * locale routing for the public site. The Supabase session refresh for
 * /admin arrives with task 0.10.
 */
export default createMiddleware(routing);

export const config = {
  // Everything except admin, portal, API routes, Next internals, Vercel
  // internals and files with an extension (favicon.ico, fonts, images).
  matcher: ["/((?!admin|portal|api|_next|_vercel|.*\\..*).*)"],
};
