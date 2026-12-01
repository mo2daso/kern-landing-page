import { z } from "zod";

export const plans = ["Launch", "Grow", "Scale"] as const;
export const statuses = [
  "Active",
  "Trial",
  "Past due",
  "Paused",
  "Canceled",
] as const;
export const intervals = ["Monthly", "Annual"] as const;
export type Plan = (typeof plans)[number];
export type Status = (typeof statuses)[number];
export type Interval = (typeof intervals)[number];
const validDate = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/)
  .refine((v) => {
    const d = new Date(v);
    return !Number.isNaN(d.valueOf()) && d.toISOString().slice(0, 10) === v;
  }, "Enter a valid calendar date");
export const subscriberInput = z
  .object({
    name: z.string().trim().min(2, "Use at least 2 characters").max(80),
    email: z
      .string()
      .trim()
      .toLowerCase()
      .email("Enter a valid email address")
      .max(160),
    company: z
      .string()
      .trim()
      .min(2, "Enter a company or account name")
      .max(100),
    plan: z.string().trim().min(2, "Enter a plan name").max(60),
    billingAmount: z
      .number({ error: "Enter a valid billing amount" })
      .finite()
      .min(0, "Amount cannot be negative")
      .max(1000000, "Amount is too large")
      .refine(
        (v) => Math.abs(v * 100 - Math.round(v * 100)) < 0.000001,
        "Use at most two decimal places",
      )
      .optional(),
    status: z.enum(statuses),
    interval: z.enum(intervals),
    renewal: validDate,
    joined: validDate,
  })
  .refine(
    (v) => v.billingAmount !== undefined || plans.includes(v.plan as Plan),
    {
      message: "Enter a billing amount for this plan",
      path: ["billingAmount"],
    },
  )
  .refine((v) => v.renewal >= v.joined, {
    message: "Renewal cannot be before the signup date",
    path: ["renewal"],
  });
export const subscriberSchema = subscriberInput.safeExtend({
  id: z.string().min(1).max(100),
});
export const storedSubscribersSchema = z
  .array(subscriberSchema)
  .max(10000)
  .refine(
    (records) =>
      new Set(records.map((s) => s.id)).size === records.length &&
      new Set(records.map((s) => s.email.toLowerCase())).size ===
        records.length,
    "Stored records must have unique IDs and emails",
  );
export type Subscriber = z.infer<typeof subscriberSchema>;
export type SubscriberInput = z.infer<typeof subscriberInput>;
export const monthlyPrices: Record<Plan, number> = {
  Launch: 19,
  Grow: 49,
  Scale: 99,
};
export const annualPrices: Record<Plan, number> = {
  Launch: 182.4,
  Grow: 470.4,
  Scale: 950.4,
};
// Customer prices are independent of Kern workspace pricing. Missing amounts
// support records saved by the original demo version.
export function invoiceValue(
  s: Pick<Subscriber, "plan" | "interval" | "billingAmount">,
) {
  if (s.billingAmount !== undefined) return s.billingAmount;
  const legacyPlan = plans.includes(s.plan as Plan) ? (s.plan as Plan) : "Grow";
  return s.interval === "Annual"
    ? annualPrices[legacyPlan]
    : monthlyPrices[legacyPlan];
}
export function monthlyValue(
  s: Pick<Subscriber, "plan" | "interval" | "billingAmount">,
) {
  return invoiceValue(s) / (s.interval === "Annual" ? 12 : 1);
}
export function money(n: number, digits = 0) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: digits,
  }).format(n);
}
export const today = () => new Date().toLocaleDateString("en-CA");
export function daysFrom(date: string, days: number) {
  const d = new Date(date + "T12:00:00Z");
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}
export const displayDate = (date: string) =>
  new Date(date + "T12:00:00Z").toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
