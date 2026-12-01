import { Link } from "react-router-dom";
import { Avatar, Badge } from "./UI";
import { useStore } from "../lib/store";
import {
  daysFrom,
  displayDate,
  metrics,
  money,
  monthlyValue,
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
      {upcoming.slice(0, 4).map((s) => (
        <div className="radar-row" key={s.id}>
          <Avatar name={s.company} />
          <div>
            <strong>{s.company}</strong>
            <small>
              {displayDate(s.renewal)} · {s.interval}
            </small>
          </div>
          <span className="radar-amount">
            {money(
              s.interval === "Annual" ? monthlyValue(s) * 12 : monthlyValue(s),
              2,
            )}
          </span>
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
    <div className="table-scroll">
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
  );
}
