import { NextResponse, type NextRequest } from "next/server";
import createMiddleware from "next-intl/middleware";

import { routing } from "@/lib/i18n/routing";
import { adminSession } from "@/lib/supabase/proxy-session";

const intl = createMiddleware(routing);

/** Public site paths (locale prefix removed). `*` matches one segment. */
const KNOWN = [
  "",
  "schools",
  "notebooks",
  "shop",
  "shop/*",
  "shop/category/*",
  "publishers",
  "about",
  "contact",
  "privacy",
  "terms",
  "refunds",
  "missing",
];

function isKnown(path: string): boolean {
  const parts = path.split("/").filter(Boolean);
  return KNOWN.some((pattern) => {
    const p = pattern.split("/").filter(Boolean);
    return (
      p.length === parts.length &&
      p.every((seg, i) => seg === "*" || seg === parts[i])
    );
  });
}

/**
 * Request interception (Next 16 `proxy.ts`, A18): next-intl locale routing
 * for the public site. Unknown paths get the localized /missing page
 * with a 404 status, so the not-found copy is server-rendered
 * (works around vercel/next.js#100596).
 */
export default async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (pathname === "/admin" || pathname.startsWith("/admin/"))
    return adminSession(request);

  const te = pathname === "/te" || pathname.startsWith("/te/");
  const en = pathname === "/en" || pathname.startsWith("/en/");
  const rest = te || en ? pathname.slice(3) : pathname;

  if (!isKnown(rest)) {
    // The missing page is prerendered, so this is a cheap static fetch.
    const page = await fetch(
      new URL(`/${te ? "te" : "en"}/missing`, request.url),
      {
        headers: { accept: "text/html" },
      },
    );
    return new NextResponse(page.body, {
      status: 404,
      headers: {
        "content-type": "text/html; charset=utf-8",
        "cache-control": "public, max-age=0, s-maxage=300",
      },
    });
  }
  return intl(request);
}

export const config = {
  // Admin (session refresh), and everything except admin, portal, API routes, Next internals, Vercel
  // internals, metadata files and files with an extension.
  matcher: ["/admin/:path*", "/((?!admin|portal|api|_next|_vercel|.*\\..*).*)"],
};
