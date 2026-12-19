"use client";
import { useEffect, useState } from "react";
import { Monitor, ShieldCheck, ShieldX } from "lucide-react";
import { date, useDashboard } from "@/lib/dashboard/api";
import { account } from "@/lib/auth";
import { Skeleton, Empty } from "@/components/dashboard/Shared";
type Row = {
  id: number;
  device_name?: string;
  last_used_at?: string;
  created_at: string;
  current_device?: boolean;
  event?: string;
  successful?: boolean;
};
type Page = {
  data: Row[];
  current_page: number;
  last_page: number;
  total: number;
};
export default function Records({ history = false }: { history?: boolean }) {
  const { updated } = useDashboard();
  const [page, setPage] = useState(1);
  const [result, filter] = useState("");
  const [revision, reload] = useState(0);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [state, set] = useState<{ key: string; data?: Page; error?: string }>();
  const path =
    (history ? "login-history" : "sessions") +
    "?page=" +
    page +
    "&result=" +
    result;
  const key = [path, updated, revision].join(":");
  const data = state?.key === key ? state.data : undefined;
  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const response = await account<Page>(
          path,
          "GET",
          undefined,
          controller.signal,
        );
        if (controller.signal.aborted) return;
        if (page > response.last_page) setPage(response.last_page);
        else set({ key, data: response });
      } catch (e) {
        if (!controller.signal.aborted)
          set({ key, error: (e as Error).message });
      }
    }, 0);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [key, path, page]);
  async function revoke(id: number | "others") {
    if (
      !confirm(
        id === "others"
          ? "Sign out all devices except this one?"
          : "Revoke this device session?",
      )
    )
      return;
    setBusy(true);
    try {
      await account("sessions/" + id, "DELETE");
      setNotice("Session access revoked.");
      reload((n) => n + 1);
    } catch (e) {
      setNotice((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className="panel">
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <h2>{history ? "Login History" : "Active Sessions"}</h2>
        {history ? (
          <select
            className="p-3 rounded-lg border border-slate-200"
            aria-label="Filter by result"
            value={result}
            onChange={(e) => {
              filter(e.target.value);
              setPage(1);
            }}
          >
            <option value="">All results</option>
            <option value="success">Successful</option>
            <option value="failed">Failed</option>
          </select>
        ) : (
          <button
            className="action"
            disabled={busy || !data || data.total < 2}
            onClick={() => revoke("others")}
          >
            Sign out other devices
          </button>
        )}
      </div>
      <p className="text-slate-600 mt-2 mb-4">
        All times are shown in Kigali time.
      </p>
      <p role="status">{notice}</p>
      {state?.key === key && state.error ? (
        <div role="alert">
          {state.error}{" "}
          <button className="underline" onClick={() => reload((n) => n + 1)}>
            Retry
          </button>
        </div>
      ) : !data ? (
        <Skeleton />
      ) : !data.data.length ? (
        <Empty>No matching records.</Empty>
      ) : (
        <ul className="divide-y divide-slate-100">
          {data.data.map((row) => {
            const Icon = history
              ? row.successful
                ? ShieldCheck
                : ShieldX
              : Monitor;
            return (
              <li
                key={row.id}
                className="flex flex-wrap gap-4 py-5 items-center"
              >
                <span className="rounded-xl bg-cream p-3">
                  <Icon size={21} />
                </span>
                <div className="min-w-0 flex-1 basis-44 wrap-anywhere">
                  <div className="font-medium capitalize">
                    {history
                      ? row.event?.replaceAll("_", " ")
                      : row.device_name}
                  </div>
                  <p className="text-slate-600">
                    {history
                      ? (row.device_name || "Device unavailable") + " · "
                      : row.last_used_at
                        ? "Last active "
                        : "Started "}
                    {date(row.last_used_at || row.created_at, {
                      dateStyle: "medium",
                      timeStyle: "medium",
                    })}
                  </p>
                </div>
                {history ? (
                  <span
                    className={
                      row.successful ? "text-teal-800" : "text-red-800"
                    }
                  >
                    {row.successful ? "Successful" : "Failed"}
                  </span>
                ) : row.current_device ? (
                  <span className="rounded-full bg-teal-50 px-3 py-2 text-teal-900">
                    Current device
                  </span>
                ) : (
                  <button
                    className="p-3 text-red-800"
                    disabled={busy}
                    onClick={() => revoke(row.id)}
                  >
                    Revoke session
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      )}
      {data && data.last_page > 1 && (
        <div className="flex flex-wrap gap-3 mt-4 items-center justify-between">
          <button
            className="action"
            disabled={page === 1}
            onClick={() => setPage(page - 1)}
          >
            Previous
          </button>
          Page {page} of {data.last_page}
          <button
            className="action"
            disabled={page === data.last_page}
            onClick={() => setPage(page + 1)}
          >
            Next
          </button>
        </div>
      )}
    </section>
  );
}
