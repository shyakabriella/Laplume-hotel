"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { LogIn, LogOut, Clock, BedDouble, RefreshCw } from "lucide-react";
import { initializeUnits, api } from "@/lib/units";
import { base, type Catalog, type Row } from "@/lib/dashboard/frontDesk";
import { failure, stamp } from "@/lib/dashboard/reservations";
import { formatDate } from "@/lib/availability";
import StayDialog from "./StayDialog";

export default function Desk({ view, title }: { view: string; title: string }) {
  const [catalog, set] = useState<Catalog>();
  const [rights, allow] = useState<string[]>([]);
  const [revision, reload] = useState(0);
  const [error, fail] = useState("");
  const [notice, notify] = useState("");
  const [search, find] = useState("");
  const [date, filter] = useState("");
  const [unit, select] = useState("");
  const [page, go] = useState(1);
  const [row, open] = useState<Row>();
  const [busy, lock] = useState(false);
  const can = (key: string) => rights.includes("front-desk." + key);
  useEffect(() => {
    const c = new AbortController();
    async function load() {
      try {
        const permissions = await initializeUnits(c.signal);
        if (!permissions.includes("front-desk.view"))
          throw Error("Front desk access required.");
        const data = await api<Catalog>(base, "GET", undefined, c.signal);
        if (!c.signal.aborted) {
          allow(permissions);
          set(data);
          fail("");
        }
      } catch (e) {
        if (!c.signal.aborted) fail(failure(e));
      }
    }
    load();
    return () => c.abort();
  }, [revision]);
  useEffect(() => {
    if (row) return;
    const timer = setInterval(() => reload((n) => n + 1), 60000);
    return () => clearInterval(timer);
  }, [row]);
  function saved(message: string) {
    open(undefined);
    notify(message);
    reload((n) => n + 1);
  }
  async function clean(id: string, number: string) {
    if (
      !confirm(
        "Confirm apartment " + number + " has been cleaned and inspected?",
      )
    )
      return;
    lock(true);
    const body = new FormData();
    body.set("confirmed", "1");
    try {
      await api(base + "/cleaning/" + id, "POST", body);
      saved("Cleaning confirmed for " + number);
    } catch (e) {
      fail(failure(e));
    } finally {
      lock(false);
    }
  }
  if (!catalog)
    return error ? (
      <div role="alert">
        {error} <button onClick={() => reload((n) => n + 1)}>Retry</button>
      </div>
    ) : (
      <p className="av-empty" role="status">
        Loading front desk…
      </p>
    );
  const { today, data, units, cleaning } = catalog;
  const arrivals = data.filter((r) => r.status === "expected");
  const active = data.filter((r) => r.status === "occupied");
  const cards = [
    {
      title: "Arrivals today",
      icon: LogIn,
      count: arrivals.filter((r) => r.start_date === today).length,
      path: "arrivals",
    },
    {
      title: "Occupied apartments",
      icon: BedDouble,
      count: active.length,
      path: "in-house",
    },
    {
      title: "Departures today",
      icon: LogOut,
      count: active.filter((r) => r.end_date === today).length,
      path: "departures",
    },
    {
      title: "Overdue stays",
      icon: Clock,
      count: active.filter((r) => r.overdue).length,
      path: "check-out",
    },
  ];
  const rows = (
    view === "history"
      ? data.filter((r) => r.status === "departed")
      : ["arrivals", "check-in"].includes(view)
        ? arrivals
        : view
          ? active
          : data.filter((r) => r.status !== "departed")
  )
    .filter(
      (r) =>
        (!date ||
          date ===
            (r.status === "expected"
              ? r.start_date
              : r.departed_at
                ? new Date(r.departed_at).toLocaleDateString("sv-SE", {
                    timeZone: "Africa/Kigali",
                  })
                : r.end_date)) &&
        (!unit || unit === r.unit_id) &&
        [r.reference, r.guest_name, r.telephone, ...r.companions]
          .join(" ")
          .toLowerCase()
          .includes(search.trim().toLowerCase()),
    )
    .sort((a, b) =>
      view === "history"
        ? b.departed_at!.localeCompare(a.departed_at!)
        : (a.status === "expected" ? a.start_date : a.end_date).localeCompare(
            b.status === "expected" ? b.start_date : b.end_date,
          ),
    );
  const pages = Math.max(1, Math.ceil(rows.length / 12)),
    current = Math.min(page, pages);
  return (
    <div className="av-page pricing fd">
      <header className="av-heading">
        <div>
          <h1>{title}</h1>
          <p>360 View Apartment Kabeza · {formatDate(today)} · Kigali</p>
        </div>
        {rights.includes("apartment-reservations.create") && (
          <Link
            className="av-button av-primary"
            href="/dashboard/reservations/new/?walk-in=1"
          >
            Register walk-in
          </Link>
        )}
      </header>
      {error && (
        <p className="av-alert av-error" role="alert">
          {error}
        </p>
      )}
      {notice && (
        <p className="av-alert av-success" role="status">
          {notice}
        </p>
      )}
      <div className="av-stats">
        {cards.map(({ title, icon: Icon, count, path }) => (
          <Link
            href={"/dashboard/front-desk/" + path + "/"}
            key={title}
            className="av-stat"
          >
            <div className="av-stat-icon">
              <Icon size={21} />
            </div>
            <p>{title}</p>
            <strong>{count}</strong>
          </Link>
        ))}
      </div>
      {active.some((r) => r.overdue) && (
        <p className="av-alert av-error">
          Overdue apartments ·{" "}
          {active
            .filter((r) => r.overdue)
            .map((r) => r.unit_number)
            .join(", ")}
        </p>
      )}
      {(!view || cleaning.length > 0) && (
        <section className="av-panel">
          <div className="av-toolbar">
            <strong>Apartment readiness</strong>
            <div className="av-toolbar-group">
              {units
                .filter((u) => !view || u.status === "cleaning")
                .map((u) => (
                  <span
                    className="rate-status"
                    key={u.id}
                    data-state={u.status}
                  >
                    {u.number} ·{" "}
                    {u.status === "cleaning"
                      ? "Awaiting cleaning"
                      : u.status === "active"
                        ? "Unoccupied"
                        : u.status}
                  </span>
                ))}
            </div>
            {can("clean") &&
              cleaning.map((c) => (
                <button
                  key={c.id}
                  className="av-button"
                  disabled={busy}
                  onClick={() => clean(c.id, c.number)}
                >
                  Confirm cleaning · {c.number}
                </button>
              ))}
          </div>
        </section>
      )}
      <section className="av-panel">
        <div className="av-filters">
          <input
            className="av-input"
            type="search"
            aria-label="Search stays"
            placeholder="Reference, guest or telephone"
            value={search}
            onChange={(e) => {
              find(e.target.value);
              go(1);
            }}
          />
          <select
            className="av-input"
            value={unit}
            aria-label="Apartment"
            onChange={(e) => {
              select(e.target.value);
              go(1);
            }}
          >
            <option value="">All apartments</option>
            {units.map((u) => (
              <option key={u.id} value={u.id}>
                {u.number}
              </option>
            ))}
          </select>
          <input
            type="date"
            className="av-input"
            aria-label="Arrival or departure date"
            value={date}
            onChange={(e) => {
              filter(e.target.value);
              go(1);
            }}
          />
          <button
            className="av-button"
            onClick={() => filter(date ? "" : today)}
          >
            {date ? "All dates" : "Today"}
          </button>
          <button
            className="av-button"
            aria-label="Refresh"
            onClick={() => reload((n) => n + 1)}
          >
            <RefreshCw size={16} />
          </button>
        </div>
        {!rows.length ? (
          <div className="av-empty">No matching stays.</div>
        ) : (
          <table className="rate-table">
            <thead>
              <tr>
                {["Guest", "Apartment", "Arrival", "Departure", "Actions"].map(
                  (h) => (
                    <th key={h}>{h}</th>
                  ),
                )}
              </tr>
            </thead>
            <tbody>
              {rows.slice((current - 1) * 12, current * 12).map((r) => (
                <tr key={r.booking_id + r.unit_id}>
                  <td>
                    <strong>{r.guest_name}</strong>
                    <small>{r.reference}</small>
                    <small>{r.companions.join(", ")}</small>
                  </td>
                  <td>
                    {r.unit_number}
                    <small>{r.status}</small>
                  </td>
                  <td>
                    {r.arrived_at
                      ? stamp(r.arrived_at)
                      : formatDate(r.start_date) + " · " + catalog.arrival}
                  </td>
                  <td>
                    {r.departed_at
                      ? stamp(r.departed_at)
                      : r.expected_at
                        ? stamp(r.expected_at)
                        : formatDate(r.end_date) + " · " + catalog.departure}
                    {r.overdue && <b className="block text-red-700">Overdue</b>}
                  </td>
                  <td>
                    <button onClick={() => open(r)}>
                      {r.status === "expected"
                        ? "Arrival details"
                        : "Stay details"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        <div className="av-toolbar">
          <button
            className="av-button"
            disabled={current <= 1}
            onClick={() => go(current - 1)}
          >
            Previous
          </button>
          {rows.length} stays · {current} / {pages}
          <button
            className="av-button"
            disabled={current >= pages}
            onClick={() => go(current + 1)}
          >
            Next
          </button>
        </div>
      </section>
      {row && (
        <StayDialog
          row={row}
          catalog={catalog}
          can={can}
          close={() => open(undefined)}
          saved={saved}
        />
      )}
    </div>
  );
}
