# Kern — System overview

## What the system is

Kern is a subscriber operations concept for a business that sells recurring services. It combines a public SaaS product website with an administrative workspace. The website explains the product and its plans; the workspace demonstrates how a business could organise its subscriber records and review account health.

The central question is: **Who subscribes to us, what is their recurring value, and what needs attention next?**

This assessment is a working frontend demo. It uses fictional data and browser-local persistence. It does not create an actual account, charge customers, connect to a payment provider or send messages.

## Who uses it

The primary user is a business owner or operations administrator. A subscriber is a customer record managed by that administrator, not a person logging into this demo. The contact name/email in the subscriber directory fulfils the assessment's user-management requirement in a consistent subscription-business context.

Possible business contexts include a small SaaS provider, a membership service or a recurring-service agency. The current sample prices, plans and currency are illustrative; they are not a real commercial offer.

## Main use cases

| Need                           | What Kern provides                                                 | Example                                             |
| ------------------------------ | ------------------------------------------------------------------ | --------------------------------------------------- |
| Understand the subscriber base | Searchable directory with plan, status and billing interval        | Find all annual Grow accounts                       |
| Maintain customer details      | Add, edit and delete validated records                             | Correct an email or update a company name           |
| Review current recurring value | Active MRR, ARR and subscriber statistics                          | See the monthly-normalized value of active accounts |
| Follow upcoming renewals       | 7/30/90-day queue with past-due accounts included                  | Review accounts renewing during the next week       |
| Identify risk                  | Separate past-due count and monthly value                          | Prioritise the accounts needing review              |
| Explore historical patterns    | Illustrative revenue chart and retention cohorts                   | Compare a six-month view with a twelve-month view   |
| Take a working copy            | Filtered CSV export                                                | Export only a selected plan/status combination      |
| Personalise the workspace      | Owner/company profile, light/dark appearance and saved preferences | Save a workspace name and preferred theme           |

Historical analytics demonstrate the interface and analytical concepts. They are not computed from a real payment/event history.

## How a business gets started

1. Visit the landing page and review features, the dashboard preview, process, pricing and FAQ.
2. Choose Launch, Grow or Scale. The monthly/yearly choice carries into the setup screen.
3. Enter fictional company, owner and work-email details.
4. Review the chosen plan and illustrative price.
5. Create the local demo workspace and open the dashboard. No payment or real registration occurs.
6. Manage the supplied fictional subscribers or add new sample records.

The public site has a direct demo entry as well, so a reviewer can explore without completing setup.

## Everyday administrative workflow

### Add and maintain a subscriber

Open Subscribers, choose Add subscriber and enter the company, contact, email, customer plan, charge per billing period, status, billing interval, signup date and renewal/trial-end date. Validation checks field lengths, email syntax, real calendar dates and renewal order. Emails must be unique without regard to letter case. A successful save updates the directory and current statistics. Editing replaces that record; deletion asks for confirmation.

### Find a specific group

Search by name, email or company. Combine the search with status, plan and billing filters. Sort by company, renewal date or monthly value. Pagination shows eight results per page. Export CSV uses the filtered results, not merely the currently visible page.

### Review the business

The overview shows current metrics and a renewal preview. The past-due attention link opens a filtered directory. Renewal watch expands the date window. Retention shows seeded cohort history, with future intervals left blank. The revenue chart switches between six and twelve months.

### Manage preferences

Profile changes save owner/company information. Settings save theme and notification preferences. Notification delivery is illustrative: no email service is connected. Restore sample records replaces the subscriber dataset after confirmation and preserves workspace details/preferences.

## How the system works technically

The React interface uses a shared context store. Data functions handle validation, filters, sorting, calculations and CSV conversion. On a valid change, the store validates the resulting data, writes it to localStorage and then updates the interface. A failed write reports an error and keeps the previous state. On load, malformed saved data falls back to safe sample records with feedback.

LocalStorage is specific to a browser profile and website origin. Data from localhost will not appear automatically on the Vercel domain. There is no shared database or multi-device synchronisation.

## Technology stack

| Layer              | Technology                                 | Purpose                                                            |
| ------------------ | ------------------------------------------ | ------------------------------------------------------------------ |
| UI                 | React 19 + TypeScript                      | Components, typed records, state and event handling                |
| Build              | Vite 8                                     | Development server and static production output                    |
| Styling            | Tailwind CSS 4 + custom CSS                | Layout utilities, brand styling, responsive breakpoints and motion |
| Routing            | React Router 7                             | Public/setup/dashboard routes and navigation                       |
| Analytics          | Recharts 3                                 | Responsive area chart, axes and tooltips                           |
| Icons              | Lucide React                               | Consistent SVG interface icons                                     |
| Runtime validation | Zod 4                                      | Form and stored-data validation                                    |
| Persistence        | Browser localStorage                       | Save demo records and workspace preferences                        |
| Testing            | Vitest 5                                   | Domain, validation, calculations and storage tests                 |
| Formatting         | Prettier 3                                 | Consistent source formatting                                       |
| Typography         | Clash Display, Manrope, Newsreader         | Display headings, readable interface and editorial accents         |
| Hosting            | Vercel, deployed by the owner              | Serve the production static build                                  |
| Version control    | Git/GitHub, managed through GitHub Desktop | Source sharing and deployment integration                          |

Exact installed versions are recorded in package-lock.json.

## Revenue rules in this demo

Active MRR sums active subscribers' monthly-normalized plan value. Annual subscriptions are divided by twelve. ARR equals MRR multiplied by twelve. Trial, paused, canceled and past-due accounts do not contribute to active MRR. Past-due value is displayed separately as risk. The definition is deliberately explicit so the metrics are understandable and testable.

## Assessment scope and next steps

The supplied brief permits dummy data and asks for a React/Next frontend; this implementation uses React. Both task feature lists are implemented. The complete mapping is in [REQUIREMENTS.md](REQUIREMENTS.md), and checks/limits are recorded in [VERIFICATION.md](VERIFICATION.md).

A production service would require an authenticated backend, tenant-level permissions, a database, an event ledger for real history, billing integration and actual notification delivery. Those are future product work, not hidden features in this demo.

GitHub source plus a working Vercel URL meets the stated submission format. Public hosting checks remain until the owner deploys. See [DEPLOYMENT.md](DEPLOYMENT.md).

## Interface refinements

Customer plan names and charges are independent of Kern workspace pricing. Subscriber tables become cards on phones, retention cells use dark text over a controlled green range, dialogs are centered and setup transitions focus the current step heading. Renewal lists identify amounts as full billing-period charges.
