import {
  cloneElement,
  useEffect,
  useId,
  useMemo,
  useState,
  type FormEvent,
  type ReactNode,
  type ReactElement,
} from "react";
import { Link, NavLink, useLocation, useSearchParams } from "react-router-dom";
import {
  ArrowDownToLine,
  CalendarDays,
  ChartNoAxesCombined,
  ChevronLeft,
  ChevronRight,
  Filter,
  LayoutDashboard,
  LogOut,
  Menu,
  Pencil,
  Plus,
  Search,
  Settings2,
  Trash2,
  UserRound,
  UsersRound,
  X,
  RotateCcw,
  CircleHelp,
} from "lucide-react";
import { Avatar, Badge, Logo, Modal, ThemeButton } from "../components/UI";
import { CohortGrid, RevenueChart } from "../components/Analytics";
import { Stats, Upcoming, SubscriberRows } from "../components/SubscriberUI";
import { useStore } from "../lib/store";
import {
  daysFrom,
  displayDate,
  filterSubscribers,
  intervals,
  metrics,
  money,
  monthlyValue,
  invoiceValue,
  plans,
  statuses,
  subscriberCsv,
  today,
  upsertSubscriber,
  validateSubscriber,
  workspaceSchema,
  type Subscriber,
  type SubscriberInput,
  type Workspace,
} from "../lib/data";

