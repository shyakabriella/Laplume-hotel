"use client";

import { useEffect, useState } from "react";
import AvailabilityCalendar from "@/components/availability/AvailabilityCalendar";
import AvailabilityStats from "@/components/availability/AvailabilityStats";
import AvailabilityLegend from "@/components/availability/AvailabilityLegend";
import BlockDialog from "@/components/availability/BlockDialog";
import {
  AVAILABILITY_API as base,
  initializeAvailability,
  all,
  api,
  type CalendarUnit,
  type AvailabilityStatistics,
  type AvailabilityBlock,
  addDays,
  addMonths,
  startOfMonth,
  startOfWeek,
  calendarDays,
  formatDate,
  kigaliToday,
  blockLabels,
  blockOptions,
} from "@/lib/availability";
import "./availability.css";

export default function AvailabilityPage() {
  const today = kigaliToday();
  const [anchor, setAnchor] = useState(today);
  const [monthly, setMonthly] = useState(true);
  const start = monthly ? startOfMonth(anchor) : startOfWeek(anchor);
  const end = monthly ? addMonths(start, 1) : addDays(start, 7);
  const [rights, setRights] = useState<string[]>([]);
  const can = (action: string) =>
    rights.includes("apartment-availability." + action);
  const [units, setUnits] = useState<CalendarUnit[]>([]);
  const [stats, setStats] = useState<AvailabilityStatistics | null>(null);
  const [blocks, setBlocks] = useState<AvailabilityBlock[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [revision, refresh] = useState(0);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [available, setAvailable] = useState(false);
  const [status, setStatus] = useState("");
  const [type, setType] = useState("");
  const [dialog, open] = useState<{
    id?: string;
    unit?: string;
    day: string;
  } | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    async function load() {
      setLoading(true);
      setError("");
      try {
        const permissions = await initializeAvailability(signal);
        if (signal.aborted) return;
        setRights(permissions);
        if (!permissions.includes("apartment-availability.view"))
          throw Error("You do not have permission to view availability.");
        const query =
          "?start_date=" + start + "&end_date=" + end + "&per_page=100";
        const [calendar, statistics, list] = await Promise.all([
          all<CalendarUnit>(base + "/calendar" + query, signal),
          api<{ data: AvailabilityStatistics }>(
            base + "/statistics" + query,
            "GET",
            undefined,
            signal,
          ),
          all<AvailabilityBlock>(base + "/blocks" + query, signal),
        ]);
        if (signal.aborted) return;
        setUnits(calendar.items);
        setStats(statistics.data);
        setBlocks(list.items);
      } catch (e) {
        if (!signal.aborted)
          setError(
            e instanceof Error ? e.message : "Unable to load availability.",
          );
      } finally {
        if (!signal.aborted) setLoading(false);
      }
    }
    load();
    return () => controller.abort();
  }, [start, end, revision]);

  useEffect(() => {
    if (dialog) return;
    const sync = () => { if (!document.hidden) refresh(n => n + 1); };
    const timer = setInterval(sync, 60000);
    window.addEventListener("focus", sync);
    return () => { clearInterval(timer); window.removeEventListener("focus", sync); };
  }, [dialog]);

  const categories = new Map(
    units.map((u) => [u.category.public_id, u.category.name]),
  );
  const matches = (u: CalendarUnit) =>
    (!category || category === u.category.public_id) &&
    [u.name, u.unit_number, u.unit_code, u.building, u.category.name]
      .join(" ")
      .toLowerCase()
      .includes(search.trim().toLowerCase());
  const matchingIds = new Set(units.filter(matches).map((u) => u.public_id));
  const rows = blocks.filter(
    (b) =>
      ((!search && !category) || matchingIds.has(b.unit.public_id)) &&
      (!status || status === b.status) &&
      (!type || type === b.block_type),
  );
  function move(n: number) {
    setAnchor(monthly ? addMonths(start, n) : addDays(start, 7 * n));
  }
  return (
    <div className="av-page">
      <header className="av-heading">
        <div>
          <h1>Availability</h1>
          <p>
            Manage apartment availability and date restrictions. All dates use
            Kigali time.
          </p>
        </div>
        {can("create") && !loading && !error && units.length > 0 && (
          <button
            className="av-button av-primary"
            onClick={() =>
              open({ day: today >= start && today < end ? today : start })
            }
          >
            + New block
          </button>
        )}
      </header>
      {message && (
        <div className="av-alert av-success" role="status">
          {message}
        </div>
      )}
      {!error && <AvailabilityStats loading={loading} statistics={stats} />}
      <section className="av-panel">
        <div className="av-toolbar">
          <div className="av-toolbar-group">
            <button
              className="av-button"
              aria-label="Previous period"
              onClick={() => move(-1)}
            >
              ‹
            </button>
            <h2 className="av-period">
              {monthly
                ? formatDate(start, { month: "long", year: "numeric" })
                : formatDate(start) + " – " + formatDate(addDays(end, -1))}
            </h2>
            <button
              className="av-button"
              aria-label="Next period"
              onClick={() => move(1)}
            >
              ›
            </button>
            <button className="av-button" onClick={() => setAnchor(today)}>
              Today
            </button>
          </div>
          <div className="av-toolbar-group">
            {["Week", "Month"].map((label) => (
              <button
                key={label}
                className={
                  "av-button " +
                  (monthly === (label === "Month") ? "av-primary" : "")
                }
                onClick={() => setMonthly(label === "Month")}
              >
                {label}
              </button>
            ))}
            <button
              className="av-button"
              disabled={loading}
              onClick={() => refresh((r) => r + 1)}
            >
              Refresh
            </button>
          </div>
        </div>
        {error ? (
          <p role="alert" className="av-alert av-error">
            {error}
          </p>
        ) : (
          <>
            <div className="av-filters">
              <input
                className="av-input"
                type="search"
                aria-label="Search apartments"
                placeholder="Search apartments"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              <select
                className="av-input"
                aria-label="Category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                <option value="">All categories</option>
                {Array.from(
                  categories,
                  ([id, name]) =>
                    id && (
                      <option key={id} value={id}>
                        {name}
                      </option>
                    ),
                )}
              </select>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={available}
                  onChange={(e) => setAvailable(e.target.checked)}
                />
                Available for entire period
              </label>
            </div>
            <AvailabilityCalendar
              units={units.filter(
                (u) => matches(u) && (!available || u.available_for_period),
              )}
              days={calendarDays(start, end)}
              today={today}
              loading={loading}
              filtered={!!(search || category || available)}
              canCreate={can("create")}
              onCreate={(u, day) => open({ unit: u.public_id, day })}
              onBlock={(b) => open({ id: b.public_id, day: start })}
            />
            <AvailabilityLegend />
          </>
        )}
      </section>
      {!loading && !error && (
        <section className="av-panel">
          <div className="av-toolbar">
            <h2 className="av-period">
              Blocks for this period ({rows.length})
            </h2>
            <div className="av-toolbar-group">
              <select
                aria-label="Block status"
                className="av-input"
                value={status}
                onChange={(e) => setStatus(e.target.value)}
              >
                <option value="">All statuses</option>
                <option value="active">Active</option>
                <option value="cancelled">Cancelled</option>
              </select>
              <select
                aria-label="Block type"
                className="av-input"
                value={type}
                onChange={(e) => setType(e.target.value)}
              >
                <option value="">All types</option>
                {blockOptions.map(([v, l]) => (
                  <option key={v} value={v}>
                    {l}
                  </option>
                ))}
              </select>
            </div>
          </div>
          {!rows.length && (
            <p className="p-6">No matching blocks for this period.</p>
          )}
          {rows.map((b) => (
            <div key={b.public_id} className="av-toolbar">
              <div className="min-w-0 break-words">
                <strong>
                  {b.unit.unit_number} · {b.title}
                </strong>
                <p>
                  {blockLabels[b.block_type]} · {formatDate(b.start_date)} –{" "}
                  {formatDate(b.end_date)} (exclusive) · {b.status}
                </p>
              </div>
              <button
                className="av-button"
                onClick={() => open({ id: b.public_id, day: start })}
              >
                View details
              </button>
            </div>
          ))}
        </section>
      )}
      {dialog && (
        <BlockDialog
          {...dialog}
          units={units}
          can={can}
          close={() => open(null)}
          saved={(msg) => {
            open(null);
            setMessage(msg);
            refresh((r) => r + 1);
          }}
        />
      )}
    </div>
  );
}
