import { createNavigation } from "next-intl/navigation";

import { routing } from "./routing";

/** Locale-aware Link and router. Use these instead of next/link on the site. */
export const { Link, redirect, usePathname, useRouter, getPathname } =
  createNavigation(routing);
