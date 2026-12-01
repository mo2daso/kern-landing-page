# Verification report

Verified locally on 1 December 2026 using Node 26.13.1, npm 11.20.0 and the in-app browser.

## Automated checks

| Check                                         | Result                           |
| --------------------------------------------- | -------------------------------- |
| Production build, including strict TypeScript | Passed                           |
| Vitest                                        | 9 tests passed                   |
| Prettier source/config check                  | Passed                           |
| npm audit, including development dependencies | 0 known vulnerabilities reported |

Domain tests cover immutable creation/editing, case-insensitive duplicate emails, invalid dates, renewal order, combined filters, annual revenue normalization and status exclusions, CSV formula/quote escaping, malformed storage recovery, persistence round trips and write failures, and duplicate stored identities.

The final initial JavaScript chunk is approximately 378 KB before gzip / 118 KB gzip. Charts load in their own approximately 416 KB / 118 KB gzip chunk. This is a build measurement, not a Lighthouse score.

## Browser workflow checks

- Monthly/yearly pricing changed the selected Grow plan setup and annual review price ($470.40/year).
- Empty setup was blocked with a readable validation message; fictional workspace creation opened the dashboard.
- Added a fictional subscriber with annual billing; edited company/status; refreshed and confirmed persistence.
- Rejected a duplicate email with different casing.
- Entered an HTML-like company value; it rendered literally as text.
- Combined email search, status and billing filters; confirmed the expected record.
- Confirmed plan filtering, reset behavior and page 2 of 3 pagination.
- Exported CSV successfully through the UI; formula and quoting behavior is also unit tested.
- Canceled a deletion, then confirmed deletion; temporary QA record was removed and empty search state displayed.
- Empty subscriber form showed field validation; exact field labels remained usable after errors appeared.
- Escape closed the subscriber dialog. Mobile navigation opened, navigated and closed.
- Renewal window control and retention route rendered correctly.
- Profile name, weekly digest preference and light/dark appearance persisted after save/reload.
- Landing desktop (1440) and phone (390) viewport checks showed no document-level horizontal overflow. Wide tables are contained in scrollable regions.
- Final production preview reported no captured warning/error logs during the checked workflows.
- A fresh development session on port 5180 rendered correctly with Fast Refresh disabled. Earlier cached preview assets on port 5173 caused a RefreshRuntime error; they are not used for the completed preview.

The production preview is http://127.0.0.1:4179/ while its local server is running. It uses the same dist output that Vercel will serve. Test data left in this browser is fictional Northline Demo / Alex QA; a new origin starts with the standard sample workspace.

## Additional control checks — 1 December 2026

Rechecked 12-month chart selection, highest-value sorting, previous-page navigation, FAQ expansion, renewal-notification preference save/reload, and both cancel/confirm branches of restoring sample records. All passed; no captured warnings/errors in this additional session.

## Limits and owner checks

This is targeted automated and manual verification, not exhaustive cross-browser, screen-reader, accessibility certification or penetration testing. Reduced-motion overrides were reviewed in CSS; OS-level motion preference emulation was not separately tested. The responsive checks and screenshots were taken in the embedded browser, not on physical devices.

No public deployment was performed. After deployment, verify deep-link refresh, font loading, response headers and core workflows using docs/DEPLOYMENT.md. Actual billing, authentication, notifications and shared storage are outside this mock-data assessment.

## Review fixes — 1 December 2026

The revised production build, strict TypeScript and formatting checks passed. **12 Vitest tests passed**, including custom annual prices, invalid/free-price handling and compatibility with saved legacy records.

Browser checks confirmed centered desktop dialogs; custom plan creation, dynamic plan filtering and refresh persistence; $1,200/year normalising to $100/month; mobile editing to $900/year normalising to $75/month; rejection of extra decimal places; directly reachable mobile Edit/Delete controls; deletion; dark cohort text; and heading focus on forward/back setup steps. At 390px, subscriber cards did not cause document-level horizontal overflow. Captured warning/error logs were empty.

The live-audit report is a historical record of the earlier deployment. Its interface findings are addressed by this revision; actual authentication, payments and shared storage remain roadmap work. Public redeployment must be checked against the pushed revision.
