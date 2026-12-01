import { useState } from "react";
import { Link } from "react-router-dom";
import {
  CalendarDays,
  ChartNoAxesCombined,
  CheckCircle2,
  Filter,
  GitBranch,
  Menu,
  RefreshCw,
  ShieldCheck,
  UserRoundPlus,
  UsersRound,
  X,
} from "lucide-react";
import { Logo, ThemeButton, Avatar, Badge, CheckItem } from "../components/UI";
import { CohortGrid, RevenueChart } from "../components/Analytics";
import { Stats, SubscriberRows, Upcoming } from "../components/SubscriberUI";
import { useStore } from "../lib/store";
import {
  annualPrices,
  displayDate,
  metrics,
  money,
  invoiceValue,
  plans,
  type Plan,
} from "../lib/data";

export function SiteNav() {
  const [open, setOpen] = useState(false);
  return (
    <header className="site-header rule">
      <div className="wrap nav">
        <Logo />
        <nav className="navlinks" aria-label="Main navigation">
          <a href="/#product">Product</a>
          <a href="/#lifecycle">Lifecycle</a>
          <a href="/#pricing">Pricing</a>
          <a href="/#faq">FAQ</a>
        </nav>
        <div className="nav-actions">
          <ThemeButton />
          <Link className="btn btn-primary" to="/dashboard">
            Open workspace
          </Link>
          <button
            className="icon-button mobile-toggle"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            onClick={() => setOpen(!open)}
          >
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>
      {open && (
        <nav className="site-mobile-nav" aria-label="Mobile main navigation">
          {["product", "lifecycle", "pricing", "faq"].map((s) => (
            <a key={s} href={"/#" + s} onClick={() => setOpen(false)}>
              {s === "faq" ? "FAQ" : s[0].toUpperCase() + s.slice(1)}
            </a>
          ))}
          <Link to="/get-started" onClick={() => setOpen(false)}>
            Set up workspace
          </Link>
        </nav>
      )}
    </header>
  );
}
export function SiteFooter() {
  return (
    <footer className="rule">
      <div className="wrap footer">
        <div className="footertop">
          <Logo />
          <nav className="footerlinks" aria-label="Footer">
            <a href="/#product">Product</a>
            <a href="/#how">How it works</a>
            <a href="/#pricing">Pricing</a>
            <a href="/#faq">FAQ</a>
            <Link to="/get-started">Get started</Link>
            <Link to="/dashboard">Workspace</Link>
          </nav>
        </div>
        <div className="footerbottom">
          <span>© 2026 Kern. A subscriber operations concept.</span>
          <span>Assessment demo · fictional data · no live billing</span>
        </div>
        <div className="watermark" aria-hidden="true">
          kern
        </div>
      </div>
    </footer>
  );
}
function Preview() {
  const { subscribers, workspace } = useStore();
  const [view, setView] = useState("Overview");
  return (
    <div className="preview" id="workspace-preview">
      <div className="windowbar">
        <span className="mono">
          kern / {workspace.company.toLowerCase().replaceAll(" ", "-")}
        </span>
        <span>Interactive sample</span>
      </div>
      <div className="workspace">
        <aside className="sidebar">
          <div className="workspace-brand">
            <img src="/kern-symbol.svg" alt="" />
            <strong>{workspace.company}</strong>
          </div>
          <div className="side-caption">WORKSPACE</div>
          {[
            { label: "Overview", Icon: ChartNoAxesCombined },
            { label: "Subscribers", Icon: UsersRound },
            { label: "Renewals", Icon: CalendarDays },
            { label: "Retention", Icon: RefreshCw },
          ].map(({ label, Icon }) => (
            <button
              key={label}
              className={"side-item " + (view === label ? "active" : "")}
              onClick={() => setView(label)}
            >
              <Icon size={16} />
              {label}
            </button>
          ))}
          <div className="side-foot">
            <Link className="text-link" to="/dashboard">
              Open full workspace
            </Link>
          </div>
        </aside>
        <div className="mainpanel">
          <div className="appheader">
            <div>
              <div className="tiny-label">Your subscriber desk</div>
              <h3>{view === "Overview" ? "Business overview" : view}</h3>
            </div>
            <Link className="btn" to="/dashboard/users">
              <UserRoundPlus size={15} />
              Manage
            </Link>
          </div>
          <Stats compact />
          {view === "Overview" ? (
            <div className="appmiddle">
              <RevenueChart compact />
              <Upcoming compact />
            </div>
          ) : view === "Retention" ? (
            <CohortGrid />
          ) : null}
          {view !== "Retention" && (
            <SubscriberRows
              records={subscribers
                .filter(
                  (s) =>
                    view !== "Renewals" ||
                    s.status === "Past due" ||
                    s.status === "Active",
                )
                .slice(0, 4)}
            />
          )}
          <div className="app-bottom">
            <span>Sample records · no real payments.</span>
            <Link to="/dashboard">Explore the complete workspace</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
export function Pricing({ selected }: { selected?: Plan }) {
  const [annual, setAnnual] = useState(false);
  const benefits: Record<Plan, string[]> = {
    Launch: [
      "Up to 250 subscriber records",
      "Search, filters and CSV export",
      "Renewal watch and overview",
    ],
    Grow: [
      "Up to 2,500 subscriber records",
      "Everything in Launch",
      "Revenue movements and cohorts",
    ],
    Scale: [
      "Up to 10,000 subscriber records",
      "Everything in Grow",
      "Expanded reporting history",
    ],
  };
  return (
    <>
      <div className="pricingtop">
        <div>
          <div className="eyebrow">Choose your workspace</div>
          <h2 className="big">
            Start with the view
            <br />
            you need.
          </h2>
        </div>
        <div className="billing" aria-label="Kern billing interval">
          <button
            aria-pressed={!annual}
            className={!annual ? "selected" : ""}
            onClick={() => setAnnual(false)}
          >
            Monthly
          </button>
          <button
            aria-pressed={annual}
            className={annual ? "selected" : ""}
            onClick={() => setAnnual(true)}
          >
            Yearly · save 20%
          </button>
        </div>
      </div>
      <div className="pricing-grid">
        {plans.map((p) => (
          <article
            key={p}
            className={"priceplan " + (p === "Grow" ? "featured" : "")}
          >
            <div className="plan-label">
              <h3>{p}</h3>
              {p === "Grow" && <span className="plan-tag">More context</span>}
            </div>
            <p>
              {p === "Launch"
                ? "For a small subscriber base and a clear view of what’s next."
                : p === "Grow"
                  ? "For teams following revenue movements and retention."
                  : "For a larger subscriber operation and a longer analytical view."}
            </p>
            <div className="price">
              {money(
                annual
                  ? annualPrices[p] / 12
                  : { Launch: 19, Grow: 49, Scale: 99 }[p],
                annual ? 2 : 0,
              )}
              <span> / month</span>
            </div>
            <div className="billnote">
              {annual
                ? money(annualPrices[p], 2) + " billed yearly"
                : "Billed monthly"}
            </div>
            <Link
              className={"btn " + (p === "Grow" ? "btn-primary" : "")}
              to={
                "/get-started?plan=" +
                p +
                "&billing=" +
                (annual ? "Annual" : "Monthly")
              }
            >
              {selected === p ? "Continue with " + p : "Choose " + p}
            </Link>
            <ul>
              {benefits[p].map((b) => (
                <CheckItem key={b}>{b}</CheckItem>
              ))}
            </ul>
          </article>
        ))}
      </div>
      <p className="pricing-note">
        Illustrative Kern pricing. Setup creates a local demo workspace, with no
        checkout or payment. Plan limits are not enforced in this assessment.
      </p>
    </>
  );
}
const faq = [
  [
    "What can I do in the workspace?",
    "Add, edit and delete sample subscribers, combine search and filters, export records, review upcoming renewals, and save profile and workspace preferences. Changes persist in this browser.",
  ],
  [
    "Does Kern charge my subscribers?",
    "No. This assessment uses mock data. It does not connect to payment gateways, send invoices, retry payments or collect card information.",
  ],
  [
    "How is monthly recurring revenue calculated?",
    "Active paid subscriptions contribute their monthly price. Annual prices are divided by twelve. Trial, paused, canceled and past-due accounts are excluded from the current MRR total; past-due monthly value is shown separately as at risk.",
  ],
  [
    "Will changes survive a refresh?",
    "Yes, when browser storage is available. Your demo records and preferences are stored locally on this device. Private browsing or clearing site data can remove them. Storage errors are reported rather than shown as successful saves.",
  ],
  [
    "Can I export subscriber records?",
    "Yes. The subscriber directory exports the currently filtered records as CSV. Values are escaped and spreadsheet-formula prefixes are neutralised. Use fictional records in this demonstration.",
  ],
  [
    "Is this a production billing system?",
    "No. Production use needs server-side authentication, authorisation, validation, a shared database and verified billing integrations. This frontend demo has no protected server and must not contain sensitive customer data.",
  ],
];
export default function Landing() {
  const { subscribers } = useStore();
  const m = metrics(subscribers);
  const watch = subscribers
    .filter((s) => s.status === "Active" || s.status === "Past due")
    .slice(0, 3);
  return (
    <>
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>
      <div className="intro-line" aria-hidden="true" />
      <SiteNav />
      <main id="main-content">
        <section className="hero">
          <div className="wrap">
            <div className="hero-top">
              <div>
                <div className="eyebrow">Subscriber operations, in focus</div>
                <h1>
                  <span className="clip">
                    <span>Every renewal.</span>
                  </span>
                  <span className="clip">
                    <span>On your radar.</span>
                  </span>
                </h1>
                <p className="hero-copy">
                  Know who’s active, what’s overdue, and where recurring revenue
                  is heading. Follow each subscriber from their first trial to
                  their next renewal.
                </p>
                <div className="hero-actions">
                  <Link className="btn btn-primary" to="/get-started">
                    Set up your workspace
                  </Link>
                  <Link className="btn" to="/dashboard">
                    Explore the demo
                  </Link>
                </div>
                <p className="hero-note">
                  Sample data. No card needed. Ready to explore.
                </p>
              </div>
              <div className="radar">
                <div className="mono green">RENEWAL WATCH</div>
                <h3>The accounts behind the dates.</h3>
                <p className="radar-explainer">
                  Amounts due per billing period · USD
                </p>
                {watch.map((s) => (
                  <div className="radar-row" key={s.id}>
                    <Avatar name={s.company} />
                    <div>
                      <strong>{s.company}</strong>
                      <small>
                        {s.plan} · {s.interval}
                      </small>
                    </div>
                    <div className="radar-amount">
                      {money(invoiceValue(s), 2)}
                      <small>
                        {s.status === "Past due" ? (
                          <Badge status={s.status} />
                        ) : (
                          displayDate(s.renewal)
                        )}
                      </small>
                    </div>
                  </div>
                ))}
                <div className="radar-bottom">
                  <b>{m.renewing} upcoming renewals</b> in your sample
                  workspace.
                </div>
              </div>
            </div>
            <div className="preview-caption">
              <span className="mono">THE WORKSPACE / LIVE LOCAL RECORDS</span>
              <span>Sample data · USD</span>
            </div>
            <Preview />
            <div className="preview-footer">
              <span>
                <UsersRound size={16} />
                Subscriber history
              </span>
              <span>
                <CalendarDays size={16} />
                Renewal watch
              </span>
              <span>
                <ChartNoAxesCombined size={16} />
                Revenue movements
              </span>
              <span>
                <ShieldCheck size={16} />
                Clear data boundaries
              </span>
            </div>
          </div>
        </section>
        <section className="section rule" id="product">
          <div className="wrap">
            <div className="sectionhead">
              <div>
                <div className="eyebrow">More context. Better decisions.</div>
                <h2>
                  The total is useful.
                  <br />
                  The changes matter.
                </h2>
              </div>
              <p>
                A growing revenue number can hide lost subscribers. Keep new
                business, upgrades, downgrades and cancellations visible as
                separate movements.
              </p>
            </div>
            <div className="feature-layout">
              <div>
                {[
                  {
                    Icon: UsersRound,
                    title: "A record with a timeline.",
                    text: "Keep plans, billing intervals, lifecycle status and next renewal together. Search an account and understand where it stands.",
                  },
                  {
                    Icon: CalendarDays,
                    title: "Know what comes due.",
                    text: "Separate upcoming renewals from overdue accounts. Review the amount and subscriber before taking the next step.",
                  },
                  {
                    Icon: Filter,
                    title: "Find the accounts that need you.",
                    text: "Filter by plan, status or billing interval. Move from an overview to the specific subscribers behind it.",
                  },
                ].map(({ Icon, title, text }) => (
                  <article className="feature-row" key={title}>
                    <Icon size={24} />
                    <div>
                      <h3>{title}</h3>
                      <p>{text}</p>
                    </div>
                  </article>
                ))}
              </div>
              <div className="movement">
                <div className="mono muted">REVENUE BRIDGE / ILLUSTRATIVE</div>
                <h3>What moved this month?</h3>
                {[
                  { name: "New", value: 2420, width: 88 },
                  { name: "Expansion", value: 1180, width: 46 },
                  { name: "Contraction", value: -410, width: 22 },
                  { name: "Churn", value: -1300, width: 34 },
                ].map((row) => (
                  <div className="movement-row" key={row.name}>
                    <span>{row.name}</span>
                    <div className="bar-track">
                      <div
                        className={"bar-fill " + (row.value < 0 ? "loss" : "")}
                        style={{ width: row.width + "%" }}
                      />
                    </div>
                    <span className={row.value > 0 ? "green" : "muted"}>
                      {row.value > 0 ? "+" : "−"}
                      {money(Math.abs(row.value))}
                    </span>
                  </div>
                ))}
                <div className="movement-total">
                  <span>Net MRR movement</span>
                  <strong>+$1,890</strong>
                </div>
                <p className="tiny-label">
                  Illustrative historical example, distinct from current
                  subscriber metrics.
                </p>
              </div>
            </div>
          </div>
        </section>
        <section className="lifecycle-band" id="lifecycle">
          <div className="wrap">
            <div className="eyebrow">The subscriber lifecycle</div>
            <h2>
              A subscription is a journey.
              <br />
              Keep the whole thing in view.
            </h2>
            <div className="flow">
              {[
                {
                  Icon: UserRoundPlus,
                  title: "Trial starts",
                  text: "Track signup and trial end dates. Keep trial users separate from paid revenue.",
                },
                {
                  Icon: CheckCircle2,
                  title: "Account activates",
                  text: "Attach a plan and billing interval. Record recurring value and the next renewal.",
                },
                {
                  Icon: RefreshCw,
                  title: "Renewal approaches",
                  text: "See what’s due next. Review status and keep your renewal queue current.",
                },
                {
                  Icon: ChartNoAxesCombined,
                  title: "The picture changes",
                  text: "Review retention and revenue as subscribers renew, change plans or leave.",
                },
              ].map(({ Icon, title, text }, i) => (
                <article className="flow-node" key={title}>
                  <div className={"flow-icon " + (i === 1 ? "active" : "")}>
                    <Icon size={22} />
                  </div>
                  <h3>{title}</h3>
                  <p>{text}</p>
                </article>
              ))}
            </div>
            <div className="flow-branch">
              <GitBranch size={26} />
              <span>
                <strong>Not every renewal goes to plan.</strong> Past-due
                accounts stay visible for review. Record recovery or
                cancellation while keeping a clear account record.
              </span>
            </div>
          </div>
        </section>
        <section className="section rule">
          <div className="wrap retention">
            <div>
              <div className="eyebrow">Retention, over time</div>
              <h2>
                See who stays.
                <br />
                And when they leave.
              </h2>
              <p>
                Group subscribers by signup month and follow retention across
                their lifecycle. See whether a new signup cohort is staying
                longer than the last.
              </p>
              <Link className="btn" to="/dashboard/retention">
                Explore retention
              </Link>
            </div>
            <CohortGrid />
          </div>
        </section>
        <section className="section rule" id="how">
          <div className="wrap">
            <div className="eyebrow">How it works</div>
            <h2 className="big">
              From subscriber list
              <br />
              to working overview.
            </h2>
            <div className="setup">
              {[
                {
                  Icon: UsersRound,
                  title: "Set up your workspace.",
                  text: "Choose a Kern plan, name your company and open a local demo. No payment or real account is created.",
                },
                {
                  Icon: CalendarDays,
                  title: "Make the records yours.",
                  text: "Add sample subscribers, choose their plans and update lifecycle statuses. Search, filter and export the directory.",
                },
                {
                  Icon: ChartNoAxesCombined,
                  title: "Review what comes next.",
                  text: "Check upcoming renewals, monthly value at risk and historical patterns. Keep your workspace preferences saved.",
                },
              ].map(({ Icon, title, text }) => (
                <article className="setup-item" key={title}>
                  <Icon size={28} />
                  <h3>{title}</h3>
                  <p>{text}</p>
                </article>
              ))}
            </div>
          </div>
        </section>
        <section className="section rule" id="pricing">
          <div className="wrap">
            <Pricing />
          </div>
        </section>
        <section className="section rule">
          <div className="wrap">
            <div className="eyebrow">The work behind the numbers</div>
            <div className="sectionhead">
              <h2>
                A view for the people
                <br />
                running subscriptions.
              </h2>
              <p>
                Illustrative testimonials describe the intended use case. They
                are not endorsements from real customers.
              </p>
            </div>
            <div className="quotes">
              {[
                {
                  quote:
                    "I’d start with the renewal queue. It puts the account, amount and date together, so I know what to review first.",
                  person: "The operations perspective",
                },
                {
                  quote:
                    "The revenue bridge helps separate a good signup month from actual retention. Those are different conversations.",
                  person: "The founder perspective",
                },
              ].map((q) => (
                <article className="quote" key={q.person}>
                  <span className="quote-mark">“</span>
                  <blockquote>{q.quote}</blockquote>
                  <div className="quote-person">
                    {q.person}
                    <span>Illustrative customer scenario</span>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
        <section className="section rule" id="faq">
          <div className="wrap faqgrid">
            <div>
              <div className="eyebrow">Before you open it</div>
              <h2>
                A few things
                <br />
                worth knowing.
              </h2>
              <p>
                Clear scope, useful data and no surprises about what the demo
                does.
              </p>
            </div>
            <div>
              {faq.map(([q, a], i) => (
                <details
                  className="faq-item"
                  key={q}
                  open={i === 0 ? true : undefined}
                >
                  <summary>{q}</summary>
                  <p>{a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>
        <section className="wrap closing">
          <div>
            <h2>
              Make the next
              <br />
              renewal a clear one.
            </h2>
            <p>
              Start with the demo. Follow the subscribers behind the numbers.
            </p>
          </div>
          <Link className="btn btn-primary" to="/get-started">
            Create your demo workspace
          </Link>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