const companies = [
  "Northline Studio",
  "Offscript",
  "Form & Matter",
  "Lowkey Labs",
  "Good Company",
  "Fieldwork",
  "Common Ground",
  "Noon Studio",
  "Paperplane",
  "Everyday Works",
  "Plain Sight",
  "Small Hours",
  "Open House",
  "Otherland",
  "Soft Signal",
  "Method Studio",
  "Daybreak",
  "Sunday Supply",
  "Good Measure",
  "Stillwater",
  "Second Nature",
  "Outline",
  "New Standard",
  "Little Things",
];
const names = [
  "Avery Chen",
  "Sam Rivera",
  "Jordan Ellis",
  "Alex Morgan",
  "Robin Shah",
  "Casey Park",
  "Taylor Reed",
  "Jamie Brooks",
];
export function seedSubscribers(date = today()): Subscriber[] {
  return companies.map((company, i) => ({
    id: "sample-" + i,
    name: names[i % names.length],
    company,
    email: "team@" + company.toLowerCase().replace(/[^a-z]/g, "") + ".example",
    plan: plans[i % 3],
    billingAmount:
      i % 4 === 0 ? annualPrices[plans[i % 3]] : monthlyPrices[plans[i % 3]],
    interval: i % 4 === 0 ? "Annual" : "Monthly",
    status: (i % 9 === 2
      ? "Past due"
      : i % 9 === 3
        ? "Trial"
        : i % 9 === 6
          ? "Canceled"
          : i % 9 === 8
            ? "Paused"
            : "Active") as Status,
    joined: daysFrom(date, -(40 + i * 9)),
    renewal: daysFrom(date, i % 9 === 2 ? -((i % 4) + 1) : i % 12),
  }));
}
export function metrics(records: Subscriber[], date = today()) {
  const active = records.filter((s) => s.status === "Active");
  const mrr = active.reduce((sum, s) => sum + monthlyValue(s), 0);
  const risk = records.filter((s) => s.status === "Past due");
  const upcoming = records.filter(
    (s) =>
      s.status === "Active" &&
      s.renewal >= date &&
      s.renewal <= daysFrom(date, 7),
  );
  return {
    mrr,
    arr: mrr * 12,
    active: active.length,
    trial: records.filter((s) => s.status === "Trial").length,
    risk: risk.reduce((sum, s) => sum + monthlyValue(s), 0),
    pastDue: risk.length,
    renewing: upcoming.length,
    total: records.length,
  };
}
export type Filters = {
  search: string;
  status: string;
  plan: string;
  interval: string;
  sort: string;
};
export function filterSubscribers(records: Subscriber[], f: Filters) {
  const q = f.search.trim().toLowerCase();
  return records
    .filter(
      (s) =>
        (!q ||
          [s.name, s.email, s.company].some((v) =>
            v.toLowerCase().includes(q),
          )) &&
        (!f.status || s.status === f.status) &&
        (!f.plan || s.plan === f.plan) &&
        (!f.interval || s.interval === f.interval),
    )
    .sort((a, b) =>
      f.sort === "renewal"
        ? a.renewal.localeCompare(b.renewal)
        : f.sort === "value"
          ? monthlyValue(b) - monthlyValue(a)
          : a.company.localeCompare(b.company),
    );
}
export function validateSubscriber(
  input: unknown,
  records: Subscriber[],
  editingId?: string,
) {
  const result = subscriberInput.safeParse(input);
  if (!result.success)
    return {
      ok: false as const,
      errors: Object.fromEntries(
        result.error.issues.map((e) => [String(e.path[0]), e.message]),
      ),
    };
  if (
    records.some(
      (s) => s.id !== editingId && s.email.toLowerCase() === result.data.email,
    )
  )
    return {
      ok: false as const,
      errors: { email: "This email already belongs to another subscriber" },
    };
  return { ok: true as const, data: result.data };
}
export function upsertSubscriber(
  records: Subscriber[],
  input: unknown,
  editingId?: string,
  makeId: () => string = () => crypto.randomUUID(),
) {
  const validation = validateSubscriber(input, records, editingId);
  if (!validation.ok) throw new Error(Object.values(validation.errors)[0]);
  if (editingId && !records.some((s) => s.id === editingId))
    throw new Error("Subscriber no longer exists");
  const record = { ...validation.data, id: editingId || makeId() };
  return editingId
    ? records.map((s) => (s.id === editingId ? record : s))
    : [record, ...records];
}
export function csvValue(value: string) {
  const safe = /^[\s]*[=+\-@\t\r]/.test(value) ? "'" + value : value;
  return '"' + safe.replaceAll('"', '""') + '"';
}
export function subscriberCsv(records: Subscriber[]) {
  return [
    [
      "Company",
      "Name",
      "Email",
      "Plan",
      "Status",
      "Billing",
      "Renewal",
      "Monthly value",
    ],
    ...records.map((s) => [
      s.company,
      s.name,
      s.email,
      s.plan,
      s.status,
      s.interval,
      s.renewal,
      monthlyValue(s).toFixed(2),
    ]),
  ]
    .map((r) => r.map(csvValue).join(","))
    .join("\r\n");
}
export const workspaceSchema = z.object({
  company: z
    .string()
    .trim()
    .min(2, "Enter a company name with at least 2 characters")
    .max(80),
  name: z
    .string()
    .trim()
    .min(2, "Enter a name with at least 2 characters")
    .max(80),
  email: z.string().trim().email("Enter a valid work email address").max(160),
  plan: z.enum(plans),
  role: z.string().max(80).default("Workspace owner"),
  notifications: z.boolean().default(true),
  weeklyDigest: z.boolean().default(true),
  theme: z.enum(["dark", "light"]).default("dark"),
});
export type Workspace = z.infer<typeof workspaceSchema>;
export const defaultWorkspace: Workspace = {
  company: "Acme Studio",
  name: "Alex Morgan",
  email: "alex@acme.example",
  plan: "Grow",
  role: "Workspace owner",
  notifications: true,
  weeklyDigest: true,
  theme: "dark",
};
export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}
export function readStored<T>(
  storage: StorageLike,
  key: string,
  schema: z.ZodType<T>,
  fallback: () => T,
): { value: T; recovered: boolean } {
  try {
    const raw = storage.getItem(key);
    if (!raw) return { value: fallback(), recovered: false };
    const parsed = schema.safeParse(JSON.parse(raw));
    return parsed.success
      ? { value: parsed.data, recovered: false }
      : { value: fallback(), recovered: true };
  } catch {
    return { value: fallback(), recovered: true };
  }
}
export function writeStored(storage: StorageLike, key: string, value: unknown) {
  storage.setItem(key, JSON.stringify(value));
}
const historyBase = metrics(seedSubscribers()).mrr;
export const revenueHistory = Array.from({ length: 12 }, (_, i) => ({
  month: [
    "Dec",
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
  ][i],
  revenue: Math.round(
    historyBase *
      [0.45, 0.49, 0.53, 0.51, 0.58, 0.62, 0.68, 0.7, 0.79, 0.85, 0.91, 1][i],
  ),
  previous: Math.round(
    historyBase *
      [0.35, 0.4, 0.43, 0.46, 0.44, 0.5, 0.54, 0.58, 0.61, 0.67, 0.72, 0.79][i],
  ),
}));
export const cohorts = [
  { month: "June", values: [100, 94, 90, 87, 85, 83] },
  { month: "July", values: [100, 97, 94, 92, 90] },
  { month: "August", values: [100, 96, 93, 91] },
  { month: "September", values: [100, 98, 95] },
  { month: "October", values: [100, 97] },
  { month: "November", values: [100] },
];
