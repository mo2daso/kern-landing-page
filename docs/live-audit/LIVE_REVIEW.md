# Kern — live deployment review

Reviewed 1 December 2026 at https://kern-landing-page.vercel.app/ using the in-app browser. This report uses screenshots and interaction results from this live review, not earlier local tests. No production source or deployment was changed.

## Remediation status

A subsequent revision fixes cohort contrast, centers dialogs, labels renewal invoice amounts, focuses setup headings, supplies mobile subscriber cards and supports customer-specific plan names/prices. See [verification](../VERIFICATION.md). The screenshots below deliberately preserve the original audit evidence. Shared accounts, billing integration and automation remain future work.

## Overall verdict

A coherent, working frontend assessment with a complete public-to-admin story. The visual identity is recognisable, the principal controls work, and the public deployment loads correctly. It is an assessment demo, not yet a commercial subscription service. Its strongest area is interface coverage; its biggest product gap is the absence of real shared data, integrations and automation.

## Tested steps and captured evidence

### 1. Landing — healthy, with one amount-label ambiguity

The page loaded with styling, logo and fonts. The black/neon hierarchy and two clear CTAs make the product easy to enter. The hero renewal watch shows $15.20 beside an annual Launch account. That is a monthly equivalent, whereas the dashboard upcoming-renewal component shows $182.40 as the annual amount. Both can be valid values, but the hero needs an explicit label so the user does not mistake monthly value for the next invoice amount.

![Live landing](01-landing.jpg)

### 2. Pricing to setup — passed

Yearly Grow selection reached setup as Annual; review showed $470.40/year. Empty setup was rejected with a readable message. Fictional Audit Studio details were accepted and the configured workspace opened. Review content initially retained a lower scroll position after the step change; moving focus/scroll to the new step heading would improve orientation.

![Setup review](02-setup-review.jpg)

### 3. Overview and chart — passed

Current metrics rendered with the 24-record sample dataset. The chart's twelve-month control worked. Current data and illustrative history are distinguished in the interface. Charts and cohorts are not actual billing analytics.

![Dashboard](03-dashboard.jpg)

### 4. Subscriber management — passed, with modal-placement polish needed

Added Live QA Studio with annual billing, refreshed and confirmed the count remained 25. Edited its lifecycle status to Past due. Combined search, status and annual billing filters returned the intended record. A case-varied duplicate email was rejected. Escape closed the form. Canceling deletion retained the record; confirming deletion removed it. Pagination reached page 2 of 3. The original 24-record count was restored after removing the temporary QA record. CSV export downloaded successfully and its header/sample rows were inspected.

The form screenshot shows clear labels/errors, but the native dialog sits against the upper-left of the desktop viewport. It would look more deliberate centered, or designed consistently as an intentional side panel. Required fields could also be indicated before submission.

![Validation dialog](04-form-validation.jpg)

### 5. Renewal watch — passed

The thirty-day selection showed 17 accounts, including past-due records. The table identifies the amount as monthly value. It does not send reminders or retry payments, and the screen states that limitation.

![Renewal queue](05-renewals.jpg)

### 6. Retention — functionally passed; contrast issue confirmed

The cohort table and revenue view loaded, with unelapsed periods blank. Some percentage text is too light against a medium-bright green cell. For example, the 90% cell used rgb(242,245,237) text over approximately rgb(144.8,184.2,39.1): calculated contrast about 2.09:1. This is too low for normal-size text. Use dark text for more of the green range, or darken the cell background.

![Retention cohorts](06-retention.jpg)

### 7. Settings and profile — passed

Weekly summary off and light theme survived reload. Dark appearance was restored afterward. A fictional profile name change to Alex Reviewer also persisted. Notification switches save preferences only; no messages are sent.

![Light settings](07-settings-light.jpg)

### 8. Phone layout and direct refresh — passed, with room to improve table usability

At 390px, the profile and subscriber screens reflowed without document-level horizontal overflow. Mobile navigation opened and navigated into Subscribers. The directory table remained 850px wide inside a scroll container, so other columns/actions require sideways scrolling. This preserves information but is less convenient than a compact mobile record view. A direct dashboard-route reload worked; the visible subscriber count remained 24.

![Mobile directory](09-mobile-subscribers.jpg)

## Highest-impact improvements

1. Fix retention cell text contrast.
2. Make modal positioning deliberate and keep each setup step's heading/focus visible.
3. Clearly distinguish monthly recurring value from the amount due at renewal.
4. Add a mobile record view or clearer horizontal-scroll cue; consider collapsing filters.
5. Separate Kern's own workspace subscription tiers from the plans/prices a business sells to its customers. The current fixed demo constants are appropriate sample data, not a flexible customer plan catalogue.
6. Before commercial use, add authenticated shared storage, business data import/integration, real event history and actionable renewal follow-up. A manual directory alone offers a limited reason to pay every month.

## Deployment and security observations

A HEAD request to /dashboard/users returned HTTP 200 with text/html content type, as expected for a client-side SPA route. Content Security Policy, X-Frame-Options DENY and X-Content-Type-Options nosniff were present. The captured browser warning/error log was empty during this audit. These observations do not constitute penetration testing or proof of complete security.

## Limits

This was one embedded-browser session with desktop and 390px viewport checks, not an exhaustive cross-browser or physical-device test. Native form focus/Escape and labels were observed; no full screen-reader or WCAG certification is claimed. Actual authentication, payment processing, emails and multi-user synchronisation do not exist in the demo. The CSV download automation itself took time; that is not sufficient evidence of a site performance problem. No Lighthouse score or speed guarantee is claimed.

Only fictional data was entered. The temporary subscriber was deleted. The audit browser keeps a fictional Audit Studio workspace and changed preferences; other visitors' local demo data is unaffected.
