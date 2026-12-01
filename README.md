# Kern

A subscriber operations concept built for the SaaS landing page and admin dashboard technical assessment.

Kern gives a subscription business one place to review subscribers, recurring value, renewal dates and account status. The public landing page leads into a three-step workspace setup and an interactive admin workspace.

## Run locally

Use Node.js 22.12 or newer (tested with Node 26.13.1) and npm.

```powershell
cd "C:\Users\hp\Desktop\Exams\landing page task"
npm ci
npm run dev
```

Open the local URL printed by Vite. Development Fast Refresh is disabled for compatibility with the embedded preview browser; refresh after editing source files.

```powershell
npm run build
npm run preview
npm test
npm run typecheck
npm run format:check
```

No API keys or environment variables are required. The Clash Display heading font loads from Fontshare's official CDN; Manrope and Newsreader are bundled locally. A system fallback keeps the interface usable if the font CDN is unavailable.

## Explore

- `/`: landing page, interactive product preview, pricing and FAQ.
- `/get-started`: choose a plan, enter fictional workspace details, review and open the demo.
- `/dashboard`: overview, live current metrics, illustrative revenue history and renewal queue.
- `/dashboard/users`: subscriber search, combined filters, sorting, pagination, add/edit/delete and CSV export.
- `/dashboard/renewals`: 7/30/90-day renewal windows, always including past-due accounts.
- `/dashboard/retention`: illustrative cohort analysis and historical revenue.
- `/dashboard/profile`: saved owner and company details.
- `/dashboard/settings`: saved appearance and notification preferences; restore sample subscriber records.

Changes persist in localStorage for this browser and origin. Use fictional details. This is a frontend assessment with dummy data: there is no authentication, payment processing, email delivery or shared backend. Historical charts are explicitly illustrative and remain independent of current subscriber edits. Plan limits and notification delivery are not implemented.

## Design and implementation

Black and neon green, an original SVG K mark, Clash Display headings, Manrope controls/body copy and Newsreader editorial subheadings. CSS entrance and hover effects respect reduced-motion preferences. React + TypeScript, Vite, Tailwind CSS, React Router, Recharts, Lucide icons, Zod and Vitest.

The directory uses the assessment's user-management requirement as subscriber management: each record has a contact name/email, company, plan, billing interval, status and relevant dates.

## Handover

- [System overview, use cases and technology stack](docs/SYSTEM_OVERVIEW.md)
- [Architecture and data rules](docs/ARCHITECTURE.md)
- [Requirement-by-requirement checklist](docs/REQUIREMENTS.md)
- [Verification report and remaining deployment checks](docs/VERIFICATION.md)
- [Security boundaries](docs/SECURITY.md)
- [GitHub and Vercel steps](docs/DEPLOYMENT.md)
- [Third-party fonts and packages](THIRD_PARTY_NOTICES.md)
- [Work continuity backup](WORK_LOG_BACKUP.txt)

The source is ready for your own GitHub push and Vercel deployment. No remote repository or public deployment was created as part of this handover.
