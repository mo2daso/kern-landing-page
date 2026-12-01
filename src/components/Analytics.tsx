import { lazy, Suspense } from "react";
const Revenue = lazy(() =>
  import("./ChartsImplementation").then((m) => ({ default: m.RevenueChart })),
);
const Cohorts = lazy(() =>
  import("./ChartsImplementation").then((m) => ({ default: m.CohortGrid })),
);
export function RevenueChart({ compact = false }: { compact?: boolean }) {
  return (
    <Suspense
      fallback={
        <div
          className="chart-placeholder"
          style={{ height: compact ? 260 : 355 }}
          role="status"
        >
          Loading revenue view…
        </div>
      }
    >
      <Revenue compact={compact} />
    </Suspense>
  );
}
export function CohortGrid() {
  return (
    <Suspense
      fallback={
        <div
          className="chart-placeholder"
          style={{ minHeight: 320 }}
          role="status"
        >
          Loading cohort view…
        </div>
      }
    >
      <Cohorts />
    </Suspense>
  );
}
