import { useState } from "react";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  PieChart,
  Pie,
} from "recharts";
import { useDashboard } from "@/lib/dashboard/api";
import { Skeleton, ErrorState, Empty } from "./Shared";
const navy = "#030164",
  gold = "#363199",
  red = "#2D7495";
const series = { businesses: navy, locations: gold, users: red };
function Growth() {
  const [months, set] = useState(12);
  const { data, errors } = useDashboard();
  const points = data.charts?.monthly_growth.slice(-months);
  return (
    <section className="panel xl:col-span-2">
      <div className="flex flex-wrap items-baseline justify-between gap-x-3 mb-4">
        <h2>Platform Growth</h2>
        <select
          className="border border-slate-200 rounded-lg p-2"
          aria-label="Growth period"
          value={months}
          onChange={(e) => set(Number(e.target.value))}
        >
          {[12, 6, 3].map((n) => (
            <option key={n} value={n}>
              Last {n} months
            </option>
          ))}
        </select>
      </div>
      {errors.charts ? (
        <ErrorState section="charts" />
      ) : !points ? (
        <Skeleton rows={5} />
      ) : !points.length ? (
        <Empty>No growth history available.</Empty>
      ) : (
        <ResponsiveContainer width="100%" height={260} minWidth={0}>
          <LineChart data={points} margin={{ right: 14, top: 12 }}>
            <CartesianGrid
              vertical={false}
              stroke="#e7edf2"
              strokeDasharray="4 4"
            />
            <XAxis
              dataKey="label"
              tickFormatter={(s) => s.slice(0, 3)}
              tickLine={false}
              axisLine={false}
              fontSize={12}
              minTickGap={12}
            />
            <YAxis
              allowDecimals={false}
              width={34}
              axisLine={false}
              tickLine={false}
              fontSize={12}
            />
            <Tooltip />
            <Legend iconType="circle" wrapperStyle={{ fontSize: 12 }} />
            {Object.entries(series).map(([key, color], i) => (
              <Line
                key={key}
                dataKey={key}
                name={key[0].toUpperCase() + key.slice(1)}
                stroke={color}
                strokeWidth={4 - i}
                dot={{ r: 4 - i }}
                strokeDasharray={i === 2 ? "5 4" : undefined}
                isAnimationActive={false}
              />
            ))}
          </LineChart>
        </ResponsiveContainer>
      )}
    </section>
  );
}
type Entry = { name: string; value: number; fill: string };
function Breakdown({
  title,
  entries,
  donut = false,
}: {
  title: string;
  entries: Entry[];
  donut?: boolean;
}) {
  const total = entries.reduce((sum, item) => sum + item.value, 0);
  return (
    <section className="panel">
      <h2>{title}</h2>
      {donut && (
        <div className="relative my-4 grid place-items-center h-44">
          {total ? (
            <PieChart width={176} height={176}>
              <Pie
                data={entries}
                dataKey="value"
                innerRadius={61}
                outerRadius={82}
                stroke="none"
                isAnimationActive={false}
              />
              <Tooltip />
            </PieChart>
          ) : (
            <div className="size-40 rounded-full border-[20px] border-slate-100" />
          )}
          <div className="absolute text-center pointer-events-none">
            <strong className="block text-3xl">{total}</strong>Users
          </div>
        </div>
      )}
      <div className="space-y-3">
        {entries.map(({ name, value, fill }) => (
          <div key={name}>
            <div className="flex items-center gap-2">
              <span
                className="size-2.5 rounded-full"
                style={{ background: fill }}
              />
              {name}
              <strong className="ml-auto">{value}</strong>
            </div>
            {!donut && (
              <div className="mt-2 bg-slate-100 rounded-full h-2">
                <div
                  className="rounded-full h-full"
                  style={{
                    width: (total ? (100 * value) / total : 0) + "%",
                    background: fill,
                  }}
                />
              </div>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}
export default function Analytics() {
  const {
    data: { summary, statistics: s },
    errors,
  } = useDashboard();
  const active = s?.businesses.active ?? summary!.active_businesses;
  const suspended = s?.businesses.suspended ?? summary!.suspended_businesses;
  const other =
    (s?.businesses.total ?? summary!.total_businesses) - active - suspended;
  return (
    <>
      <div className="grid gap-5 xl:grid-cols-3">
        <Growth />
        {s ? (
          <Breakdown
            title="User Distribution"
            donut
            entries={[
              { name: "Active users", value: s.users.active, fill: navy },
              { name: "Inactive users", value: s.users.not_active, fill: gold },
            ]}
          />
        ) : (
          <section className="panel">
            <h2>User Distribution</h2>
            {errors.statistics ? (
              <ErrorState section="statistics" />
            ) : (
              <Skeleton />
            )}
          </section>
        )}
      </div>
      <div className="grid gap-5 md:grid-cols-2">
        <Breakdown
          title="Business Status"
          entries={[
            { name: "Active businesses", value: active, fill: navy },
            { name: "Suspended businesses", value: suspended, fill: red },
            ...(other > 0
              ? [{ name: "Other statuses", value: other, fill: gold }]
              : []),
          ]}
        />
        <Breakdown
          title="Onboarding Summary"
          entries={[
            {
              name: "Pending onboarding",
              value: s?.onboarding.pending ?? summary!.pending_onboarding,
              fill: gold,
            },
            {
              name: "Completed onboarding",
              value: s?.onboarding.completed ?? summary!.completed_onboarding,
              fill: navy,
            },
          ]}
        />
      </div>
    </>
  );
}
