"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

import { Link, usePathname } from "@/lib/i18n/navigation";

import { WhatsAppIcon } from "./icons";

type NavItem = { href: string; label: string };

type Props = {
  siteName: string;
  place: string;
  items: NavItem[];
  whatsappHref: string;
  whatsappLabel: string;
  menuOpenLabel: string;
  menuCloseLabel: string;
  navLabel: string;
  drawerMeta: string;
  /** Server-rendered extras: search link and language toggle. */
  tools: ReactNode;
};

/**
 * Site navigation (R4.1). Transparent at the top of the page; after 48px of
 * scroll it settles into a translucent ivory pill. Below lg the links move
 * into a full-height forest drawer whose entries rise in one after another.
 *
 * The nav is fixed, so the first section of every page adds its own top
 * padding instead of being pushed down.
 */
export function SiteNav({
  siteName,
  place,
  items,
  whatsappHref,
  whatsappLabel,
  menuOpenLabel,
  menuCloseLabel,
  navLabel,
  drawerMeta,
  tools,
}: Props) {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [open, setOpen] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  const firstLink = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    let frame = 0;
    let last = window.scrollY;
    const update = () => {
      frame = 0;
      const y = window.scrollY;
      setScrolled(y > 48);
      // Phones: tuck the bar away while reading down, bring it back on any scroll up.
      if (Math.abs(y - last) > 6) {
        setHidden(y > last && y > 160);
        last = y;
      }
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  // While open: lock scroll, make the page behind inert, Escape closes.
  useEffect(() => {
    if (!open) return;
    const behind = ["main", "site-footer", "mobile-bar"]
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);
    behind.forEach((el) => (el.inert = true));
    document.documentElement.style.overflow = "hidden";
    firstLink.current?.focus();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    const button = toggle.current;
    return () => {
      behind.forEach((el) => (el.inert = false));
      document.documentElement.style.overflow = "";
      window.removeEventListener("keydown", onKey);
      button?.focus();
    };
  }, [open]);

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  const pill = scrolled && !open;

  return (
    <>
      <nav
        aria-label={navLabel}
        data-state={pill ? "pill" : "top"}
        data-hidden={hidden && !open}
        className="site-nav fixed z-50 flex items-center gap-4"
      >
        <Link
          href="/"
          className={`group flex items-baseline gap-2 transition-colors duration-300 ${
            open ? "text-ivory" : "text-forest"
          }`}
        >
          <span className="font-serif text-xl leading-none tracking-[-0.02em] md:text-[1.375rem]">
            {siteName}
          </span>
          <span
            className={`hidden annot !text-[0.625rem] sm:inline ${
              open ? "text-mist" : "text-muted"
            }`}
          >
            {place}
          </span>
        </Link>

        <ul className="mx-auto hidden items-center gap-7 lg:flex">
          {items.map((item) => (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={isActive(item.href) ? "page" : undefined}
                className="nav-link text-sm font-medium tracking-[-0.005em]"
              >
                {item.label}
              </Link>
            </li>
          ))}
        </ul>

        <div className="ml-auto flex items-center gap-2 lg:ml-0">
          <div className={open ? "invisible" : "flex items-center gap-2"}>
            {tools}
          </div>
          <a
            href={whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-forest !hidden !min-h-11 !px-5 !py-2 text-sm font-medium md:!inline-flex"
          >
            <WhatsAppIcon width={16} height={16} />
            {whatsappLabel}
          </a>
          <button
            ref={toggle}
            type="button"
            className="nav-toggle inline-flex size-11 items-center justify-center rounded-full lg:hidden"
            aria-expanded={open}
            aria-controls="nav-drawer"
            aria-label={open ? menuCloseLabel : menuOpenLabel}
            onClick={() => setOpen((v) => !v)}
          >
            <span aria-hidden="true" />
            <span aria-hidden="true" />
          </button>
        </div>
      </nav>

      <div
        id="nav-drawer"
        className="nav-drawer fixed inset-0 z-40 flex flex-col bg-forest px-6 pt-28 pb-10 text-ivory lg:hidden"
        data-open={open}
        inert={!open}
        aria-hidden={!open}
      >
        <p className="annot text-mist">{drawerMeta}</p>
        <div className="rule-dark mt-4" />
        <ol className="mt-2 flex flex-col">
          {items.map((item, i) => (
            <li
              key={item.href}
              className="drawer-item border-b border-ivory/10"
              style={{ "--i": i } as React.CSSProperties}
            >
              <Link
                ref={i === 0 ? firstLink : undefined}
                href={item.href}
                aria-current={isActive(item.href) ? "page" : undefined}
                onClick={() => setOpen(false)}
                className="flex min-h-14 items-baseline gap-4 py-3 text-ivory/85 transition-colors duration-300 hover:text-ivory aria-[current=page]:text-brass"
              >
                <span className="annot text-mist" aria-hidden="true">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span className="heading-3">{item.label}</span>
              </Link>
            </li>
          ))}
        </ol>
        <a
          href={whatsappHref}
          target="_blank"
          rel="noopener noreferrer"
          className="drawer-item btn btn-ivory mt-auto self-start button-md"
          style={{ "--i": items.length } as React.CSSProperties}
        >
          <WhatsAppIcon width={18} height={18} />
          {whatsappLabel}
        </a>
      </div>
    </>
  );
}
