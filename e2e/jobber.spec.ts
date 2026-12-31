import type { Page, Route } from "@playwright/test";
import { expect, test } from "./fixtures";

// Jobber is always mocked. The stand-in script copies what Jobber's own embed script does
// (docs/JOBBER.md): fetch the form page, then add its frame or an error message, and size the
// frame from the height the running form posts. Nothing here can reach Jobber or send a request.
const SCRIPT = /work_request_embed_snippet\.js/;
const FORM_PAGE = /embedded_work_request_form/;
const FRAME = "https://clienthub.getjobber.com/frame";

const EMBED_SCRIPT = `(() => {
  const script = document.currentScript, host = document.getElementById(script.getAttribute("clienthub_id"));
  const xhr = new XMLHttpRequest();
  xhr.addEventListener("loadend", () => {
    if (xhr.status !== 200) {
      host.insertAdjacentHTML("beforeend", '<div class="jobber-flash jobber-flash--error">Form is currently unavailable</div>');
      return;
    }
    const frame = xhr.response.querySelector("iframe");
    frame.addEventListener("load", () => {
      addEventListener("message", (e) => { if (/px$/.test(e.data)) host.style.height = frame.style.height = e.data; });
      frame.style.visibility = "visible";
    });
    host.append(frame);
  });
  xhr.open("GET", script.getAttribute("form_url"));
  xhr.responseType = "document";
  xhr.send();
})();`;

const html = (body: string) => ({
  contentType: "text/html",
  headers: { "access-control-allow-origin": "*" },
  body,
});
const workingFrame = (height: number) =>
  // Starts from a ResizeObserver, which browsers pause in frames they consider out of sight.
  html(`<h1>Request form</h1><script>
    new ResizeObserver((_, o) => {
      o.disconnect();
      setInterval(() => parent.postMessage("${height}px", "*"), 50);
    }).observe(document.body);
  </script>`);

/** A request that waits until the test lets it through. */
function gate() {
  let open!: () => void;
  const opened = new Promise<void>((resolve) => (open = resolve));
  return { open, opened };
}

type Handler = (route: Route) => unknown;
async function mockJobber(
  page: Page,
  { script, form, frame }: { script?: Handler; form?: Handler; frame?: Handler } = {}
) {
  const requests = { script: 0, posts: 0 };
  page.on("request", (r) => {
    if (SCRIPT.test(r.url())) requests.script++;
    if (r.method() !== "GET") requests.posts++;
  });
  await page.route(/work_request_embed\.css/, (r) =>
    r.fulfill({ contentType: "text/css", body: "" })
  );
  await page.route(
    SCRIPT,
    script ?? ((r) => r.fulfill({ contentType: "text/javascript", body: EMBED_SCRIPT }))
  );
  await page.route(
    FORM_PAGE,
    form ??
      ((r) =>
        r.fulfill(
          html(
            `<iframe class="jobber-work-request" src="${FRAME}" style="visibility:hidden;width:100%;border:0"></iframe>`
          )
        ))
  );
  await page.route(FRAME, frame ?? ((r) => r.fulfill(workingFrame(960))));
  await page.clock.install();
  return requests;
}

const wrapper = (page: Page) => page.locator("[data-jobber-form]");
const state = (page: Page, value: string) =>
  expect(wrapper(page)).toHaveAttribute("data-jobber-state", value);
const frame = (page: Page) => page.locator("iframe.jobber-work-request");
const loading = (page: Page) => page.locator(".jobber-form-placeholder");
const fallback = (page: Page) => page.locator("[data-jobber-fallback]");

async function open(page: Page) {
  await page.goto("/book/");
  await wrapper(page).scrollIntoViewIfNeeded();
  await expect(wrapper(page)).toHaveAttribute("data-jobber-state", /./);
}

test.afterEach(async ({ page }, info) => {
  if (info.status === "skipped") return;
  // In every state: the other ways to reach us are there, and form and failure never show together.
  await expect(page.locator("[data-booking-alternatives] a")).toHaveCount(3);
  for (const link of await page.locator("[data-booking-alternatives] a").all())
    await expect(link).toBeVisible();
  expect((await fallback(page).isVisible()) && (await frame(page).isVisible())).toBe(false);
});

