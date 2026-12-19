"use client";
import {
  Building2,
  MapPin,
  Users,
  Building,
  CheckCircle2,
  XCircle,
  type LucideIcon,
} from "lucide-react";
import { date, useDashboard } from "@/lib/dashboard/api";
import Analytics from "./Analytics";
import { Refresh, ErrorState, Skeleton, Empty } from "./Shared";
function Statistics() {
  const {
    data: { summary, statistics: s },
  } = useDashboard();
  const b = summary!;
  const cards: [string, number, LucideIcon, string, number | undefined][] = [
    [
      "Total Businesses",
      s?.businesses.total ?? b.total_businesses,
      Building2,
      "bg-blue-50",
      s?.businesses.new_this_month,
    ],
    [
      "Total Locations",
      s?.locations.total ?? b.total_locations,
      MapPin,
      "bg-cream text-[#796744]",
      s?.locations.new_this_month,
    ],
    [
      "Total Users",
      s?.users.total ?? b.total_users,
      Users,
      "bg-violet-50 text-violet-800",
      s?.users.new_this_month,
    ],
    [
      "Active Businesses",
      s?.businesses.active ?? b.active_businesses,
      Building,
      "bg-teal-50 text-teal-800",
      s?.businesses.suspended ?? b.suspended_businesses,
    ],
  ];
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {cards.map(([label, value, Icon, color, count], i) => (
        <article
          key={label}
          className="panel transition-transform hover:-translate-y-0.5"
        >
          <div className="flex justify-between items-center gap-2 font-medium text-slate-600">
            {label}
            <span className={"p-3 rounded-xl " + color}>
              <Icon size={21} />
            </span>
          </div>
          <strong className="text-3xl block my-1">{value}</strong>
          <div className="text-slate-600">
            {count != null
              ? count + (i === 3 ? " suspended" : " new this month")
              : "Monthly data unavailable"}
          </div>
        </article>
      ))}
    </div>
  );
}
function label(value: string) {
  return value?.replace(/[_.-]+/g, " ") || "—";
}
function RecentBusinesses() {
  const {
    data: { businesses: rows },
    errors,
  } = useDashboard();
  return (
    <section className="panel">
      <h2>Recent Businesses</h2>
      {errors.businesses ? (
        <ErrorState section="businesses" />
      ) : !rows ? (
        <Skeleton />
      ) : !rows.length ? (
        <Empty>No business profiles have been created yet.</Empty>
      ) : (
        <div className="overflow-x-auto" tabIndex={0}>
          <table className="w-full whitespace-nowrap">
            <thead>
              <tr>
                {[
                  "Business name",
                  "Reference",
                  "Type",
                  "Structure",
                  "Onboarding",
                  "Registered",
                ].map((h) => (
                  <th key={h}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.public_id} className="hover:bg-slate-50">
                  <td className="font-medium">{r.display_name}</td>
                  <td>{r.business_reference}</td>
                  <td>{label(r.business_type)}</td>
                  <td>{label(r.structure)}</td>
                  <td>
                    <span
                      className={
                        "rounded-full px-3 py-1 text-xs capitalize " +
                        (r.onboarding_status === "completed"
                          ? "bg-teal-50 text-teal-900"
                          : "bg-amber-50 text-amber-900")
                      }
                    >
                      {label(r.onboarding_status)}
                    </span>
                  </td>
                  <td>{date(r.created_at, { dateStyle: "medium" })}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
function Activity() {
  const {
    data: { activities },
    errors,
  } = useDashboard();
  return (
    <section className="panel">
      <h2>My Recent Activity</h2>
      {errors.activities ? (
        <ErrorState section="activities" />
      ) : !activities ? (
        <Skeleton />
      ) : !activities.length ? (
        <Empty>No recent activity.</Empty>
      ) : (
        <ul className="divide-y divide-slate-100">
          {activities.map((a, i) => {
            const ok = Boolean(a.successful);
            const Icon = ok ? CheckCircle2 : XCircle;
            return (
              <li key={i} className="flex flex-wrap items-center gap-3 py-3">
                <Icon
                  size={18}
                  className={ok ? "text-teal-700" : "text-accent"}
                />
                <span className="capitalize font-medium wrap-anywhere">
                  {label(a.event)}
                </span>
                <span className={ok ? "text-teal-800" : "text-red-800"}>
                  {ok ? "Successful" : "Failed"}
                </span>
                <time className="sm:ml-auto text-slate-600">
                  {date(a.created_at)}
                </time>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
export default function Overview() {
  const { updated, data } = useDashboard();
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap justify-between gap-4 items-center">
        <div>
          <h1 className="text-2xl wrap-anywhere">
            Welcome back, {data.profile?.name || "Administrator"}
          </h1>
          <p className="text-slate-600 mt-1">
            {date(updated!, { dateStyle: "full" })}
          </p>
        </div>
        <div className="flex flex-wrap gap-3 items-center">
          <span className="text-slate-600 text-xs">
            Last updated {date(updated!, { timeStyle: "medium" })} · Kigali
          </span>
          <Refresh full />
        </div>
      </div>
      <Statistics />
      <Analytics />
      <RecentBusinesses />
      <Activity />
    </div>
  );
}
