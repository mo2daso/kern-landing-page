import { useEffect, useRef, useState, type FormEvent } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { CheckCircle2, ShieldCheck } from "lucide-react";
import { SiteNav, SiteFooter } from "./Landing";
import {
  annualPrices,
  monthlyPrices,
  money,
  plans,
  workspaceSchema,
  type Plan,
} from "../lib/data";
import { useStore } from "../lib/store";
export default function GetStarted() {
  const [params] = useSearchParams();
  const { workspace, saveWorkspace, notify } = useStore();
  const [step, setStep] = useState(0);
  const stepHeading = useRef<HTMLHeadingElement>(null);
  const firstRender = useRef(true);
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    stepHeading.current?.focus({ preventScroll: true });
    stepHeading.current?.scrollIntoView({
      block: "start",
      behavior: "instant",
    });
  }, [step]);
  const [plan, setPlan] = useState<Plan>(
    plans.includes(params.get("plan") as Plan)
      ? (params.get("plan") as Plan)
      : "Grow",
  );
  const [annual, setAnnual] = useState(params.get("billing") === "Annual");
  const [form, setForm] = useState({ company: "", name: "", email: "" });
  const [error, setError] = useState("");
  function review(e: FormEvent) {
    e.preventDefault();
    const result = workspaceSchema.safeParse({ ...workspace, ...form, plan });
    if (!result.success) {
      setError(result.error.issues[0].message);
      return;
    }
    setError("");
    setStep(1);
  }
  function create() {
    if (
      saveWorkspace({
        ...workspace,
        ...form,
        email: form.email.trim().toLowerCase(),
        plan,
      })
    ) {
      notify("Demo workspace configured.");
      setStep(2);
    }
  }
  return (
    <>
      <SiteNav />
      <main className="onboard wrap" id="main-content">
        <div className="onboard-copy">
          <div className="eyebrow">Your subscriber desk</div>
          <h1>
            {step === 2
              ? "Your workspace is ready."
              : "A clearer view starts here."}
          </h1>
          <p>
            Choose a workspace plan and use fictional business details to
            personalise your local demo.
          </p>
          <div className="onboard-boundary">
            <ShieldCheck size={22} />
            <span>
              No card. No real account. Nothing is sent to a server. Your
              changes stay in this browser.
            </span>
          </div>
          <ol className="steps-indicator" aria-label="Setup progress">
            {["Workspace details", "Review your plan", "Open workspace"].map(
              (s, i) => (
                <li key={s} className={step >= i ? "current" : ""}>
                  <span>{step > i ? <CheckCircle2 size={15} /> : i + 1}</span>
                  {s}
                </li>
              ),
            )}
          </ol>
        </div>
        <section className="dashboard-panel onboard-form">
          {step === 0 ? (
            <form onSubmit={review} noValidate>
              <h2 ref={stepHeading} tabIndex={-1}>
                Workspace details
              </h2>
              <p className="form-note">
                Use sample information, such as alex@studio.example.
              </p>
              {(
                [
                  {
                    key: "company",
                    label: "Company name",
                    placeholder: "Northline Studio",
                  },
                  {
                    key: "name",
                    label: "Your name",
                    placeholder: "Alex Morgan",
                  },
                  {
                    key: "email",
                    label: "Work email",
                    placeholder: "alex@studio.example",
                  },
                ] as const
              ).map((f) => (
                <label className="field" key={f.key}>
                  <span>{f.label}</span>
                  <input
                    type={f.key === "email" ? "email" : "text"}
                    value={form[f.key]}
                    maxLength={f.key === "email" ? 160 : 80}
                    placeholder={f.placeholder}
                    onChange={(e) =>
                      setForm((v) => ({ ...v, [f.key]: e.target.value }))
                    }
                    required
                  />
                </label>
              ))}
              <label className="field">
                <span>Kern workspace plan</span>
                <select
                  value={plan}
                  onChange={(e) => setPlan(e.target.value as Plan)}
                >
                  {plans.map((p) => (
                    <option key={p}>{p}</option>
                  ))}
                </select>
              </label>
              <label className="field">
                <span>Billing illustration</span>
                <select
                  value={annual ? "Annual" : "Monthly"}
                  onChange={(e) => setAnnual(e.target.value === "Annual")}
                >
                  <option>Monthly</option>
                  <option>Annual</option>
                </select>
              </label>
              {error && (
                <p className="field-error" role="alert">
                  {error}
                </p>
              )}
              <button type="submit" className="btn btn-primary w-full">
                Review workspace
              </button>
            </form>
          ) : step === 1 ? (
            <>
              <h2 ref={stepHeading} tabIndex={-1}>
                Review your workspace
              </h2>
              <dl className="review-list">
                <div>
                  <dt>Company</dt>
                  <dd>{form.company}</dd>
                </div>
                <div>
                  <dt>Owner</dt>
                  <dd>{form.name}</dd>
                </div>
                <div>
                  <dt>Email</dt>
                  <dd>{form.email}</dd>
                </div>
                <div>
                  <dt>Plan</dt>
                  <dd>{plan}</dd>
                </div>
                <div>
                  <dt>Illustrative price</dt>
                  <dd>
                    {money(
                      annual ? annualPrices[plan] : monthlyPrices[plan],
                      2,
                    )}{" "}
                    / {annual ? "year" : "month"}
                  </dd>
                </div>
              </dl>
              <p className="form-note">
                The demo does not take payment or enforce plan limits.
                Subscriber records start with a fictional sample dataset.
              </p>
              <div className="form-actions">
                <button className="btn" onClick={() => setStep(0)}>
                  Back
                </button>
                <button className="btn btn-primary" onClick={create}>
                  Create demo workspace
                </button>
              </div>
            </>
          ) : (
            <div className="setup-success">
              <CheckCircle2 size={48} />
              <h2 ref={stepHeading} tabIndex={-1}>
                Welcome to {form.company}.
              </h2>
              <p>
                Your {plan} demo workspace is configured. Start with sample
                subscribers, then add or edit fictional records.
              </p>
              <Link className="btn btn-primary" to="/dashboard">
                Open your workspace
              </Link>
              <Link className="text-link" to="/dashboard/users">
                Go to subscribers
              </Link>
            </div>
          )}
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
