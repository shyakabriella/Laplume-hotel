"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Plus,
  RefreshCw,
  CalendarDays,
  Clock,
  CheckCircle,
  LogIn,
  LogOut,
  Ban,
} from "lucide-react";
import { all, initializeUnits } from "@/lib/units";
import { kigaliToday, formatDate } from "@/lib/availability";
import {
  base,
  home,
  views,
  statuses,
  sources,
  amount,
  rooms,
  type View,
  type Booking,
  failure,
} from "@/lib/dashboard/reservations";
import Calendar from "./Calendar";
import BookingDialog from "./BookingDialog";
export default function Reservations({ view }: { view: View }) {
  const router = useRouter();
  const [data, setData] = useState<Booking[]>();
  const [access, setAccess] = useState<string[]>([]);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [revision, reload] = useState(0);
  const [id, show] = useState<string | null>(view === "new" ? "new" : null);
  const [filters, setFilters] = useState<Record<string, string>>({});
  const [page, setPage] = useState(1);
  const can = (key: string) => access.includes("apartment-reservations." + key);
  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    async function load() {
      try {
        const rights = await initializeUnits(signal);
        if (!rights.includes("apartment-reservations.view"))
          throw Error("Your account cannot view reservations.");
        const result = await all<Booking>(base + "?per_page=100", signal);
        if (signal.aborted) return;
        setAccess(rights);
        setData(result.items);
        setError("");
      } catch (e) {
        if (!signal.aborted) setError(failure(e));
      }
    }
    load();
    return () => controller.abort();
  }, [revision]);
  useEffect(() => {
    if (id) return;
    const timer = setInterval(() => reload((v) => v + 1), 60000);
    return () => clearInterval(timer);
  }, [id]);
  function close() {
    if (view === "new") router.push(home);
    else show(null);
  }
  if (error && !data)
    return (
      <div role="alert" className="av-alert av-error">
        {error}
        <button className="av-button" onClick={() => reload((v) => v + 1)}>
          Retry
        </button>
      </div>
    );
  if (!data)
    return (
      <div role="status" className="av-empty">
        Loading reservations…
      </div>
    );
  const today = kigaliToday();
  const confirmed = data.filter((b) => b.status === "confirmed");
  const cards = [
    { label: "Reservations", icon: CalendarDays, n: data.length },
    {
      label: "Pending",
      icon: Clock,
      n: data.filter((b) => b.status === "pending").length,
    },
    { label: "Confirmed", icon: CheckCircle, n: confirmed.length },
    {
      label: "Arrivals today",
      icon: LogIn,
      n: confirmed.filter((b) => b.start_date === today).length,
    },
    {
      label: "Departures today",
      icon: LogOut,
      n: confirmed.filter((b) => b.end_date === today).length,
    },
    {
      label: "Cancelled",
      icon: Ban,
      n: data.filter((b) => b.status === "cancelled").length,
    },
  ];
  const f = filters;
  const dateKey = view === "departures" ? "end_date" : "start_date";
  const upcoming = view === "arrivals" || view === "departures";
  const visible = data.filter(
    (b) =>
      (!upcoming ||
        ((b.status === "confirmed" ||
          (b.status === "checked_in" &&
            (view === "departures" || b.units.some((u) => !u.stay_status)))) &&
          b[dateKey] >= today)) &&
      (view !== "cancelled" || b.status === "cancelled") &&
      (view !== "calendar" ||
        ["pending", "confirmed", "checked_in"].includes(b.status)) &&
      (!f.search ||
        [b.reference, b.guest_name, rooms(b), ...b.units.map((u) => u.category)]
          .join(" ")
          .toLowerCase()
          .includes(f.search.trim().toLowerCase())) &&
      (!f.status || b.status === f.status) &&
      (!f.source || b.source === f.source) &&
      (!f.from || b[dateKey] >= f.from) &&
      (!f.to || b[dateKey] <= f.to),
  );
  if (upcoming) visible.sort((a, b) => a[dateKey].localeCompare(b[dateKey]));
  function bind(key: string) {
    return {
      className: "av-input",
      value: f[key] ?? "",
      onChange: (e: { target: { value: string } }) => {
        setFilters({ ...f, [key]: e.target.value });
        setPage(1);
      },
    };
  }
  const pages = Math.max(1, Math.ceil(visible.length / 15));
  const current = Math.min(page, pages);
  return (
    <div className="av-page reservations">
      <header className="av-heading">
        <div>
          <h1>{views[view]}</h1>
          {upcoming && (
            <Link
              className="underline"
              href={"/dashboard/front-desk/" + view + "/"}
            >
              Open Front Desk
            </Link>
          )}
          <p>360 View Apartment Kabeza · 360-KABEZA · Kigali</p>
        </div>
        <div className="av-toolbar-group">
          <Link
            className="av-button"
            href={view === "calendar" ? home : home + "calendar/"}
          >
            <CalendarDays size={18} />
            {view === "calendar" ? "All reservations" : "Calendar"}
          </Link>
          {can("create") && (
            <button
              className="av-button av-primary"
              onClick={() => show("new")}
            >
              <Plus size={18} />
              New reservation
            </button>
          )}
        </div>
      </header>
      {error && (
        <p role="alert" className="av-alert av-error">
          {error}
        </p>
      )}
      {message && (
        <div className="av-alert av-success" role="status">
          {message}
        </div>
      )}
      <div className="av-stats">
        {cards.map(({ label, n, icon: Icon }) => (
          <article className="av-stat" key={label}>
            <div className="av-stat-icon">
              <Icon size={21} />
            </div>
            <p>{label}</p>
            <strong>{n}</strong>
          </article>
        ))}
      </div>
      <section className="av-panel">
        <div className="av-filters">
          <input
            type="search"
            aria-label="Search reservations"
            placeholder="Guest, reference or apartment"
            {...bind("search")}
          />
          {view === "all" && (
            <select aria-label="Reservation status" {...bind("status")}>
              <option value="">All statuses</option>
              {Object.entries(statuses).map(([k, v]) => (
                <option value={k} key={k}>
                  {v}
                </option>
              ))}
            </select>
          )}
          <select aria-label="Source" {...bind("source")}>
            <option value="">All sources</option>
            {Object.entries(sources).map(([k, v]) => (
              <option value={k} key={k}>
                {v}
              </option>
            ))}
          </select>
          <button
            className="av-button"
            aria-label="Refresh bookings"
            onClick={() => reload((n) => n + 1)}
          >
            <RefreshCw size={16} />
          </button>
          {view !== "calendar" && (
            <>
              <label>
                {view === "departures" ? "Checkout" : "Arrival"} from{" "}
                <input type="date" {...bind("from")} />
              </label>
              <label>
                Through <input type="date" {...bind("to")} />
              </label>
            </>
          )}
          <button
            className="av-button"
            onClick={() => {
              setFilters({});
              setPage(1);
            }}
          >
            Clear filters
          </button>
        </div>
        {view === "calendar" ? (
          <Calendar data={visible} show={show} />
        ) : !visible.length ? (
          <div className="av-empty">
            <CalendarDays size={32} />
            <h3>No matching reservations</h3>
            <p>
              {data.length
                ? "Check your filters or return to all reservations."
                : "New reservations will appear here."}
            </p>
          </div>
        ) : (
          <>
            <table className="rate-table">
              <thead>
                <tr>
                  {[
                    "Guest and reference",
                    "Apartments",
                    "Stay",
                    "Status",
                    "Charges",
                    "Actions",
                  ].map((h) => (
                    <th key={h}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {visible.slice((current - 1) * 15, current * 15).map((b) => (
                  <tr key={b.public_id}>
                    <td>
                      <strong>{b.guest_name}</strong>
                      <small>{b.reference}</small>
                    </td>
                    <td>
                      {rooms(b)}
                      <small>{sources[b.source]}</small>
                    </td>
                    <td>
                      {formatDate(b.start_date)}
                      <small>To {formatDate(b.end_date)}</small>
                    </td>
                    <td>
                      <span className="rate-status" data-state={b.status}>
                        {statuses[b.status]}
                      </span>
                    </td>
                    <td>{amount(b.currency, b.total_minor)}</td>
                    <td>
                      <button onClick={() => show(b.public_id)}>Details</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="av-toolbar">
              <button
                className="av-button"
                disabled={current <= 1}
                onClick={() => setPage(current - 1)}
              >
                Previous
              </button>
              {visible.length} bookings · {current} / {pages}
              <button
                className="av-button"
                disabled={current >= pages}
                onClick={() => setPage(current + 1)}
              >
                Next
              </button>
            </div>
          </>
        )}
      </section>
      {id === "new" && !can("create") ? (
        <p role="alert">You do not have permission to create reservations.</p>
      ) : (
        id && (
          <BookingDialog
            key={id}
            id={id}
            can={can}
            close={close}
            saved={(booking) => {
              setMessage(booking.reference + " · " + statuses[booking.status]);
              reload((v) => v + 1);
              show(booking.public_id);
            }}
          />
        )
      )}
    </div>
  );
}
