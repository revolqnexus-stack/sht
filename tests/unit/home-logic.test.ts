import * as fc from "fast-check";
import { describe, expect, it } from "vitest";

import { business } from "@/lib/config/business";
import { getOpenStatus } from "@/lib/hours/open-status";
import {
  enquiryMessage,
  validateEnquiry,
  type EnquiryLabels,
} from "@/lib/whatsapp/enquiry";
import { buildWhatsAppLink } from "@/lib/whatsapp/link";

// IST = UTC+05:30. Helper: an instant at a given IST wall time.
const ist = (iso: string) => new Date(`${iso}+05:30`);
const week = business.hours;

describe("getOpenStatus (R9)", () => {
  it("is open inside a weekday slot", () => {
    // 2026-12-21 is a Monday.
    expect(getOpenStatus(ist("2026-12-21T10:00"), week)).toEqual({
      kind: "open",
      closesAt: "14:30",
    });
  });

  it("is closing soon in the last 30 minutes", () => {
    expect(getOpenStatus(ist("2026-12-21T14:10"), week)).toEqual({
      kind: "closing_soon",
      closesAt: "14:30",
    });
  });

  it("is closed at the slot end (half-open) and reports the next slot today", () => {
    expect(getOpenStatus(ist("2026-12-21T14:30"), week)).toEqual({
      kind: "closed",
      opensAt: "16:00",
      opensDay: 1,
      today: true,
    });
  });

  it("after Saturday close, opens Sunday 09:00", () => {
    // 2026-12-26 is a Saturday.
    expect(getOpenStatus(ist("2026-12-26T22:00"), week)).toEqual({
      kind: "closed",
      opensAt: "09:00",
      opensDay: 0,
      today: false,
    });
  });

  it("depends only on the instant, not on how it was written (IST invariance)", () => {
    fc.assert(
      fc.property(fc.integer({ min: 0, max: 7 * 24 * 60 - 1 }), (m) => {
        const t = new Date(Date.UTC(2026, 11, 20, 0, 0) + m * 60_000);
        expect(getOpenStatus(new Date(t.toISOString()), week)).toEqual(
          getOpenStatus(t, week),
        );
      }),
      { numRuns: 200 },
    );
  });
});

const labels: EnquiryLabels = {
  greeting: "Hello Sri Hari Traders",
  who: { parent: "Parent", school: "School", other: "Customer" },
  name: "Name",
  phone: "Phone",
  school: "School",
  classes: "Classes",
  need: "Looking for",
};

describe("enquiry form", () => {
  it("requires name, a valid Indian mobile and a request", () => {
    expect(
      validateEnquiry({ who: "parent", name: " ", phone: "123", need: "" }),
    ).toEqual({
      name: "required",
      phone: "invalid",
      need: "required",
    });
    expect(
      validateEnquiry({
        who: "parent",
        name: "Ravi",
        phone: "098480 18193",
        need: "Class 5 books",
      }),
    ).toEqual({});
  });

  it("builds a readable message that survives the WhatsApp link", () => {
    const msg = enquiryMessage(
      {
        who: "school",
        name: "Ravi",
        phone: "9848018193",
        school: "Little Flower",
        classes: "1–5",
        need: "Textbooks & notebooks",
      },
      labels,
    );
    expect(msg).toContain("School: Little Flower");
    expect(msg).toContain("Textbooks & notebooks");
    const url = new URL(
      buildWhatsAppLink({ phone: business.whatsappE164, message: msg }),
    );
    expect(url.searchParams.get("text")).toBe(msg);
  });
});
