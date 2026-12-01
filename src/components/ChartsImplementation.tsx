import { useState } from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { cohorts, money, revenueHistory } from "../lib/data";
export function RevenueChart({ compact = false }: { compact?: boolean }) {
  const [period, setPeriod] = useState(6);
  const data = revenueHistory.slice(-period);
  return (
    <div className="revenue-block">
      <div className="panel-title">
        <strong>Recurring revenue</strong>
        <div className="segmented" aria-label="Revenue chart period">
          {[6, 12].map((n) => (
            <button
              key={n}
              className={period === n ? "active" : ""}
              aria-pressed={period === n}
              onClick={() => setPeriod(n)}
            >
              {n} months
            </button>
          ))}
        </div>
      </div>
      <div
        style={{ height: compact ? 185 : 280 }}
        role="img"
        aria-label={`Illustrative historical recurring revenue, ${period} months. Latest month ${money(data.at(-1)!.revenue)}.`}
      >
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart
            data={data}
            margin={{ top: 15, right: 15, bottom: 0, left: -15 }}
          >
            <CartesianGrid
              stroke="var(--line)"
              strokeDasharray="3 6"
              vertical={false}
            />
            <XAxis
              dataKey="month"
              tick={{ fill: "var(--muted)", fontSize: 12 }}
              axisLine={false}
              tickLine={false}
              minTickGap={20}
            />
            <YAxis
              tickFormatter={(v) => "$" + v}
              tick={{ fill: "var(--muted)", fontSize: 11 }}
              axisLine={false}
              tickLine={false}
              width={65}
            />
            <Tooltip
              formatter={(v, name) => [
                money(Number(v)),
                name === "revenue" ? "Current history" : "Previous history",
              ]}
              contentStyle={{
                background: "var(--panel)",
                border: "1px solid var(--line)",
                borderRadius: 8,
                color: "var(--text)",
                fontSize: 13,
              }}
              labelStyle={{ color: "var(--text)" }}
            />
            <Area
              type="monotone"
              dataKey="previous"
              stroke="var(--muted)"
              strokeDasharray="4 5"
              fill="transparent"
              strokeWidth={1.5}
              isAnimationActive={false}
            />
            <Area
              type="monotone"
              dataKey="revenue"
              stroke="var(--green)"
              fill="var(--green)"
              fillOpacity={0.07}
              strokeWidth={2.5}
              isAnimationActive={false}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
      <div className="chartlegend">
        <span>
          <b />
          Current history
        </span>
        <span>
          <b className="gray" />
          Previous history
        </span>
      </div>
      <p className="chart-note">
        Seeded historical sample · current record edits do not rewrite history.
      </p>
    </div>
  );
}
export function CohortGrid() {
  return (
    <div className="cohort-panel">
      <div className="panel-title">
        <strong>Subscriber retention</strong>
        <span className="tiny-label">Illustrative cohorts</span>
      </div>
      <div className="overflow-x-auto">
        <table className="cohort-table">
          <thead>
            <tr>
              <th>Joined</th>
              {Array.from({ length: 6 }, (_, i) => (
                <th key={i}>Month {i}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {cohorts.map((c) => (
              <tr key={c.month}>
                <th scope="row">{c.month}</th>
                {Array.from({ length: 6 }, (_, i) => (
                  <td
                    key={i}
                    style={
                      c.values[i] === undefined
                        ? {}
                        : {
                            background: `color-mix(in srgb, var(--green) ${Math.max(28, (c.values[i] - 65) * 2.8)}%, var(--panel))`,
                            color:
                              c.values[i] > 90 ? "var(--ink)" : "var(--text)",
                          }
                    }
                  >
                    {c.values[i] !== undefined ? c.values[i] + "%" : "—"}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="chart-note">
        Each row groups subscribers by signup month. Blank intervals have not
        elapsed. Sample historical retention, not inferred from the current
        directory.
      </p>
    </div>
  );
}
