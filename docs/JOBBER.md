# Jobber quote requests

The site does not run its own form or email system. Quote requests go through the Jobber work-request form
embedded by [JobberForm.astro](../src/components/JobberForm.astro) on `/book/`. Jobber handles the submission,
the request record, and notifications.

## How it works

- The component loads Jobber's embed script (`d3ey4dbjkt2f6s.cloudfront.net`) when the form scrolls into view.
- The form renders inside Jobber's own embed. This site **cannot** read its fields or tell whether the visitor
  successfully submitted it (cross-origin), and it does not try to.
- Fallbacks (all use `contact.jobber.workRequestUrl`):
  - A permanent "Form not working? Open it in a new tab or call …" line **above** the form. It never depends on
    the embed, so it also covers an error shown *inside* Jobber's frame, which this page cannot detect.
  - A prominent box with "Open Estimate Request Form" and "Call …" buttons if the embed script **errors**, has not
    loaded after 12 seconds, shows Jobber's own error message (`.jobber-flash--error`, e.g. "Form is currently
    unavailable") in place of the form, or loads but produces no form frame within 10 more seconds. It replaces the
    loading placeholder, drops the reserved form height, and only *adds* links; it never hides the embed.
  - A `<noscript>` button for visitors without JavaScript.
- The CSP in `netlify.toml` already allows the Jobber script, stylesheet, and frame origins. `/book/` preconnects to
  both Jobber origins (`BookingLayout.astro`).
- Jobber's iframe has no `title`, so the component adds "Estimate request form" as soon as the frame appears.
- On phones, `/book/` shows the form right after the page heading (the rest of the page follows it).
- The form area reserves about the frame's final height (60rem on phones, 56rem from `sm`, 57.5rem from `lg`) so the page does not
  jump while Jobber's frame grows.
- **Automated browsers:** Jobber's servers (behind Cloudflare) refuse requests from browsers that identify as
  `HeadlessChrome`, so headless test tools see a CORS error and "Form is currently unavailable" on desktop, on the
  live site too. With a normal Chrome user agent the same request succeeds and the form loads. When testing the
  form with Playwright/Lighthouse, set a regular user agent; this is not a problem for real visitors.
- Messages in the browser console on `/book/` (report-only CSP warnings, a blocked geolocation request, a storage
  access refusal) come from inside Jobber's frame, not from this site.

## Project summary handoff

The calculator, planner, and maintenance page save a plain-text project summary in the visitor's browser
(`sessionStorage`, key `ilw:quote-summary`). `/book/` shows it above the form with a **Copy** button so the visitor
can paste it into the form. Jobber does not document a way to prefill the embedded form, so nothing is injected
into it. The summary contains project details only (no name, phone, or email), is never put in a URL, and is
never sent to analytics.

## Text handoff (secondary to the form)

The calculator result, the planner's last step and the `/book/` summary card have a **Text this to us** button
(`TextHandoffButton.astro`, wired by `src/utils/textHandoff.ts`). Jobber stays the main path; texting is for
visitors who would rather not fill in a form.

- On click, the summary is shortened to at most 700 characters (`fitSummaryForText`: notes are cut first, then
  access, terrain, vegetation, debris, goal and property type; services, size, ZIP and any approved range are
  kept) and placed in `sms:+1…?&body=…` (`buildSmsHref`, URL-encoded). The phone's messaging app opens with a draft;
  **nothing is sent until the visitor presses send**.
- The text has its own layout, separate from the summary shown on the page: a greeting, then short labels (Service,
  Size, ZIP), site details, notes and the online estimate, with a blank line between groups and plain punctuation.
- The same text is copied to the clipboard at the same time, in case the messaging app ignores the body.
- The link exists only for that click: it is not in the page, the address bar, history, an HTTP request or the
  `ilw:cta` event (which carries only `{ type: "text", path }`).
- Without JavaScript the button is replaced by a plain "Text us" link with no body.

Expected behaviour (not yet confirmed on real devices, see the checklist below):

| Platform | Expected |
|---|---|
| iPhone (Messages) | Opens a draft with the body filled in. |
| Android (Google Messages, Samsung Messages) | Opens a draft with the body; a few third-party SMS apps ignore the body, so the visitor pastes the copied text. |
| Mac with Messages | Opens Messages with the draft. |
| Windows / desktop without a phone link | May do nothing or ask for an app; the status line shows the number to text and that the summary was copied. |

## Needs verification outside the repo (status: PENDING)

None of these can be confirmed from the code. They have **not** been verified:

- [ ] Submit a test request through the live `/book/` form (use an obviously fake name such as "TEST – ignore")
      and confirm it appears in Jobber as a request.
- [ ] Confirm the owner receives the new-request notification (check Jobber's notification settings).
- [ ] Confirm whether Jobber sends the requester an acknowledgement email.
      If not, enable it in Jobber rather than building a separate email system.
- [ ] Open `/book/` on a phone and submit once to confirm the embed works on mobile.
- [ ] Delete the test request in Jobber afterwards.
- [ ] On an iPhone and an Android phone, use the calculator, tap **Text this to us**, and confirm the draft opens
      addressed to the business number with the summary filled in. Cancel it, or send once to confirm it arrives.

## Browser/privacy notes

- Loading the form contacts Jobber/CloudFront. Review the privacy policy wording if the embed changes.
- Ad blockers that block `cloudfront.net` can stop the form loading; the fallback link covers this.