test("shows the form once it is running", async ({ page }) => {
  const requests = await mockJobber(page);
  await open(page);
  await state(page, "ready");
  await expect(frame(page)).toBeVisible();
  await expect(frame(page)).toHaveAttribute("title", "Estimate request form");
  await expect(loading(page)).toBeHidden();
  await expect(fallback(page)).toBeHidden();
  // Later timers must not bring the fallback back, and scrolling must not load it twice.
  await page.clock.runFor(30_000);
  await page.evaluate(() => scrollTo(0, 0));
  await wrapper(page).scrollIntoViewIfNeeded();
  await state(page, "ready");
  expect(requests).toEqual({ script: 1, posts: 0 });
  await expect(frame(page)).toHaveCount(1);
});

test("a slow form keeps the loading message, then says so", async ({ page }) => {
  const held = gate();
  await mockJobber(page, { form: async (r) => (await held.opened, r.abort()) });
  await open(page);
  await expect(loading(page)).toBeVisible();
  await page.clock.runFor(5_100);
  await state(page, "slow");
  await expect(loading(page)).toContainText("taking longer than usual");
  await expect(page.locator("[data-jobber-status]")).toContainText("taking longer");
  await expect(fallback(page)).toBeHidden();
  held.open();
});

test("a blocked script shows the fallback at once", async ({ page }) => {
  await mockJobber(page, { script: (r) => r.abort() });
  await open(page);
  await state(page, "failed");
  await expect(fallback(page)).toBeVisible();
  await expect(loading(page)).toBeHidden();
  await expect(fallback(page).getByRole("link")).toHaveCount(3);
});

for (const [name, form] of [
  ["a network failure", (r: Route) => r.abort()],
  [
    "a refusal by Jobber",
    (r: Route) =>
      r.fulfill({ status: 403, headers: { "access-control-allow-origin": "*" }, body: "" }),
  ],
] as const) {
  test(`${name} shows one failure message`, async ({ page }) => {
    await mockJobber(page, { form });
    await open(page);
    await state(page, "failed");
    await expect(fallback(page)).toBeVisible();
    await expect(page.locator(".jobber-flash--error")).toBeHidden();
  });
}

for (const [name, frameHandler] of [
  ["loads an error page", (r: Route) => r.fulfill({ status: 500, ...html("<h1>Error</h1>") })],
  ["fails to load", (r: Route) => r.abort()],
] as const) {
  test(`a frame that ${name} is not called ready`, async ({ page }) => {
    await mockJobber(page, { frame: frameHandler });
    await open(page);
    await state(page, "present");
    await expect(loading(page)).toBeVisible();
    await page.clock.runFor(4_100);
    await state(page, "unconfirmed");
    await expect(loading(page)).toBeHidden();
    await expect(page.getByText("If the form below looks blank")).toBeVisible();
    await page.clock.runFor(30_000);
    await state(page, "unconfirmed");
  });
}

test("a form that confirms late does not move", async ({ page }) => {
  const slowFrame = html(
    `<h1>Form</h1><script>onmessage = () => parent.postMessage("960px", "*")</script>`
  );
  await mockJobber(page, { frame: (r) => r.fulfill(slowFrame) });
  await open(page);
  await state(page, "present");
  await page.clock.runFor(4_100);
  await state(page, "unconfirmed");
  // Within the form's own box: on desktop the page header is still shrinking after the scroll.
  const topInBox = () =>
    frame(page).evaluate(
      (el) =>
        el.getBoundingClientRect().y - el.closest("[data-jobber-form]")!.getBoundingClientRect().y
    );
  const top = await topInBox();
  await frame(page).evaluate((el) =>
    (el as HTMLIFrameElement).contentWindow!.postMessage("go", "*")
  );
  await state(page, "ready");
  await expect(page.getByText("If the form below looks blank")).toBeHidden();
  expect(await topInBox()).toBeCloseTo(top, 0);
});

