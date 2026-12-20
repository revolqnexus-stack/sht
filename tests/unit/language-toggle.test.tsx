import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { NextIntlClientProvider } from "next-intl";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { LanguageToggle } from "@/components/site/language-toggle";
import en from "@/messages/en.json";
import te from "@/messages/te.json";

import type { ComponentProps, ReactNode } from "react";

const { track } = vi.hoisted(() => ({ track: vi.fn() }));
vi.mock("@/lib/analytics/track", () => ({ track }));

// next-intl's Link and usePathname need the Next.js router. The toggle's own
// logic is what is tested here, so they are replaced with plain versions that
// build the as-needed URL the real Link would produce.
vi.mock("@/lib/i18n/navigation", () => ({
  usePathname: () => "/shop/category/notebooks",
  Link: ({
    href,
    locale,
    children,
    ...rest
  }: ComponentProps<"a"> & { href: string; locale: string }) => (
    <a href={locale === "en" ? href : `/${locale}${href}`} {...rest}>
      {children}
    </a>
  ),
}));

function renderIn(locale: "en" | "te", ui: ReactNode) {
  return render(
    <NextIntlClientProvider
      locale={locale}
      messages={locale === "en" ? en : te}
      timeZone="Asia/Kolkata"
    >
      {ui}
    </NextIntlClientProvider>,
  );
}

describe("LanguageToggle (R3.2)", () => {
  beforeEach(() => {
    track.mockClear();
    document.cookie = "NEXT_LOCALE=; max-age=0; path=/";
  });

  it("links from English to the same path in Telugu", () => {
    renderIn("en", <LanguageToggle />);
    const link = screen.getByRole("link", { name: "Read this page in Telugu" });
    expect(link).toHaveAttribute("href", "/te/shop/category/notebooks");
    expect(link).toHaveAttribute("hreflang", "te");
    expect(screen.getByText("తెలుగు")).toHaveAttribute("lang", "te");
  });

  it("links from Telugu to the unprefixed English path", () => {
    renderIn("te", <LanguageToggle />);
    const link = screen.getByRole("link", {
      name: "Read this page in English",
    });
    expect(link).toHaveAttribute("href", "/shop/category/notebooks");
    expect(screen.getByText("English")).toHaveAttribute("lang", "en");
  });

  it("stores the choice in NEXT_LOCALE and records the switch", async () => {
    renderIn("en", <LanguageToggle />);
    const link = screen.getByRole("link");
    link.addEventListener("click", (event) => event.preventDefault());
    await userEvent.click(link);

    expect(document.cookie).toContain("NEXT_LOCALE=te");
    expect(track).toHaveBeenCalledWith("language_switched", {
      from: "en",
      to: "te",
      path: "/shop/category/notebooks",
    });
  });
});