const navigation = [
  { to: "/dashboard", label: "Overview", icon: LayoutDashboard, end: true },
  { to: "/dashboard/users", label: "Subscribers", icon: UsersRound },
  { to: "/dashboard/renewals", label: "Renewals", icon: CalendarDays },
  { to: "/dashboard/retention", label: "Retention", icon: ChartNoAxesCombined },
];
function NavItems({ close }: { close?: () => void }) {
  return (
    <>
      {navigation.map(({ to, label, icon: Icon, end }) => (
        <NavLink
          key={to}
          to={to}
          end={end}
          className={({ isActive }) =>
            "app-nav-item " + (isActive ? "selected" : "")
          }
          onClick={close}
        >
          <Icon size={19} />
          {label}
        </NavLink>
      ))}
      <div className="nav-divider" />
      <NavLink
        to="/dashboard/profile"
        className={({ isActive }) =>
          "app-nav-item " + (isActive ? "selected" : "")
        }
        onClick={close}
      >
        <UserRound size={19} />
        Profile
      </NavLink>
      <NavLink
        to="/dashboard/settings"
        className={({ isActive }) =>
          "app-nav-item " + (isActive ? "selected" : "")
        }
        onClick={close}
      >
        <Settings2 size={19} />
        Settings
      </NavLink>
    </>
  );
}
function Overview() {
  const { subscribers } = useStore();
  const m = metrics(subscribers);
  return (
    <>
      <Stats />
      <div className="dashboard-grid">
        <section className="dashboard-panel">
          <RevenueChart />
        </section>
        <section className="dashboard-panel">
          <Upcoming />
        </section>
      </div>
      {m.pastDue > 0 && (
        <Link
          className="attention-banner"
          to="/dashboard/users?status=Past%20due"
        >
          <CircleHelp size={21} />
          <span>
            <strong>{m.pastDue} accounts need a closer look.</strong> Review
            past-due subscribers representing {money(m.risk, 2)} in monthly
            value.
          </span>
          <span className="text-link">Review accounts</span>
        </Link>
      )}
      <section className="dashboard-panel">
        <div className="panel-title">
          <h2>Recent subscribers</h2>
          <Link to="/dashboard/users" className="text-link">
            Manage subscribers
          </Link>
        </div>
        <SubscriberRows records={subscribers.slice(0, 5)} />
      </section>
      <p className="data-note">
        Current metrics use your local subscriber records. Historical charts are
        illustrative. Active paid accounts count toward MRR; trial, paused,
        canceled and past-due accounts are excluded.
      </p>
    </>
  );
}
function Field({
  label,
  error,
  children,
}: {
  label: string;
  error?: string;
  children: ReactNode;
}) {
  const id = useId();
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      {cloneElement(
        children as ReactElement<{ id?: string; "aria-describedby"?: string }>,
        { id, "aria-describedby": error ? id + "-error" : undefined },
      )}
      {error && (
        <span id={id + "-error"} className="field-error" role="alert">
          {error}
        </span>
      )}
    </div>
  );
}
function SubscriberForm({
  existing,
  close,
}: {
  existing: Subscriber | null;
  close: () => void;
}) {
  const { subscribers, saveSubscribers, notify } = useStore();
  const [values, setValues] = useState<SubscriberInput>(
    existing
      ? { ...existing, billingAmount: invoiceValue(existing) }
      : {
          company: "",
          name: "",
          email: "",
          plan: "Grow",
          billingAmount: 49,
          status: "Active",
          interval: "Monthly",
          joined: today(),
          renewal: daysFrom(today(), 30),
        },
  );
  const [errors, setErrors] = useState<Record<string, string>>({});
  const update = (key: keyof SubscriberInput, value: string | number) =>
    setValues((v) => ({ ...v, [key]: value }));
  function submit(e: FormEvent) {
    e.preventDefault();
    const result = validateSubscriber(values, subscribers, existing?.id);
    if (!result.ok) {
      setErrors(result.errors as Record<string, string>);
      return;
    }
    try {
      const next = upsertSubscriber(subscribers, values, existing?.id);
      if (saveSubscribers(next)) {
        notify(existing ? "Subscriber updated." : "Subscriber added.");
        close();
      }
    } catch (error) {
      notify(
        error instanceof Error ? error.message : "Could not save subscriber",
        true,
      );
    }
  }
  return (
    <Modal
      title={existing ? "Edit subscriber" : "Add subscriber"}
      onClose={close}
    >
      <p className="form-note">
        All fields are required. Use the customer’s plan and actual charge per
        billing period. No payment is collected.
      </p>
      <form onSubmit={submit} noValidate>
        <div className="form-grid">
          <Field label="Company / account" error={errors.company}>
            <input
              autoFocus
              value={values.company}
              maxLength={100}
              aria-invalid={!!errors.company}
              onChange={(e) => update("company", e.target.value)}
              placeholder="Northline Studio"
              required
            />
          </Field>
          <Field label="Contact name" error={errors.name}>
            <input
              value={values.name}
              maxLength={80}
              aria-invalid={!!errors.name}
              onChange={(e) => update("name", e.target.value)}
              placeholder="Alex Morgan"
              required
            />
          </Field>
          <Field label="Email address" error={errors.email}>
            <input
              type="email"
              value={values.email}
              maxLength={160}
              aria-invalid={!!errors.email}
              onChange={(e) => update("email", e.target.value)}
              placeholder="alex@company.example"
              required
            />
          </Field>
          <Field label="Customer plan" error={errors.plan}>
            <input
              value={values.plan}
              maxLength={60}
              list="customer-plan-options"
              required
              onChange={(e) => update("plan", e.target.value)}
            />
          </Field>
          <datalist id="customer-plan-options">
            {Array.from(
              new Set([...plans, ...subscribers.map((s) => s.plan)]),
            ).map((p) => (
              <option key={p} value={p} />
            ))}
          </datalist>
          <Field
            label={`Charge per ${values.interval === "Annual" ? "year" : "month"} (USD)`}
            error={errors.billingAmount}
          >
            <input
              type="number"
              min="0"
              max="1000000"
              step="0.01"
              required
              value={
                Number.isFinite(values.billingAmount)
                  ? values.billingAmount
                  : ""
              }
              onChange={(e) =>
                update(
                  "billingAmount",
                  e.target.value === "" ? NaN : Number(e.target.value),
                )
              }
            />
          </Field>
          <Field label="Lifecycle status" error={errors.status}>
            <select
              value={values.status}
              onChange={(e) => update("status", e.target.value)}
            >
              {statuses.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </Field>
          <Field label="Billing interval" error={errors.interval}>
            <select
              value={values.interval}
              onChange={(e) => update("interval", e.target.value)}
            >
              {intervals.map((v) => (
                <option key={v}>{v}</option>
              ))}
            </select>
          </Field>
          <Field label="Signup date" error={errors.joined}>
            <input
              type="date"
              value={values.joined}
              onChange={(e) => update("joined", e.target.value)}
              required
            />
          </Field>
          <Field label="Next renewal / trial end" error={errors.renewal}>
            <input
              type="date"
              value={values.renewal}
              onChange={(e) => update("renewal", e.target.value)}
              required
            />
          </Field>
        </div>
        <div className="form-actions">
          <button type="button" className="btn" onClick={close}>
            Cancel
          </button>
          <button className="btn btn-primary" type="submit">
            {existing ? "Save changes" : "Add subscriber"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
function Subscribers() {
  const { subscribers, saveSubscribers, notify } = useStore();
  const [params] = useSearchParams();
  const [filters, setFilters] = useState({
    search: "",
    status: params.get("status") || "",
    plan: "",
    interval: "",
    sort: "name",
  });
  const [page, setPage] = useState(1);
  const [editing, setEditing] = useState<Subscriber | null | undefined>();
  const [deleting, setDeleting] = useState<Subscriber | null>(null);
  useEffect(() => {
    setFilters((f) => ({ ...f, status: params.get("status") || "" }));
    setPage(1);
  }, [params]);
  const filtered = useMemo(
    () => filterSubscribers(subscribers, filters),
    [subscribers, filters],
  );
  const pages = Math.max(1, Math.ceil(filtered.length / 8));
  const current = Math.min(page, pages);
  const records = filtered.slice((current - 1) * 8, current * 8);
  const setFilter = (key: keyof typeof filters, value: string) => {
    setFilters((f) => ({ ...f, [key]: value }));
    setPage(1);
  };
  function exportData() {
    const url = URL.createObjectURL(
      new Blob([subscriberCsv(filtered)], { type: "text/csv;charset=utf-8;" }),
    );
    const a = document.createElement("a");
    a.href = url;
    a.download = "kern-subscribers.csv";
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    notify(`Exported ${filtered.length} sample records.`);
  }
  return (
    <>
      <div className="page-toolbar">
        <p>
          {subscribers.length} subscriber records{" "}
          <span className="muted">· local demo workspace</span>
        </p>
        <div className="toolbar-actions">
          <button className="btn" onClick={exportData}>
            <ArrowDownToLine size={16} />
            Export CSV
          </button>
          <button className="btn btn-primary" onClick={() => setEditing(null)}>
            <Plus size={17} />
            Add subscriber
          </button>
        </div>
      </div>
      <section className="dashboard-panel">
        <div className="filters">
          <label className="search-field">
            <Search size={18} />
            <input
              aria-label="Search subscribers"
              placeholder="Search names, companies or emails"
              value={filters.search}
              onChange={(e) => setFilter("search", e.target.value)}
            />
            {filters.search && (
              <button
                aria-label="Clear search"
                onClick={() => setFilter("search", "")}
              >
                <X size={16} />
              </button>
            )}
          </label>
          <select
            aria-label="Filter by status"
            value={filters.status}
            onChange={(e) => setFilter("status", e.target.value)}
          >
            <option value="">All statuses</option>
            {statuses.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
          <select
            aria-label="Filter by plan"
            value={filters.plan}
            onChange={(e) => setFilter("plan", e.target.value)}
          >
            <option value="">All plans</option>
            {Array.from(new Set([...plans, ...subscribers.map((s) => s.plan)]))
              .sort()
              .map((p) => (
                <option key={p}>{p}</option>
              ))}
          </select>
          <select
            aria-label="Filter by billing interval"
            value={filters.interval}
            onChange={(e) => setFilter("interval", e.target.value)}
          >
            <option value="">All billing</option>
            {intervals.map((v) => (
              <option key={v}>{v}</option>
            ))}
          </select>
          <select
            aria-label="Sort subscribers"
            value={filters.sort}
            onChange={(e) => setFilter("sort", e.target.value)}
          >
            <option value="name">Company A–Z</option>
            <option value="renewal">Next renewal</option>
            <option value="value">Highest value</option>
          </select>
        </div>
        {Object.values({ ...filters, sort: "" }).some(Boolean) && (
          <div className="filter-summary">
            <Filter size={14} />
            {filtered.length} matching records
            <button
              onClick={() => {
                setFilters({
                  search: "",
                  status: "",
                  plan: "",
                  interval: "",
                  sort: "name",
                });
                setPage(1);
              }}
            >
              Reset filters
            </button>
          </div>
        )}
        {records.length ? (
          <SubscriberRows
            records={records}
            actions={(s) => (
              <>
                <button
                  className="icon-button"
                  aria-label={"Edit " + s.company}
                  onClick={() => setEditing(s)}
                >
                  <Pencil size={15} />
                  <span className="mobile-action-label">Edit</span>
                </button>
                <button
                  className="icon-button danger"
                  aria-label={"Delete " + s.company}
                  onClick={() => setDeleting(s)}
                >
                  <Trash2 size={15} />
                  <span className="mobile-action-label">Delete</span>
                </button>
              </>
            )}
          />
        ) : (
          <div className="empty-state">
            <UsersRound size={34} />
            <h2>No subscribers found</h2>
            <p>Try a different search or reset your filters.</p>
            <button
              className="btn"
              onClick={() => {
                setFilters({
                  search: "",
                  status: "",
                  plan: "",
                  interval: "",
                  sort: "name",
                });
                setPage(1);
              }}
            >
              Show all subscribers
            </button>
          </div>
        )}
        <div className="pagination">
          <span>
            {filtered.length ? (current - 1) * 8 + 1 : 0}–
            {Math.min(current * 8, filtered.length)} of {filtered.length}{" "}
            records
          </span>
          <div>
            <button
              className="icon-button"
              aria-label="Previous page"
              disabled={current === 1}
              onClick={() => setPage(current - 1)}
            >
              <ChevronLeft size={17} />
            </button>
            <span>
              Page {current} of {pages}
            </span>
            <button
              className="icon-button"
              aria-label="Next page"
              disabled={current === pages}
              onClick={() => setPage(current + 1)}
            >
              <ChevronRight size={17} />
            </button>
          </div>
        </div>
      </section>
      {editing !== undefined && (
        <SubscriberForm
          existing={editing}
          close={() => setEditing(undefined)}
        />
      )}
      {deleting && (
        <Modal title="Delete subscriber?" onClose={() => setDeleting(null)}>
          <p className="form-note">
            Delete <strong>{deleting.company}</strong> from this local demo?
            This removes the current account record, not the illustrative
            historical analytics.
          </p>
          <div className="form-actions">
            <button className="btn" onClick={() => setDeleting(null)}>
              Keep subscriber
            </button>
            <button
              className="btn btn-danger"
              onClick={() => {
                if (
                  saveSubscribers(
                    subscribers.filter((s) => s.id !== deleting.id),
                  )
                ) {
                  notify("Subscriber deleted.");
                  setDeleting(null);
                }
              }}
            >
              Delete subscriber
            </button>
          </div>
        </Modal>
      )}
    </>
  );
}
function Renewals() {
  const { subscribers } = useStore();
  const [windowDays, setWindowDays] = useState(7);
  const due = subscribers
    .filter(
      (s) =>
        s.status === "Past due" ||
        (s.status === "Active" &&
          s.renewal >= today() &&
          s.renewal <= daysFrom(today(), windowDays)),
    )
    .sort((a, b) => a.renewal.localeCompare(b.renewal));
  return (
    <>
      <div className="page-toolbar">
        <p>Upcoming renewals and overdue follow-ups.</p>
        <select
          aria-label="Renewal window"
          value={windowDays}
          onChange={(e) => setWindowDays(Number(e.target.value))}
        >
          {[7, 30, 90].map((n) => (
            <option key={n} value={n}>
              Next {n} days
            </option>
          ))}
        </select>
      </div>
      <section className="dashboard-panel">
        <div className="panel-title">
          <h2>{due.length} accounts on your radar</h2>
          <Link className="text-link" to="/dashboard/users">
            Manage records
          </Link>
        </div>
        {due.length ? (
          <SubscriberRows records={due} />
        ) : (
          <div className="empty-state">
            <CalendarDays size={32} />
            <h2>Nothing due in this window</h2>
            <p>
              Try a longer period or add a subscriber with an upcoming renewal.
            </p>
          </div>
        )}
      </section>
      <p className="data-note">
        Past-due accounts are included in every window. Kern does not send
        reminders or retry payments in this demo.
      </p>
    </>
  );
}
function Profile() {
  const { workspace, saveWorkspace, notify } = useStore();
  const [form, setForm] = useState(workspace);
  const [error, setError] = useState("");
  function submit(e: FormEvent) {
    e.preventDefault();
    const parsed = workspaceSchema.safeParse(form);
    if (!parsed.success) {
      setError(parsed.error.issues[0].message);
      return;
    }
    if (
      saveWorkspace({
        ...workspace,
        name: parsed.data.name,
        email: parsed.data.email,
        company: parsed.data.company,
        role: parsed.data.role,
      })
    ) {
      setError("");
      notify("Profile saved.");
    }
  }
  return (
    <section className="dashboard-panel settings-panel">
      <div className="profile-banner">
        <Avatar name={form.name} />
        <div>
          <h2>Your profile</h2>
          <p className="muted">Workspace details used in this local demo.</p>
        </div>
      </div>
      <form onSubmit={submit} noValidate>
        <div className="form-grid">
          {(
            [
              { key: "name", label: "Full name" },
              { key: "email", label: "Work email" },
              { key: "company", label: "Company name" },
              { key: "role", label: "Role / title" },
            ] as const
          ).map(({ key, label }) => (
            <Field label={label} key={key}>
              <input
                type={key === "email" ? "email" : "text"}
                required={key !== "role"}
                maxLength={key === "email" ? 160 : 80}
                value={form[key]}
                onChange={(e) =>
                  setForm((v) => ({ ...v, [key]: e.target.value }))
                }
              />
            </Field>
          ))}
        </div>
        {error && (
          <p className="field-error" role="alert">
            {error}
          </p>
        )}
        <div className="form-actions">
          <button className="btn btn-primary" type="submit">
            Save profile
          </button>
        </div>
      </form>
      <p className="data-note">
        This is an editable demo profile, not an authenticated identity. Use
        fictional information.
      </p>
    </section>
  );
}
function Settings() {
  const { workspace, saveWorkspace, notify, reset } = useStore();
  const [form, setForm] = useState<Workspace>(workspace);
  const [confirm, setConfirm] = useState(false);
  useEffect(() => setForm(workspace), [workspace]);
  const toggle = (key: "notifications" | "weeklyDigest") =>
    setForm((v) => ({ ...v, [key]: !v[key] }));
  return (
    <>
      <section className="dashboard-panel settings-panel">
        <h2>Workspace preferences</h2>
        <p className="form-note">
          Saved in this browser. Notification preferences are illustrative; no
          emails are sent.
        </p>
        {(
          [
            {
              key: "notifications",
              title: "Renewal notifications",
              desc: "Remember your preference for upcoming-renewal alerts.",
            },
            {
              key: "weeklyDigest",
              title: "Weekly summary",
              desc: "Remember your preference for a subscriber activity digest.",
            },
          ] as const
        ).map((item) => (
          <div className="setting-row" key={item.key}>
            <div>
              <strong>{item.title}</strong>
              <p>{item.desc}</p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={form[item.key]}
              aria-label={item.title}
              className={"switch " + (form[item.key] ? "on" : "")}
              onClick={() => toggle(item.key)}
            >
              <span />
            </button>
          </div>
        ))}
        <div className="setting-row">
          <div>
            <strong>Appearance</strong>
            <p>Default to the view that works best for you.</p>
          </div>
          <select
            aria-label="Appearance"
            value={form.theme}
            onChange={(e) =>
              setForm((v) => ({
                ...v,
                theme: e.target.value as "dark" | "light",
              }))
            }
          >
            <option value="dark">Dark</option>
            <option value="light">Light</option>
          </select>
        </div>
        <div className="form-actions">
          <button
            className="btn btn-primary"
            onClick={() => {
              if (saveWorkspace(form)) notify("Workspace preferences saved.");
            }}
          >
            Save preferences
          </button>
        </div>
      </section>
      <section className="dashboard-panel settings-panel">
        <h2>Demo data</h2>
        <p className="form-note">
          Restore the original sample subscriber records. This replaces edits in
          this browser and keeps your workspace profile.
        </p>
        <button className="btn" onClick={() => setConfirm(true)}>
          <RotateCcw size={16} />
          Restore sample records
        </button>
      </section>
      {confirm && (
        <Modal title="Restore demo records?" onClose={() => setConfirm(false)}>
          <p className="form-note">
            Current subscriber changes will be replaced with the original sample
            dataset. Your workspace profile and preferences will stay.
          </p>
          <div className="form-actions">
            <button className="btn" onClick={() => setConfirm(false)}>
              Cancel
            </button>
            <button
              className="btn btn-primary"
              onClick={() => {
                reset();
                setConfirm(false);
              }}
            >
              Restore records
            </button>
          </div>
        </Modal>
      )}
    </>
  );
}
export default function Dashboard() {
  const { workspace } = useStore();
  const location = useLocation();
  const [mobile, setMobile] = useState(false);
  const path = location.pathname;
  const route = path.split("/")[2] || "overview";
  const titles: Record<string, [string, string]> = {
    overview: [
      "Business overview",
      "A clear view of the accounts behind your recurring revenue.",
    ],
    users: [
      "Subscribers",
      "A working directory, from first trial to next renewal.",
    ],
    renewals: [
      "Renewal watch",
      "Keep upcoming dates and past-due accounts in view.",
    ],
    retention: [
      "Retention",
      "Follow subscriber cohorts across their lifecycle.",
    ],
    profile: ["Your profile", "Make this workspace yours."],
    settings: ["Settings", "Preferences and demo controls."],
  };
  const heading = titles[route] || titles.overview;
  return (
    <div className="app-shell">
      <aside className="app-sidebar">
        <Logo />
        <div className="workspace-label">
          <span className="company-square">{workspace.company[0]}</span>
          <div>
            <strong>{workspace.company}</strong>
            <span>{workspace.plan} workspace</span>
          </div>
        </div>
        <div className="side-caption">WORKSPACE</div>
        <nav aria-label="Dashboard navigation">
          <NavItems />
        </nav>
        <div className="sidebar-bottom">
          <Link to="/" className="app-nav-item">
            <LogOut size={18} />
            Back to website
          </Link>
          <div className="demo-label">
            DEMO WORKSPACE
            <br />
            <span>Local data. No live billing.</span>
          </div>
        </div>
      </aside>
      <div className="app-content">
        <header className="app-topbar">
          <div className="flex items-center gap-3">
            <button
              className="icon-button mobile-toggle"
              onClick={() => setMobile(true)}
              aria-label="Open navigation"
            >
              <Menu size={20} />
            </button>
            <span className="breadcrumb">
              Workspace <span>/</span> {heading[0]}
            </span>
          </div>
          <div className="flex items-center gap-3">
            <span className="local-indicator">Local demo</span>
            <ThemeButton />
            <Link to="/dashboard/profile" aria-label="Open profile">
              <Avatar name={workspace.name} />
            </Link>
          </div>
        </header>
        <main id="main-content" className="app-main">
          <div className="page-heading">
            <div className="eyebrow">{workspace.company}</div>
            <h1>{heading[0]}</h1>
            <p>{heading[1]}</p>
          </div>
          {route === "overview" ? (
            <Overview />
          ) : route === "users" ? (
            <Subscribers />
          ) : route === "renewals" ? (
            <Renewals />
          ) : route === "retention" ? (
            <>
              <CohortGrid />
              <p className="data-note">
                Illustrative historical retention; blank future periods have not
                elapsed.
              </p>
              <div className="dashboard-panel">
                <RevenueChart />
              </div>
            </>
          ) : route === "profile" ? (
            <Profile />
          ) : route === "settings" ? (
            <Settings />
          ) : (
            <Overview />
          )}
          <footer className="app-footer">
            <span>Kern · subscriber operations</span>
            <span>USD · fictional records · saved on this device</span>
          </footer>
        </main>
      </div>
      {mobile && (
        <Modal title="Workspace navigation" onClose={() => setMobile(false)}>
          <nav
            className="mobile-app-nav"
            aria-label="Mobile dashboard navigation"
          >
            <NavItems close={() => setMobile(false)} />
            <Link
              to="/"
              className="app-nav-item"
              onClick={() => setMobile(false)}
            >
              Back to website
            </Link>
          </nav>
        </Modal>
      )}
    </div>
  );
}
