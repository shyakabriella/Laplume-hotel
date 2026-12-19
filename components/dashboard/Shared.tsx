import { RefreshCw, Inbox } from "lucide-react";
import { useDashboard } from "@/lib/dashboard/api";
import type { Key } from "@/lib/dashboard/types";
export function Refresh({ full = false }) {
  const { busy, load } = useDashboard();
  return (
    <button
      className={full ? "action" : "tool"}
      disabled={busy}
      aria-label="Refresh dashboard"
      title="Refresh dashboard"
      onClick={() => load()}
    >
      <RefreshCw size={17} className={busy ? "motion-safe:animate-spin" : ""} />
      {full && "Refresh"}
    </button>
  );
}
export function ErrorState({ section }: { section: Key }) {
  const { errors, busy, load } = useDashboard();
  return errors[section] ? (
    <div role="alert" className="my-2 rounded-lg bg-red-50 p-3 text-red-900">
      {errors[section]}{" "}
      <button
        className="underline font-medium py-2"
        disabled={busy}
        onClick={() => load(section)}
      >
        Retry
      </button>
    </div>
  ) : null;
}
export function Empty({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid justify-items-center gap-3 py-10 text-center text-slate-500">
      <Inbox />
      {children}
    </div>
  );
}
export function Skeleton({ rows = 4 }) {
  return (
    <div aria-label="Loading" className="space-y-3 motion-safe:animate-pulse">
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className="h-9 rounded-lg bg-slate-100" />
      ))}
    </div>
  );
}
export function Loading() {
  return (
    <div role="status" className="p-5 space-y-6">
      <span>Loading dashboard…</span>
      {[4, 2, 2].map((n, i) => (
        <div
          key={i}
          className={
            "grid gap-5 " +
            (i ? "md:grid-cols-2" : "sm:grid-cols-2 xl:grid-cols-4")
          }
        >
          {Array.from({ length: n }, (_, j) => (
            <div key={j} className="panel">
              <Skeleton rows={i ? 6 : 2} />
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}
