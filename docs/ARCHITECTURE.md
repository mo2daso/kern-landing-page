# Architecture

## Structure

```text
src/
  App.tsx                      Routes, route titles, scroll reset, lazy loading
  main.tsx                     React entry, font imports, styles
  lib/data.ts                  Schemas, seed data, calculations, filters, CSV, storage
  lib/store.tsx                Shared state, persistence, theme, feedback
  lib/data.test.ts              Twelve domain and storage tests
  components/UI.tsx            Logo, theme control, badges, avatars, native dialog
  components/SubscriberUI.tsx   Shared statistics, subscriber rows, renewal preview
  components/Analytics.tsx      Lazy chart wrappers and loading state
  components/ChartsImplementation.tsx  Revenue chart and retention table
  pages/Landing.tsx             Public site and shared site navigation/footer
  pages/GetStarted.tsx          Workspace setup, review, confirmation
  pages/Dashboard.tsx           Workspace layout and all admin screens
  styles.css                   Site foundations and responsive styles
  app-styles.css               Workspace, forms, typography and component refinements
public/kern-symbol.svg          Original vector identity
vercel.json                    SPA routing and deployment security headers
```

Components share one StoreProvider rather than keeping disconnected copies of subscriber data. Dashboard and onboarding code load on demand; the chart implementation is a separate chunk. Tailwind handles small layout utilities, while semantic CSS classes provide the custom visual system.

## Record flow

A form validates through Zod, checks duplicate email addresses, creates or replaces a record immutably, validates the complete collection, writes localStorage, then updates React state. A failed save leaves the previous state intact and shows feedback. Restoring sample data requires a confirmation dialog.

Storage keys: `kern:subscribers:v1` and `kern:workspace:v1`. Invalid JSON, malformed records and duplicate stored identities fall back to sample data with a recovery notice. Browser storage access failures are handled. Data is not synchronized across devices, tabs or different origins.

## Metric definitions

- Active MRR: sum of active subscriber monthly values. Annual plans are divided by 12.
- ARR: active MRR multiplied by 12.
- Active subscriber count: records explicitly marked Active.
- Monthly value at risk: sum of monthly-normalized Past due records, kept separate from active MRR.
- Renewing this week: Active records with renewal dates from today through seven days ahead, inclusive.
- Trials, paused and canceled accounts do not contribute to active MRR.
- Historical chart series, cohort retention and the landing revenue bridge are illustrative seeded history. Editing today's directory does not manufacture a historical event ledger.

Currency is USD throughout this concept. Kern workspace prices are demo constants. Customer records use their own plan name and billingAmount per period; legacy saved records without an amount retain their original demo values. invoiceValue represents a full billing-period charge; monthlyValue normalises annual amounts. No revenue is collected.

## Interface behavior

Search matches company, contact and email; status, plan and billing filters combine. Sorting operates on a copied result set. Pagination shows eight records per page and resets when filters change. CSV export uses the filtered set. Empty results offer a reset action.

Native HTML dialogs supply browser focus containment, Escape handling and a restored opener focus. Inputs have labels and associated error messages. Subscriber tables become record cards on narrow screens, with visible Edit/Delete actions. Cohort tables retain contained horizontal scrolling. A mobile navigation dialog replaces the desktop sidebar. Light/dark preference is shared across the public site and workspace.

## What a production version would add

An authenticated backend with authorization and tenant isolation, a database and migrations, server validation, event history for genuine historical analytics, an actual billing provider, delivery workers for email, audit logging, backups and deployment monitoring. None is necessary for the assessment's permitted mock-data scope.
