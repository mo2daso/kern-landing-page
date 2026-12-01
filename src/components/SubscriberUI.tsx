import { Link } from "react-router-dom";
import { Avatar, Badge } from "./UI";
import { useStore } from "../lib/store";
import {
  daysFrom,
  displayDate,
  metrics,
  money,
  monthlyValue,
  invoiceValue,
  today,
  type Subscriber,
} from "../lib/data";
import type { ReactNode } from "react";
export function Stats({ compact = false }: { compact?: boolean }) {
  const { subscribers } = useStore();
  const m = metrics(subscribers);
  return (
    <div className={"metrics " + (compact ? "compact-metrics" : "")}>
      {[
        {
          label: "Monthly recurring revenue",
          value: money(m.mrr, 2),
          note: money(m.arr) + " annualised",
        },
        {
          label: "Active subscribers",
          value: String(m.active),
          note: m.trial + " accounts on trial",
        },
        {
          label: "Renewing this week",
          value: String(m.renewing),
          note: "Active accounts · next 7 days",
        },
        {
          label: "Monthly value at risk",
          value: money(m.risk, 2),
          note: m.pastDue + " past-due accounts",
        },
      ].map((item) => (
        <div className="metric" key={item.label}>
          <span>{item.label}</span>
          <strong>{item.value}</strong>
          <small className="neutral">{item.note}</small>
        </div>
      ))}
    </div>
  );
}
export function Upcoming({ compact = false }: { compact?: boolean }) {
  const { subscribers } = useStore();
  const upcoming = subscribers
    .filter(
      (s) =>
        s.status === "Active" &&
        s.renewal >= today() &&
        s.renewal <= daysFrom(today(), 7),
    )
    .sort((a, b) => a.renewal.localeCompare(b.renewal));
  return (
    <div className={"renewal-list " + (!compact ? "full-renewals" : "")}>
      <div className="panel-title">
        <strong>Upcoming renewals</strong>
        <Link className="text-link" to="/dashboard/renewals">
          View all
        </Link>
      </div>
      <p className="renewal-value-note">Amounts due per billing period · USD</p>
      {upcoming.slice(0, 4).map((s) => (
        <div className="radar-row" key={s.id}>
          <Avatar name={s.company} />
          <div>
            <strong>{s.company}</strong>
            <small>
              {displayDate(s.renewal)} · {s.interval}
            </small>
          </div>
          <span className="radar-amount">{money(invoiceValue(s), 2)}</span>
        </div>
      ))}
      {!upcoming.length && (
        <p className="muted text-sm py-6">
          No active renewals in the next seven days.
        </p>
      )}
    </div>
  );
}
export function SubscriberRows({
  records,
  actions,
}: {
  records: Subscriber[];
  actions?: (s: Subscriber) => ReactNode;
}) {
  return (
    <>
      <div className="subscriber-cards">
        {records.map((s) => (
          <article className="subscriber-card" key={s.id}>
            <div className="subscriber-card-heading">
              <div className="subscriber-cell">
                <Avatar name={s.company} />
                <div>
                  <strong>{s.company}</strong>
                  <span>{s.name}</span>
                </div>
              </div>
              <Badge status={s.status} />
            </div>
            <p className="subscriber-card-email">{s.email}</p>
            <dl>
              <div>
                <dt>Customer plan</dt>
                <dd>{s.plan}</dd>
              </div>
              <div>
                <dt>Billing</dt>
                <dd>{s.interval}</dd>
              </div>
              <div>
                <dt>Monthly value</dt>
                <dd>
                  {s.status === "Trial" ? "—" : money(monthlyValue(s), 2)}
                </dd>
              </div>
              <div>
                <dt>Next renewal</dt>
                <dd>
                  {s.status === "Canceled" || s.status === "Paused"
                    ? "—"
                    : displayDate(s.renewal)}
                </dd>
              </div>
            </dl>
            {actions && (
              <div className="subscriber-card-actions">{actions(s)}</div>
            )}
          </article>
        ))}
      </div>
      <div className="table-scroll subscriber-desktop-table">
        <table className="subscriber-table">
          <thead>
            <tr>
              <th>Subscriber</th>
              <th>Plan</th>
              <th>Billing</th>
              <th>Status</th>
              <th>Next renewal</th>
              <th className="numeric">Monthly value</th>
              {actions && <th className="numeric">Actions</th>}
            </tr>
          </thead>
          <tbody>
            {records.map((s) => (
              <tr key={s.id}>
                <td>
                  <div className="subscriber-cell">
                    <Avatar name={s.company} />
                    <div>
                      <strong>{s.company}</strong>
                      <span>
                        {s.name} · {s.email}
                      </span>
                    </div>
                  </div>
                </td>
                <td>{s.plan}</td>
                <td>{s.interval}</td>
                <td>
                  <Badge status={s.status} />
                </td>
                <td>
                  {s.status === "Canceled" || s.status === "Paused"
                    ? "—"
                    : displayDate(s.renewal)}
                </td>
                <td className="numeric">
                  {s.status === "Trial" ? "—" : money(monthlyValue(s), 2)}
                </td>
                {actions && (
                  <td>
                    <div className="row-actions">{actions(s)}</div>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
