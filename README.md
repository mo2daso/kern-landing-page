# Kern

**A subscriber operations workspace for businesses with recurring customers.**

[Live demo](https://kern-landing-page.vercel.app/) · [Admin dashboard](https://kern-landing-page.vercel.app/dashboard)

Kern combines a SaaS landing page with an interactive administration dashboard. It helps an administrator organise subscribers, review upcoming renewals, identify past-due accounts and understand recurring revenue. The project demonstrates a complete frontend experience using fictional data and browser-local persistence.

## Features

- Responsive landing page with product preview, features, lifecycle diagram, pricing, illustrative testimonials and FAQ.
- Three-step workspace setup with plan review and confirmation.
- Overview cards for MRR, ARR, active subscribers, upcoming renewals and value at risk.
- Subscriber directory with combined search/status/plan/billing filters, sorting, pagination and CSV export.
- Validated create/edit/delete workflows, duplicate-email protection and confirmation dialogs.
- Business-specific customer plan names and billing amounts, separate from Kern's workspace pricing.
- Desktop data tables and mobile record cards with directly accessible edit/delete actions.
- Renewal watch with 7/30/90-day windows and past-due accounts.
- Illustrative historical revenue charts and retention cohorts.
- Editable profile, saved preferences and consistent light/dark themes.
- Browser persistence, malformed-data recovery and storage failure feedback.

## Demo scope

The application starts with **24 fictional subscribers**. Each browser keeps its own data; changes survive refresh but are not shared across browsers or devices. Use fictional information when exploring.

Current statistics are calculated from subscriber records. Historical charts and cohort values are explicitly illustrative and do not change when current records are edited. Pricing, testimonials and notification delivery are demonstrative. There is no authentication, shared backend, real payment processing or email service, and workspace plan limits are not enforced.

## Technology

| Area                       | Tools                                |
| -------------------------- | ------------------------------------ |
| Interface                  | React 19, TypeScript, React Router 7 |
| Build and styling          | Vite 8, Tailwind CSS 4, custom CSS   |
| Charts and icons           | Recharts 3, Lucide React             |
| Validation and persistence | Zod 4, localStorage                  |
| Quality                    | Vitest 5, TypeScript, Prettier       |
| Hosting                    | Vercel                               |

Typography uses Clash Display for display headings, Manrope for the interface and Newsreader for editorial accents. Clash Display loads from Fontshare's official CDN; the other fonts are bundled. Font attribution and licenses are listed in [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).

## Getting started

Requires Node.js 22.12+ and npm.

```bash
git clone https://github.com/mo2daso/kern-landing-page.git
cd kern-landing-page
npm ci
npm run dev
```

Open the URL printed by Vite (normally http://127.0.0.1:5180). Fast Refresh is disabled for embedded-browser compatibility; refresh the page after source edits. No environment variables or API keys are required.

```bash
npm test                 # Domain and persistence tests
npm run typecheck        # Strict TypeScript check
npm run format:check     # Source formatting
npm run build            # Production output in dist/
npm run preview          # Serve the production build locally
```

## Routes

| Route                  | Screen                                           |
| ---------------------- | ------------------------------------------------ |
| `/`                    | Public landing page                              |
| `/get-started`         | Workspace setup and review                       |
| `/dashboard`           | Overview                                         |
| `/dashboard/users`     | Subscriber management                            |
| `/dashboard/renewals`  | Renewal watch                                    |
| `/dashboard/retention` | Illustrative historical analytics                |
| `/dashboard/profile`   | Owner and company profile                        |
| `/dashboard/settings`  | Appearance, preferences and sample-data controls |

## Project structure

```text
src/pages/         Public, setup and dashboard screens
src/components/    Shared interface, subscriber and chart components
src/lib/           Schemas, calculations, storage, shared state and tests
src/styles.css     Site foundations
src/app-styles.css Workspace and responsive styling
public/            Original SVG logo and public assets
docs/              Architecture, requirements, verification and deployment notes
```

A shared context store keeps the preview and dashboard consistent. Validated writes are persisted before React state changes; failed writes leave the previous state intact. Dashboard/setup routes and charts load in separate chunks.

## Revenue calculations

Each subscriber has a customer plan and a charge per billing period. Annual charges are divided by twelve for monthly comparisons. Active MRR includes only Active accounts; trial, paused, canceled and past-due records are excluded. ARR is active MRR multiplied by twelve. Past-due monthly value is shown separately as risk. Renewal lists display the charge for the complete billing period, with explicit amount labels.

Previously saved demo records without an explicit charge retain their original sample-plan values. Customer pricing does not change the Kern workspace tier.

## Deployment

Import the GitHub repository into Vercel using the **Vite** preset, `npm ci` to install, `npm run build` to build and `dist` as the output directory. The included `vercel.json` configures SPA deep links and response security headers. Details are in [DEPLOYMENT.md](docs/DEPLOYMENT.md).

## Documentation

- [System overview and use cases](docs/SYSTEM_OVERVIEW.md)
- [Architecture and data model](docs/ARCHITECTURE.md)
- [Assessment requirements](docs/REQUIREMENTS.md)
- [Verification](docs/VERIFICATION.md)
- [Security boundaries](docs/SECURITY.md)

## Future development

Production capabilities would include authenticated company workspaces, a database and event history, billing-data integrations, automated follow-up and team permissions. These are roadmap items, not existing services in the demo.
