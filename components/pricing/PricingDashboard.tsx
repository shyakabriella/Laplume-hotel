"use client";
import { useEffect, useState } from "react";
import {
  CalendarDays,
  Calculator,
  Tags,
  Plus,
  Building2,
  Percent,
  RefreshCw,
} from "lucide-react";
import { initializeUnits, api } from "@/lib/units";
import { formatDate, kigaliToday } from "@/lib/availability";
import {
  type Catalog,
  type Rate,
  type Kind,
  pricingPath,
  price,
  discount,
  kinds,
  errorMessage,
} from "@/lib/pricing";
import PricingDialog, { type Panel } from "./PricingDialog";

export default function PricingDashboard() {
  const [catalog, setCatalog] = useState<Catalog>();
  const [rights, setRights] = useState<string[]>([]);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [revision, reload] = useState(0);
  const [category, setCategory] = useState("");
  const [unit, setUnit] = useState("");
  const [kind, setKind] = useState("");
  const [currency, setCurrency] = useState("");
  const [panel, open] = useState<Panel>();
  const can = (action: string) =>
    rights.includes("apartment-pricing." + action);
  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    async function load() {
      setError("");
      setCatalog(undefined);
      try {
        const access = await initializeUnits(signal);
        if (signal.aborted) return;
        if (!access.includes("apartment-pricing.view"))
          throw Error("Your account does not have access to pricing.");
        const result = await api<Catalog>(
          pricingPath,
          "GET",
          undefined,
          signal,
        );
        if (!signal.aborted) {
          setRights(access);
          setCatalog(result);
        }
      } catch (e) {
        if (!signal.aborted) setError(errorMessage(e));
      }
    }
    load();
    return () => controller.abort();
  }, [revision]);
  const today = kigaliToday();
  const rates = catalog?.data ?? [];
  const units =
    catalog?.units.filter((u) => !category || u.category === category) ?? [];
  const selected = units.find((u) => u.public_id === unit);
  const visible = rates.filter(
    (r) =>
      (!currency || r.currency === currency) &&
      (!kind || r.kind === kind) &&
      (r.scope === "category"
        ? (!unit && !category) || r.target === (selected?.category || category)
        : unit
          ? r.target === unit
          : !category || units.some((u) => u.public_id === r.target)),
  );
  const active = rates.filter((r) => status(r) === "Active");
  const cards = [
    {
      title: "Active rates",
      icon: Tags,
      count: active.filter((r) => !discount(r.kind)).length,
    },
    {
      title: "Apartment overrides",
      icon: Building2,
      count: active.filter((r) => r.scope === "unit" && !discount(r.kind))
        .length,
    },
    {
      title: "Seasonal rates",
      icon: CalendarDays,
      count: active.filter((r) => r.kind === "seasonal").length,
    },
    {
      title: "Active discounts",
      icon: Percent,
      count: active.filter((r) => discount(r.kind)).length,
    },
  ];
  function status(r: Rate) {
    return !r.active
      ? "Inactive"
      : r.end_date && r.end_date <= today
        ? "Expired"
        : r.start_date && r.start_date > today
          ? "Scheduled"
          : "Active";
  }
  return (
    <div className="av-page pricing">
      <header className="av-heading">
        <div>
          <h1>Pricing &amp; Rates</h1>
          <p>360 View Apartment Kabeza · 360-KABEZA</p>
        </div>
        <div className="av-toolbar-group">
          {catalog && can("calculate") && (
            <button
              className="av-button"
              onClick={() => open({ mode: "calculate" })}
            >
              <Calculator size={17} />
              Price calculator
            </button>
          )}
          {catalog && can("create") && (
            <button
              className="av-button av-primary"
              onClick={() => open({ mode: "edit" })}
            >
              <Plus size={17} />
              New rule
            </button>
          )}
        </div>
      </header>
      {message && (
        <p className="av-alert av-success" role="status">
          {message}
        </p>
      )}
      {error ? (
        <div role="alert" className="av-alert av-error">
          {error}{" "}
          <button className="av-button" onClick={() => reload((n) => n + 1)}>
            Retry
          </button>
        </div>
      ) : !catalog ? (
        <div className="av-empty" role="status">
          Loading pricing…
        </div>
      ) : (
        <>
          <div className="av-stats">
            {cards.map(({ title, count, icon: Icon }) => (
              <div key={title} className="av-stat">
                <div className="av-stat-icon">
                  <Icon size={22} />
                </div>
                <p>{title}</p>
                <strong>{count}</strong>
              </div>
            ))}
          </div>
          <section className="av-panel">
            <div className="av-toolbar">
              <h2 className="av-period">Pricing rules ({visible.length})</h2>
              <button
                className="av-button"
                onClick={() => reload((n) => n + 1)}
              >
                <RefreshCw size={16} />
                Refresh
              </button>
            </div>
            <div className="av-filters">
              <select
                aria-label="Category"
                className="av-input"
                value={category}
                onChange={(e) => {
                  setCategory(e.target.value);
                  setUnit("");
                }}
              >
                <option value="">All categories</option>
                {catalog.categories.map((c) => (
                  <option key={c.public_id} value={c.public_id}>
                    {c.name}
                  </option>
                ))}
              </select>
              <select
                aria-label="Apartment"
                className="av-input"
                value={unit}
                onChange={(e) => setUnit(e.target.value)}
              >
                <option value="">All apartments</option>
                {units.map((u) => (
                  <option key={u.public_id} value={u.public_id}>
                    {u.name}
                  </option>
                ))}
              </select>
              <select
                aria-label="Rule type"
                className="av-input"
                value={kind}
                onChange={(e) => setKind(e.target.value)}
              >
                <option value="">All rule types</option>
                {Object.entries(kinds).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v}
                  </option>
                ))}
              </select>
              <select
                aria-label="Currency"
                className="av-input"
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
              >
                <option value="">Both currencies</option>
                <option>RWF</option>
                <option>USD</option>
              </select>
            </div>
            {!visible.length ? (
              <div className="av-empty">
                <Tags size={30} />
                <h3>
                  {rates.length ? "No matching rules" : "No pricing rules yet"}
                </h3>
                <p>
                  {rates.length
                    ? "Adjust the filters to see more rules."
                    : "Add a rate for a category or apartment to start calculating prices."}
                </p>
              </div>
            ) : (
              <table className="rate-table">
                <thead>
                  <tr>
                    {[
                      "Rule",
                      "Applies to",
                      "Price or discount",
                      "Effective dates",
                      "Status",
                      "Actions",
                    ].map((h) => (
                      <th key={h}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {visible.map((r) => (
                    <tr key={r.public_id}>
                      <td>
                        <strong>{r.name}</strong>
                        <small>{kinds[r.kind]}</small>
                      </td>
                      <td>
                        {r.label}
                        <small>
                          {r.scope === "unit" ? "Apartment" : "Category"}
                        </small>
                      </td>
                      <td>
                        <strong>{price(r)}</strong>
                        <small>
                          {r.period} · {r.minimum_nights} night minimum
                        </small>
                      </td>
                      <td>
                        {r.start_date ? formatDate(r.start_date) : "Any start"}
                        <small>
                          {r.end_date
                            ? "Until " + formatDate(r.end_date) + " (exclusive)"
                            : "No end date"}
                        </small>
                      </td>
                      <td>
                        <span className="rate-status" data-state={status(r)}>
                          {status(r)}
                        </span>
                      </td>
                      <td>
                        <div className="av-toolbar-group">
                          {can("update") && (
                            <button
                              onClick={() => open({ mode: "edit", rate: r })}
                            >
                              Edit
                            </button>
                          )}
                          {can(r.active ? "deactivate" : "activate") && (
                            <button
                              onClick={() => open({ mode: "toggle", rate: r })}
                            >
                              {r.active ? "Deactivate" : "Activate"}
                            </button>
                          )}
                          {can("history") && (
                            <button
                              onClick={() => open({ mode: "history", rate: r })}
                            >
                              History
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </section>
          {panel && (
            <PricingDialog
              panel={panel}
              catalog={catalog}
              unit={unit}
              category={category}
              kind={(kind || "base") as Kind}
              currency={currency || "RWF"}
              close={() => open(undefined)}
              saved={(msg) => {
                open(undefined);
                setMessage(msg);
                reload((n) => n + 1);
              }}
            />
          )}
        </>
      )}
    </div>
  );
}
