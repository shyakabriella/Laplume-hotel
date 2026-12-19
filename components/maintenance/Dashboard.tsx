"use client";
import { useState, useEffect } from "react";
import {
  Wrench,
  AlarmClock,
  CheckCircle,
  TriangleAlert,
  Plus,
  RefreshCw,
} from "lucide-react";
import { api, initializeUnits } from "@/lib/units";
import {
  formatDate,
  kigaliToday,
  startOfMonth,
  addMonths,
  calendarDays,
  startOfWeek,
  addDays,
} from "@/lib/availability";
import {
  base,
  type Catalog,
  type Ticket,
  type Panel,
  labels,
  statuses,
  priorities,
  total,
  money,
  closed,
  place,
  failure,
} from "@/lib/dashboard/maintenance";
import TicketDialog from "./TicketDialog";

function Calendar({
  tickets,
  show,
}: {
  tickets: Ticket[];
  show: (t: Ticket) => void;
}) {
  const today = kigaliToday();
  const [month, setMonth] = useState(startOfMonth(today));
  const next = addMonths(month, 1);
  const days = calendarDays(
    startOfWeek(month),
    addDays(startOfWeek(addDays(next, -1)), 7),
  );
  return (
    <>
      <div className="av-toolbar">
        <button
          className="av-button"
          aria-label="Previous month"
          onClick={() => setMonth(addMonths(month, -1))}
        >
          ‹
        </button>
        <strong>{formatDate(month, { month: "long", year: "numeric" })}</strong>
        <button
          className="av-button"
          onClick={() => setMonth(startOfMonth(today))}
        >
          Today
        </button>
        <button
          className="av-button"
          aria-label="Next month"
          onClick={() => setMonth(next)}
        >
          ›
        </button>
      </div>
      <div className="overflow-x-auto">
        <div className="mt-calendar">
          {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d) => (
            <strong key={d}>{d}</strong>
          ))}
          {days.map((day) => (
            <div
              key={day}
              className={
                day === today
                  ? "bg-amber-50"
                  : day < month || day >= next
                    ? "bg-slate-100"
                    : ""
              }
            >
              <b>{formatDate(day, { day: "numeric", month: "short" })}</b>
              {tickets
                .filter(
                  (t) =>
                    t.start_date &&
                    t.end_date &&
                    day >= t.start_date &&
                    day < t.end_date,
                )
                .map((t) => (
                  <button
                    key={t.public_id}
                    onClick={() => show(t)}
                    data-priority={t.priority}
                  >
                    {t.reference} · {t.title} · {labels[t.status]}
                  </button>
                ))}
            </div>
          ))}
        </div>
      </div>
      <div className="av-toolbar">
        Unscheduled
        {tickets
          .filter((t) => !t.start_date)
          .map((t) => (
            <button
              className="av-button"
              key={t.public_id}
              onClick={() => show(t)}
            >
              {t.reference} · {t.title}
            </button>
          ))}
      </div>
    </>
  );
}
export default function Dashboard() {
  const [catalog, setCatalog] = useState<Catalog>();
  const [rights, setRights] = useState<string[]>([]);
  const [revision, reload] = useState(0);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [panel, open] = useState<Panel>();
  const [view, setView] = useState("Table");
  const [filters, setFilters] = useState<Record<string, string>>({});
  const can = (permission: string) =>
    rights.includes("apartment-maintenance." + permission);
  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    async function load() {
      setCatalog(undefined);
      setError("");
      try {
        const permissions = await initializeUnits(signal);
        if (signal.aborted) return;
        if (!permissions.includes("apartment-maintenance.view"))
          throw Error("Your account cannot view maintenance.");
        const result = await api<Catalog>(base, "GET", undefined, signal);
        if (!signal.aborted) {
          setCatalog(result);
          setRights(permissions);
        }
      } catch (e) {
        if (!signal.aborted) setError(failure(e));
      }
    }
    load();
    return () => controller.abort();
  }, [revision]);
  if (error)
    return (
      <div className="av-page">
        <div className="av-alert av-error" role="alert">
          {error}
          <button className="av-button" onClick={() => reload((n) => n + 1)}>
            Retry
          </button>
        </div>
      </div>
    );
  if (!catalog)
    return (
      <div className="av-empty" role="status">
        Loading maintenance requests…
      </div>
    );
  const { data, staff, units } = catalog;
  const active = data.filter((t) => !closed(t));
  const cards = [
    { title: "Open", count: active.length, icon: Wrench },
    {
      title: "Overdue",
      count: active.filter((t) => t.overdue).length,
      icon: AlarmClock,
    },
    {
      title: "Completed",
      count: data.filter((t) => t.status === "completed").length,
      icon: CheckCircle,
    },
    {
      title: "Open emergencies",
      count: active.filter((t) => t.priority === "emergency").length,
      icon: TriangleAlert,
    },
  ];
  const f = filters;
  const visible = data.filter(
    (t) =>
      (!f.search ||
        [
          t.reference,
          t.title,
          t.description,
          place(t),
          t.contractor,
          t.staff_name,
          t.category,
          t.series,
        ]
          .join(" ")
          .toLowerCase()
          .includes(f.search.toLowerCase().trim())) &&
      (!f.status ||
        f.status === t.status ||
        (f.status === "overdue" && t.overdue) ||
        (f.status === "open" && !closed(t))) &&
      (!f.location || f.location === (t.unit_id || "common")) &&
      (!f.staff || f.staff === t.staff_id) &&
      (!f.type || f.type === t.type) &&
      (!f.category || f.category === t.category) &&
      (!f.priority || f.priority === t.priority) &&
      (!f.from || (t.end_date && t.end_date > f.from)) &&
      (!f.until || (t.start_date && t.start_date <= f.until)),
  );
  function bind(key: string) {
    return {
      value: f[key] ?? "",
      onChange: (e: { target: { value: string } }) =>
        setFilters({ ...f, [key]: e.target.value }),
      className: "av-input",
    };
  }
  function show(ticket: Ticket) {
    open({ mode: "details", ticket });
  }
  return (
    <div className="av-page pricing maintenance">
      <header className="av-heading">
        <div>
          <h1>Maintenance</h1>
          <p>360 View Apartment Kabeza · 360-KABEZA</p>
        </div>
        {can("create") && (
          <button
            className="av-button av-primary"
            onClick={() => open({ mode: "edit" })}
          >
            <Plus size={17} />
            New request
          </button>
        )}
      </header>
      {message && (
        <div role="status" className="av-alert av-success">
          {message}
        </div>
      )}
      <div className="av-stats">
        {cards.map(({ title, count, icon: Icon }) => (
          <article key={title} className="av-stat">
            <div className="av-stat-icon">
              <Icon size={22} />
            </div>
            <p>{title}</p>
            <strong>{count}</strong>
          </article>
        ))}
      </div>
      <section className="av-panel">
        <div className="av-toolbar">
          <h2 className="av-period">Requests ({visible.length})</h2>
          <div className="av-toolbar-group">
            {["Table", "Kanban", "Calendar"].map((v) => (
              <button
                className={"av-button " + (view === v ? "av-primary" : "")}
                key={v}
                onClick={() => setView(v)}
              >
                {v}
              </button>
            ))}
            <button
              className="av-button"
              aria-label="Refresh maintenance"
              onClick={() => reload((n) => n + 1)}
            >
              <RefreshCw size={17} />
            </button>
          </div>
        </div>
        <div className="av-filters">
          <input
            {...bind("search")}
            type="search"
            placeholder="Search requests"
            aria-label="Search requests"
          />
          <select {...bind("status")} aria-label="Status">
            <option value="">All statuses</option>
            <option value="open">Open</option>
            <option value="overdue">Overdue</option>
            {statuses.map((s) => (
              <option key={s} value={s}>
                {labels[s]}
              </option>
            ))}
          </select>
          <select {...bind("priority")} aria-label="Priority">
            <option value="">All priorities</option>
            {priorities.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
          <select {...bind("location")} aria-label="Location">
            <option value="">All locations</option>
            <option value="common">Common areas</option>
            {units.map((u) => (
              <option value={u.public_id} key={u.public_id}>
                Apartment {u.unit_number}
              </option>
            ))}
          </select>
          <details className="w-full">
            <summary className="cursor-pointer font-semibold">
              Advanced filters
            </summary>
            <div className="av-toolbar-group mt-3">
              <select {...bind("type")} aria-label="Type">
                <option value="">All types</option>
                <option>preventive</option>
                <option>corrective</option>
              </select>
              <select {...bind("category")} aria-label="Category">
                <option value="">All categories</option>
                {Array.from(new Set(data.map((t) => t.category))).map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
              <select {...bind("staff")} aria-label="Staff">
                <option value="">All staff</option>
                {staff.map((s) => (
                  <option key={s.public_id} value={s.public_id}>
                    {s.name}
                  </option>
                ))}
              </select>
              <label>
                From <input type="date" {...bind("from")} />
              </label>
              <label>
                Through <input type="date" {...bind("until")} />
              </label>
            </div>
          </details>
          <button className="av-button" onClick={() => setFilters({})}>
            Clear filters
          </button>
        </div>
        <div className="av-toolbar">
          <strong>Filtered costs</strong>
          {["RWF", "USD"].map((c) => (
            <span key={c}>
              {c} · Estimated {total(visible, "estimated", c)} · Actual{" "}
              {total(visible, "actual", c)}
            </span>
          ))}
        </div>
        {!visible.length ? (
          <div className="av-empty">
            <Wrench size={32} />
            <h3>
              {data.length
                ? "No matching requests"
                : "No maintenance requests yet"}
            </h3>
            <p>
              {data.length
                ? "Clear filters to see all requests."
                : "New maintenance requests will appear here."}
            </p>
          </div>
        ) : view === "Calendar" ? (
          <Calendar tickets={visible} show={show} />
        ) : view === "Kanban" ? (
          <div className="mt-board">
            {statuses.map((s) => {
              const column = visible.filter((t) => t.status === s);
              return (
                <section key={s}>
                  <strong>
                    {labels[s]} ({column.length})
                  </strong>
                  {column.map((t) => (
                    <button
                      key={t.public_id}
                      onClick={() => show(t)}
                      data-priority={t.priority}
                    >
                      <small>
                        {t.reference} · {t.priority}
                      </small>
                      <b>{t.title}</b>
                      <p>{place(t)}</p>
                      <p>{t.staff_name || t.contractor || "Unassigned"}</p>
                      <small>
                        {t.start_date
                          ? formatDate(t.start_date)
                          : "Unscheduled"}{" "}
                        {t.overdue && "· Overdue"}
                      </small>
                    </button>
                  ))}
                </section>
              );
            })}
          </div>
        ) : (
          <table className="rate-table">
            <thead>
              <tr>
                {[
                  "Request",
                  "Location",
                  "Schedule",
                  "Responsible",
                  "Status",
                  "Actual cost",
                  "Actions",
                ].map((h) => (
                  <th key={h}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {visible.map((t) => (
                <tr key={t.public_id}>
                  <td>
                    <strong>
                      {t.reference} · {t.title}
                    </strong>
                    <small>
                      {t.category} · {t.type}
                    </small>
                  </td>
                  <td>
                    {place(t)}
                    <small>{t.block_id && "Availability blocked"}</small>
                  </td>
                  <td>
                    {t.start_date ? formatDate(t.start_date) : "Unscheduled"}
                    <small>
                      {t.end_date && "Until " + formatDate(t.end_date)}
                    </small>
                    {t.overdue && <b className="text-red-700">Overdue</b>}
                  </td>
                  <td>{t.staff_name || t.contractor || "Unassigned"}</td>
                  <td>
                    <span className="rate-status">{labels[t.status]}</span>
                    <small data-priority={t.priority}>{t.priority}</small>
                  </td>
                  <td>{money(t.currency, t.actual)}</td>
                  <td>
                    <button onClick={() => show(t)}>Details</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
      {panel && (
        <TicketDialog
          panel={panel}
          catalog={catalog}
          can={can}
          close={() => open(undefined)}
          saved={(msg) => {
            open(undefined);
            setMessage(msg);
            reload((n) => n + 1);
          }}
        />
      )}
    </div>
  );
}
