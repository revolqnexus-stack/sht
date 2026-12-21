import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

// Settled state for audits: no reveal transitions mid-flight.
test.use({ reducedMotion: "reduce" });

const PAGES = [
  "/",
  "/te",
  "/schools",
  "/notebooks",
  "/shop",
  "/publishers",
  "/about",
  "/contact",
  "/privacy",
];

for (const path of PAGES) {
  test(`${path} loads with a heading and no WCAG A/AA violations`, async ({
    page,
  }) => {
    const response = await page.goto(path);
    expect(response?.status()).toBe(200);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();

    const results = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      // The looping hero film is decorative and muted.
      .exclude("video")
      .analyze();
    expect(
      results.violations.map(
        (v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`,
      ),
    ).toEqual([]);
  });
}

test("unknown paths return a server-rendered localized 404", async ({
  request,
}) => {
  for (const [path, text] of [
    ["/no-such-page", "Page not found"],
    ["/te/no-such-page", "పేజీ కనబడలేదు"],
  ] as const) {
    const res = await request.get(path);
    expect(res.status()).toBe(404);
    expect(await res.text()).toContain(text);
  }
});

test("language toggle keeps the path", async ({ page }) => {
  await page.goto("/schools");
  await page
    .getByRole("link", { name: /Read this page in Telugu/ })
    .first()
    .click();
  await expect(page).toHaveURL(/\/te\/schools$/);
  await expect(page.locator("html")).toHaveAttribute("lang", "te");
});

test("enquiry form validates, then opens WhatsApp with the message", async ({
  page,
  context,
}) => {
  // Do not leave the site: answer wa.me locally and read the message from the URL.
  await context.route("https://wa.me/**", (route) =>
    route.fulfill({ body: "ok" }),
  );
  await page.goto("/contact");
  const form = page.locator("#enquire form");
  await form.getByRole("button", { name: "Send on WhatsApp" }).click();
  await expect(form.getByText("Please fill this in.").first()).toBeVisible();

  await form.getByLabel("Your name *").fill("Ravi");
  await form.getByLabel("Mobile number *").fill("98480 12345");
  await form.getByLabel("What do you need? *").fill("Class 6 textbooks");
  const popup = context.waitForEvent("page");
  await form.getByRole("button", { name: "Send on WhatsApp" }).click();
  const wa = await popup;
  const text = new URL(wa.url()).searchParams.get("text") ?? "";
  expect(text).toContain("Ravi");
  expect(text).toContain("Class 6 textbooks");
});
