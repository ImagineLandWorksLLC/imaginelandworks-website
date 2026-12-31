import type { Page } from "@playwright/test";
import { expect, test } from "./fixtures";

/** Record every time a live region changes, as a screen reader would hear it. */
async function announcements(page: Page, selector: string) {
  await page.locator(selector).evaluate((el) => {
    const w = window as unknown as { heard: string[] };
    w.heard = [];
    new MutationObserver(() => w.heard.push(el.textContent!.trim())).observe(el, {
      childList: true,
      characterData: true,
      subtree: true,
    });
  });
  return () => page.evaluate(() => (window as unknown as { heard: string[] }).heard);
}

test("ZIP checker: error, correction, and each kind of result", async ({ page }) => {
  await page.goto("/");
  const input = page.locator("#zip-checker-input");
  const result = page.locator("#zip-checker-result");
  const check = page.locator("[data-zip-checker] button");
  const heard = await announcements(page, "#zip-checker-result");
  await expect(input).toHaveAccessibleDescription("5 digits, for example 33801.");

  await input.fill("338");
  await check.click();
  await expect(input).toHaveAttribute("aria-invalid", "true");
  await expect(input).toHaveAccessibleDescription(/^Enter all 5 digits/);

  await input.fill("33801");
  await expect(input).not.toHaveAttribute("aria-invalid");
  await expect(result).toBeEmpty();
  await check.click();
  await expect(result).toHaveText("Yes, we serve Lakeland (33801).");
  await expect(page.locator("[data-zip-next]")).toHaveAttribute("href", "/service-area/lakeland/");

  // Another ZIP in the same city must be read out too.
  await input.fill("33803");
  await check.click();
  await expect(result).toHaveText("Yes, we serve Lakeland (33803).");

  await input.fill("33999");
  await check.click();
  await expect(result).toHaveText(
    "ZIP code 33999 isn't on our regular list, but we may travel there depending on the size of the job."
  );
  await expect(page.locator("[data-zip-next]")).toHaveAttribute("href", "/book/");

  await input.fill("90210");
  await check.click();
  await expect(result).toContainText("Let's check your location.");
  await expect(result).toContainText(
    "ZIP code 90210 is outside our listed service areas. Contact us to confirm whether we can serve your property."
  );
  await expect(input).not.toHaveAttribute("aria-invalid");
  await expect(page.locator("[data-zip-next]")).toBeHidden();
  await expect(page.locator("[data-zip-contact] a")).toHaveCount(3);
  await expect(page.locator("[data-zip-contact] [data-cta=call]")).toBeVisible();

  // One change per check, plus one when the error was corrected.
  expect(await heard()).toHaveLength(6);
});

test("calculator: moving the slider does not repeat the ZIP result", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Detailed" }).click();
  const zip = page.locator("#est-zip");
  const heard = await announcements(page, "#est-zip-status");
  await zip.fill("33801");
  await page.locator("#est-acreage").focus();
  for (let i = 0; i < 5; i++) await page.keyboard.press("ArrowRight");
  expect(await heard()).toEqual(["Yes, we serve Lakeland (33801)."]);

  await zip.fill("90210");
  await expect(page.locator("#est-zip-status")).toHaveText(
    /^Let's check your location\. ZIP code 90210 is outside our listed service areas\./
  );
  await zip.fill("338");
  await zip.blur();
  await expect(zip).toHaveAttribute("aria-invalid", "true");
  await expect(zip).toHaveAccessibleDescription("Enter all 5 digits, or leave it blank.");
  await zip.fill("");
  await expect(zip).not.toHaveAttribute("aria-invalid");
  await expect(page.locator("#est-zip-status")).toBeEmpty();
});

test("calculator: result updates and reaches the booking page", async ({ page }) => {
  await page.goto("/");
  const range = page.locator("#est-result");
  const before = await range.textContent();
  await page.locator("#est-acreage").focus();
  for (let i = 0; i < 8; i++) await page.keyboard.press("ArrowRight");
  await expect(range).not.toHaveText(before!);
  await page.locator("#est-cta").click();
  await expect(page).toHaveURL(/\/book\/$/);
  await expect(page.locator("[data-quote-summary-text]")).toContainText("3 acres");
});

test("planner: errors clear as they are fixed", async ({ page }) => {
  await page.goto("/plan-your-project/");
  const next = page.locator("[data-next]");
  await next.click();
  const first = page.locator("[name=propertyType]").first();
  await expect(first).toBeFocused();
  await expect(first).toHaveAccessibleDescription(/\w/);
  await first.check({ force: true });
  await expect(page.locator("#planner-propertyType-error")).toBeEmpty();
  await next.click();
  await page.locator("[name=outcome]").first().check({ force: true });
  await next.click();

  await page.locator("#planner-acres").fill("-1");
  await page.locator("#planner-zip").fill("12");
  await next.click();
  await expect(page.locator("#planner-acres")).toBeFocused();
  await expect(page.locator("[data-error-count]")).toHaveText("2 answers need fixing.");
  await page.locator("#planner-acres").fill("2");
  await expect(page.locator("#planner-acres")).not.toHaveAttribute("aria-invalid");
  await expect(page.locator("#planner-zip")).toHaveAttribute("aria-invalid", "true");
  await page.locator("#planner-zip").fill("33801");
  await next.click();
  await expect(page.locator("#step-title-4")).toBeFocused();

  // An earlier step left with a mistake: jumping ahead leads back to the field itself.
  const step = (n: number) => page.locator(`[data-progress-step="${n}"]`);
  await step(3).click();
  await page.locator("#planner-acres").fill("-1");
  await step(1).click();
  await step(4).click();
  await expect(page.locator("#planner-acres")).toBeFocused();
});
