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
  - A box with "Open Estimate Request Form", "Call …" and "Text us" buttons, shown in place of the form when it fails
    or takes too long (see [Loading states](#loading-states)).
  - A `<noscript>` button for visitors without JavaScript.
- The CSP in `netlify.toml` already allows the Jobber script, stylesheet, and frame origins. `/book/` preconnects to
  both Jobber origins (`BookingLayout.astro`).
- Jobber's iframe has no `title`, so the component adds "Estimate request form" as soon as the frame appears.
- On phones, `/book/` shows the form right after the page heading (the rest of the page follows it).
- The form area reserves about the frame's final height (960px on phones, 56rem from `sm`, 57.5rem from `lg`) so the
  page does not jump while Jobber's frame grows. Phones use px because their root font is 90%, which turned the
  earlier 60rem into 864px. With a mocked form 700, 960 and 1100px tall at 320, 390 and 430px wide, layout shift
  was about 0.001. With the real form (phone Lighthouse, 2026-12-30) the page itself did not shift either; the 0.043
  Lighthouse reports comes from inside Jobber's frame, so this site cannot change it.
- **Automated browsers:** Jobber's servers (behind Cloudflare) refuse requests from browsers that identify as
  `HeadlessChrome`, so headless test tools see a CORS error and "Form is currently unavailable" on desktop, on the
  live site too. Real visitors are not affected. Do not disguise a test browser to get past this: automated tests use
  a mock (`e2e/jobber.spec.ts`), and the real form is checked by hand in a normal browser.
- Messages in the browser console on `/book/` (report-only CSP warnings, a blocked geolocation request, a storage
  access refusal) come from inside Jobber's frame, not from this site.

## Loading states

`src/utils/jobberForm.ts` keeps one state in `data-jobber-state` on the wrapper. The styles in `JobberForm.astro` show
or hide everything from it, so the form and the failure message can never appear together.

| State | When | What visitors see |
|---|---|---|
| `loading` | The form area nears the screen | Loading message |
| `slow` | Still nothing after 5 seconds | Loading message, plus "taking longer than usual" |
| `present` | The frame's `load` event fired | Loading message |
| `unconfirmed` | 4 seconds later, still no sign that the form runs | The frame, plus "If the form below looks blank, use one of the options above" |
| `ready` | The form reported its height | The form |
| `fallback` | No loaded frame after 12 seconds | The box with links; a late form can still replace it |
| `failed` | Jobber's script was blocked, or Jobber shows its own error (`.jobber-flash--error`) | The box with links |

- **How we know the form works:** a loaded frame proves nothing, because browsers fire `load` for error pages too, and
  the page cannot look inside a frame from another site. The only positive sign is the message the running form sends
  with its height (such as `912px`), which Jobber's own script uses to size the frame. We listen for it and check that
  it comes from Jobber's frame and origin. **Jobber does not document it**, but the real form
  sent it on 2026-12-30 (seen in Lighthouse's phone screenshots of a local build). If it ever stops, visitors still get the
  form, in the `unconfirmed` state with the hint. That is the best this page can do.
- **Late forms:** after the fallback shows, only a confirmed form replaces it, and never while someone is pressing,
  hovering over or focused on the box, or pressing anywhere on the page. A **Show the form** button appears instead, and moves focus into the form.
- **Not proven with the real form:** late recovery relies on Jobber's hidden frame still reporting its height. It works
  with the mock. If it does not happen for real, visitors keep the links in the box.
- **Clean-up:** in `ready` and `failed`, all timers, listeners and the observer stop. A wrapper that already has a state
  is never started twice.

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
- [ ] In a normal browser, open `/book/` and check that the wrapper reaches `data-jobber-state="ready"`. If it stays
      `unconfirmed`, Jobber has changed its height message. No need to fill in or send the form for this.
- [ ] Delete the test request in Jobber afterwards.
- [ ] On an iPhone and an Android phone, use the calculator, tap **Text this to us**, and confirm the draft opens
      addressed to the business number with the summary filled in. Cancel it, or send once to confirm it arrives.

## Browser/privacy notes

- Loading the form contacts Jobber/CloudFront. Review the privacy policy wording if the embed changes.
- Ad blockers that block `cloudfront.net` can stop the form loading; the fallback link covers this.