/** Let a held form through, and wait until it has reported its height to the page. */
async function arrives(page: Page, held: { open: () => void }) {
  const reported = page.evaluate(
    () =>
      new Promise<void>((resolve) =>
        addEventListener("message", (e) => {
          if (/px$/.test(e.data)) resolve();
        })
      )
  );
  held.open();
  await reported;
  await page.clock.runFor(100);
}

test.describe("a form that arrives after the fallback", () => {
  async function late(page: Page, hold: "script" | "form" = "form") {
    const held = gate();
    await mockJobber(page, {
      [hold]: async (r: Route) => {
        await held.opened;
        await r.fulfill(
          hold === "script"
            ? { contentType: "text/javascript", body: EMBED_SCRIPT }
            : html(
                `<iframe class="jobber-work-request" src="${FRAME}" style="visibility:hidden;width:100%;border:0"></iframe>`
              )
        );
      },
    });
    await open(page);
    await page.clock.runFor(12_100);
    await state(page, "fallback");
    await expect(fallback(page)).toBeVisible();
    return held;
  }

  for (const hold of ["script", "form"] as const) {
    test(`replaces it (late ${hold})`, async ({ page }) => {
      const held = await late(page, hold);
      held.open();
      await state(page, "ready");
      await expect(frame(page)).toBeVisible();
      await expect(fallback(page)).toBeHidden();
      await expect(page.locator("[data-jobber-status]")).toHaveText("The estimate form is ready.");
      expect((await page.locator("[data-jobber-stage]").boundingBox())!.height).toBeGreaterThan(
        880
      );
    });
  }

  test("a late failure keeps it", async ({ page }) => {
    const held = gate();
    await mockJobber(page, { form: async (r) => (await held.opened, r.abort()) });
    await open(page);
    await page.clock.runFor(12_100);
    held.open();
    await state(page, "failed");
    await expect(fallback(page)).toBeVisible();
  });

  test("waits while the fallback has keyboard focus", async ({ page }) => {
    const held = await late(page);
    await fallback(page).getByRole("link").first().focus();
    held.open();
    const show = page.getByRole("button", { name: "Show the form" });
    await expect(show).toBeVisible();
    await state(page, "fallback");
    await expect(fallback(page).getByRole("link").first()).toBeFocused();
    await expect(frame(page)).toBeHidden();
    await show.press("Enter");
    await state(page, "ready");
    await expect(frame(page)).toBeFocused();
  });

  test("waits while the fallback is being clicked", async ({ page, isMobile }) => {
    test.skip(isMobile, "needs a mouse");
    const held = await late(page);
    // At this width all the buttons would fit on one row, so a fourth one would move the rest.
    await page.setViewportSize({ width: 900, height: 900 });
    const link = fallback(page).getByRole("link").last();
    const box = (await link.boundingBox())!;
    await page.mouse.move(box.x + 3, box.y + 20);
    await page.mouse.down();
    await arrives(page, held);
    // Nothing changes mid-press.
    const show = page.getByRole("button", { name: "Show the form" });
    await expect(show).toBeHidden();
    await state(page, "fallback");
    // Pressing a button nudges it by half a pixel.
    const now = (await link.boundingBox())!;
    expect(Math.abs(now.x - box.x) + Math.abs(now.y - box.y)).toBeLessThan(1);
    await page.evaluate(() =>
      document.addEventListener("click", (e) => {
        e.preventDefault();
        document.body.dataset.clicked = (e.target as HTMLElement).dataset.cta;
      })
    );
    await page.mouse.up();
    await expect(page.locator("body")).toHaveAttribute("data-clicked", "text");
    await page.clock.runFor(500);
    await expect(show).toBeVisible();
    await page.evaluate(() => (document.activeElement as HTMLElement).blur());
    await state(page, "fallback");
    await page.mouse.move(5, 5);
    await page.clock.runFor(500);
    await state(page, "ready");
  });

  test("Show the form works with a tap or click", async ({ page, isMobile }) => {
    const held = await late(page);
    await fallback(page).getByRole("link").first().focus();
    held.open();
    const show = page.getByRole("button", { name: "Show the form" });
    await (isMobile ? show.tap() : show.click());
    await state(page, "ready");
    await expect(frame(page)).toBeFocused();
  });

  test("does not swap between a finger lifting and its click", async ({ page }) => {
    const held = await late(page);
    await fallback(page).dispatchEvent("pointerdown", { pointerType: "touch" });
    await arrives(page, held);
    await state(page, "fallback");
    await fallback(page).dispatchEvent("pointerup", { pointerType: "touch" });
    await page.clock.runFor(300);
    await state(page, "fallback");
    // A second press starts the wait again.
    await fallback(page).dispatchEvent("pointerdown", { pointerType: "touch" });
    await page.clock.runFor(1_000);
    await state(page, "fallback");
    await fallback(page).dispatchEvent("pointerup", { pointerType: "touch" });
    await page.clock.runFor(500);
    await state(page, "ready");
  });
});

