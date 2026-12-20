"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

import { Link, usePathname } from "@/lib/i18n/navigation";

import { WhatsAppIcon } from "./icons";

type NavItem = { href: string; label: string };

type Props = {
  siteName: string;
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
 * Site navigation (R4.1). Transparent and full width at the top of the page;
 * after 48px of scroll it floats in as a blurred pill. Below lg the links move
 * into a full-height drawer whose links rise in one after another.
 *
 * The nav is fixed, so the first section of every page adds its own top
 * padding (about 112px) instead of being pushed down.
 */
export function SiteNav({
  siteName,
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
  const [open, setOpen] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  const firstLink = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      setScrolled(window.scrollY > 48);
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
        className="site-nav fixed z-50 flex items-center gap-3"
      >
        <Link
          href="/"
          className="font-heading text-lg leading-none font-bold tracking-tight text-ink lowercase transition-opacity duration-300 hover:opacity-70 data-[open=true]:text-paper"
          data-open={open}
        >
          {siteName}
        </Link>

        <ul className="mx-auto hidden items-center gap-6 lg:flex">
          {items.map((item) => (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={isActive(item.href) ? "page" : undefined}
                className="nav-link caption-3 tracking-widest text-ink uppercase"
              >
                {item.label}
              </Link>
            </li>
          ))}
        </ul>

        <div
          className="ml-auto flex items-center gap-2 lg:ml-0"
          data-open={open}
        >
          <div className={open ? "invisible" : "flex items-center gap-2"}>
            {tools}
          </div>
          <a
            href={whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            className="nav-cta hidden min-h-10 items-center gap-2 rounded-full bg-ink px-4 py-2 caption-3 tracking-widest text-paper uppercase md:inline-flex"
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
            <span aria-hidden="true" />
          </button>
        </div>
      </nav>

      <div
        id="nav-drawer"
        className="nav-drawer fixed inset-0 z-40 flex flex-col justify-center bg-ink-deep px-6 pt-24 pb-12 text-paper lg:hidden"
        data-open={open}
        inert={!open}
        aria-hidden={!open}
      >
        <p className="caption-3 tracking-widest text-paper/50 uppercase">
          {drawerMeta}
        </p>
        <ul className="mt-6 flex flex-col gap-2">
          {items.map((item, i) => (
            <li
              key={item.href}
              className="drawer-item"
              style={{ "--i": i } as React.CSSProperties}
            >
              <Link
                ref={i === 0 ? firstLink : undefined}
                href={item.href}
                aria-current={isActive(item.href) ? "page" : undefined}
                onClick={() => setOpen(false)}
                className="heading-3 text-paper/85 transition-colors duration-300 hover:text-highlight aria-[current=page]:text-highlight"
              >
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
        <a
          href={whatsappHref}
          target="_blank"
          rel="noopener noreferrer"
          className="drawer-item mt-10 inline-flex min-h-11 items-center gap-2 self-start rounded-full bg-whatsapp px-5 py-3 button-md text-ink-deep"
          style={{ "--i": items.length } as React.CSSProperties}
        >
          <WhatsAppIcon />
          {whatsappLabel}
        </a>
      </div>
    </>
  );
}