test("running the page's scripts again does not load a second form", async ({ page }) => {
  const requests = await mockJobber(page);
  await open(page);
  await state(page, "ready");
  const again = await page.evaluate(async () => {
    const scripts = [...document.querySelectorAll<HTMLScriptElement>('script[type="module"]')];
    for (const old of scripts) {
      const copy = document.createElement("script");
      copy.type = "module";
      if (old.src) copy.src = `${old.src}?again`;
      else copy.textContent = old.textContent;
      const done = new Promise((resolve) => (copy.onload = copy.onerror = resolve));
      document.body.append(copy);
      if (old.src) await done;
    }
    return scripts.length;
  });
  expect(again).toBeGreaterThan(0);
  await wrapper(page).scrollIntoViewIfNeeded();
  await page.clock.runFor(1_000);
  expect(requests.script).toBe(1);
  await expect(frame(page)).toHaveCount(1);
});

test("ignores messages that do not come from the form", async ({ page }) => {
  await mockJobber(page, { frame: (r) => r.fulfill(html("<h1>Error</h1>")) });
  await open(page);
  await state(page, "present");
  await page.evaluate(() => postMessage("960px", "*"));
  await page.clock.runFor(1_000);
  await state(page, "present");
});

test("the form comes before the rest of the page, so a slow phone does not draw the rest first", async ({
  page,
}) => {
  await page.goto("/book/");
  const first = await page.evaluate(() => {
    const services = [...document.querySelectorAll("h2")].find(
      (h) => h.textContent === "Services We Quote"
    )!;
    return !!(
      document.querySelector("#request-form")!.compareDocumentPosition(services) &
      Node.DOCUMENT_POSITION_FOLLOWING
    );
  });
  expect(first).toBe(true);
});

test("the page below does not jump for a range of form heights", async ({ page }, info) => {
  await page.addInitScript(() => {
    const w = window as unknown as { cls: number };
    w.cls = 0;
    new PerformanceObserver((list) => {
      for (const e of list.getEntries() as (PerformanceEntry & { value: number })[])
        w.cls += e.value;
    }).observe({ type: "layout-shift", buffered: true });
  });
  await mockJobber(page);
  const shifts: string[] = [];
  for (const width of [320, 390, 430]) {
    for (const height of [700, 960, 1100]) {
      await page.unroute(FRAME);
      await page.route(FRAME, (r) => r.fulfill(workingFrame(height)));
      await page.setViewportSize({ width, height: 844 });
      await open(page);
      await state(page, "ready");
      await page.waitForTimeout(150);
      const cls = await page.evaluate(() => (window as unknown as { cls: number }).cls);
      shifts.push(`${width}px wide, ${height}px form: ${cls.toFixed(3)}`);
      expect(cls, shifts.at(-1)).toBeLessThan(0.1);
    }
  }
  info.annotations.push({ type: "layout shift", description: shifts.join("; ") });
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });
  test("offers Jobber's own page", async ({ page }) => {
    await page.goto("/book/");
    const link = page.locator("[data-jobber-form] noscript a");
    await expect(link).toBeVisible();
    await expect(link).toHaveAttribute("href", /clienthub\.getjobber\.com/);
    await expect(loading(page)).toBeHidden();
  });
});
