"use client";

import { useEffect, useState } from "react";

import {
  Building2,
  CircleCheck,
  CirclePause,
  Wrench,
  Archive,
  CircleOff,
  Plus,
  Search,
  RefreshCw,
  Pencil,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

import UnitEditor from "@/components/units/UnitEditor";

import {
  api,
  all,
  initializeUnits,
  UNIT_API,
  CATEGORY_API,
  statusLabels,
  statusColors,
  type ApartmentUnit,
  type UnitCategory,
  type UnitPage,
  type UnitStatistics,
  type UnitHistory,
} from "@/lib/units";

import "./units.css";

export default function ApartmentUnitsPage() {
  const [permissions, setPermissions] = useState<string[]>([]);
  const [categories, setCategories] = useState<UnitCategory[]>([]);
  const [units, setUnits] = useState<UnitPage>();
  const [stats, setStats] = useState<UnitStatistics>();

  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const [page, setPage] = useState(1);
  const [revision, refresh] = useState(0);
  const [search, setSearch] = useState("");
  const [term, setTerm] = useState("");
  const [category, setCategory] = useState("");
  const [status, setStatus] = useState("");
  const [archived, setArchived] = useState(false);

  const [editor, setEditor] = useState<{
    unit?: ApartmentUnit;
  } | null>(null);

  const [history, setHistory] = useState<{
    unit: ApartmentUnit;
    records: UnitHistory[];
  } | null>(null);

  function can(action: string) {
    return permissions.includes("apartment-units." + action);
  }

  useEffect(() => {
    const controller = new AbortController();

    async function load() {
      setLoading(true);
      setError("");

      try {
        const rights = await initializeUnits(controller.signal);

        if (controller.signal.aborted) return;

        setPermissions(rights);

        if (!rights.includes("apartment-units.view")) {
          throw Error("You do not have access to apartment units.");
        }

        const query = new URLSearchParams({
          page: String(page),
          per_page: "10",
          archived: archived ? "1" : "0",
        });

        if (term) query.set("search", term);

        if (category) {
          query.set("category_public_id", category);
        }

        if (status) {
          query.set("operational_status", status);
        }

        const [list, summary, availableCategories] =
          await Promise.all([
            api<UnitPage>(
              `${UNIT_API}?${query}`,
              "GET",
              undefined,
              controller.signal
            ),

            api<{ data: UnitStatistics }>(
              `${UNIT_API}/statistics`,
              "GET",
              undefined,
              controller.signal
            ),

            all<UnitCategory>(
              CATEGORY_API + "?per_page=100",
              controller.signal
            ),
          ]);

        if (controller.signal.aborted) return;

        if (page > list.meta.last_page && page > 1) {
          setPage(Math.max(1, list.meta.last_page));
          return;
        }

        setUnits(list);
        setStats(summary.data);

        setCategories(
          availableCategories.items.filter(
            (item) => item.is_active !== false
          )
        );
      } catch (e) {
        if (!controller.signal.aborted) {
          setError((e as Error).message);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    void load();

    return () => controller.abort();
  }, [page, term, category, status, archived, revision]);

  function saved(text: string) {
    setEditor(null);
    setMessage(text);
    setError("");
    refresh((value) => value + 1);
  }

  async function action(unit: ApartmentUnit, name: string) {
    if (!name || busy) return;

    const base = `${UNIT_API}/${unit.public_id}`;

    setBusy(true);
    setError("");
    setMessage("");

    try {
      if (name === "history") {
        const result = await api<{ data: UnitHistory[] }>(
          `${base}/history?per_page=100`
        );

        setHistory({
          unit,
          records: result.data,
        });

        return;
      }

      const form = new FormData();

      if (
        name === "maintenance" ||
        name === "out_of_service" ||
        name === "deactivate"
      ) {
        const reason = window.prompt(
          `Enter the reason for changing unit ${unit.unit_number}`
        );

        if (!reason?.trim()) return;

        form.set("reason", reason.trim());
      }

      if (
        name === "maintenance" ||
        name === "out_of_service"
      ) {
        form.set("operational_status", name);

        await api(
          `${base}/maintenance`,
          "PATCH",
          form
        );
      } else if (name === "archive") {
        if (!window.confirm(
          `Archive apartment unit ${unit.unit_number}?`
        )) return;

        await api(base, "DELETE");
      } else if (name === "reorder") {
        const value = window.prompt(
          "Enter display order",
          String(unit.display_order)
        );

        if (value === null) return;

        if (!/^\d+$/.test(value.trim())) {
          throw Error("Enter a valid display order.");
        }

        form.set("display_order", value.trim());

        await api(`${base}/reorder`, "PATCH", form);
      } else {
        await api(`${base}/${name}`, "PATCH", form);
      }

      saved("Apartment unit updated successfully.");
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  const cards = [
    {
      label: "Total Units",
      value: stats?.total,
      icon: Building2,
      color: "bg-blue-50 text-blue-800",
    },
    {
      label: "Active",
      value: stats?.active,
      icon: CircleCheck,
      color: "bg-emerald-50 text-emerald-700",
    },
    {
      label: "Maintenance",
      value: stats?.maintenance,
      icon: Wrench,
      color: "bg-amber-50 text-amber-700",
    },
    {
      label: "Out of Service",
      value: stats?.out_of_service,
      icon: CircleOff,
      color: "bg-red-50 text-red-700",
    },
    {
      label: "Inactive",
      value: stats?.inactive,
      icon: CirclePause,
      color: "bg-slate-100 text-slate-700",
    },
    {
      label: "Archived",
      value: stats?.archived,
      icon: Archive,
      color: "bg-purple-50 text-purple-700",
    },
  ];

  return (
    <div className="units space-y-6">

      {/* PAGE HEADER */}

      <div className="flex flex-wrap items-center justify-between gap-4">

        <div>
          <h1 className="text-2xl font-semibold">
            Apartment Units
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Manage physical apartment units at 360 View Apartment Kabeza.
          </p>
        </div>

        <div className="flex gap-3">
          <button
            className="unit-secondary"
            aria-label="Refresh apartment units"
            onClick={() => refresh((value) => value + 1)}
          >
            <RefreshCw
              size={18}
              className={loading ? "animate-spin" : ""}
            />
          </button>

          {can("create") && (
            <button
              className="unit-primary"
              disabled={loading || busy}
              onClick={() => setEditor({})}
            >
              <Plus size={19} />
              Register Unit
            </button>
          )}
        </div>
      </div>

      {/* STATISTICS */}

      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-6">
        {cards.map((card) => {
          const Icon = card.icon;

          return (
            <div
              key={card.label}
              className="unit-panel unit-stat p-5"
            >
              <div
                className={`mb-4 flex h-11 w-11 items-center justify-center rounded-xl ${card.color}`}
              >
                <Icon size={22} strokeWidth={1.7} />
              </div>

              <p className="text-3xl font-semibold">
                {card.value ?? "—"}
              </p>

              <p className="mt-2 text-sm text-slate-500">
                {card.label}
              </p>
            </div>
          );
        })}
      </div>

      {message && (
        <div
          role="status"
          className="rounded-xl bg-emerald-50 p-4 text-emerald-800"
        >
          {message}
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="rounded-xl bg-red-50 p-4 text-red-800"
        >
          {error}

          <button
            className="ml-3 underline"
            onClick={() => refresh((value) => value + 1)}
          >
            Refresh
          </button>
        </div>
      )}

      {/* FILTERS */}

      <div className="unit-panel p-5">
        <form
          onSubmit={(event) => {
            event.preventDefault();
            setPage(1);
            setTerm(search.trim());
          }}
          className="grid items-end gap-4 md:grid-cols-2 xl:grid-cols-5"
        >
          <label>
            Search Unit
            <input
              placeholder="Number, name or code"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </label>

          <label>
            Apartment Category
            <select
              value={category}
              onChange={(event) => {
                setCategory(event.target.value);
                setPage(1);
              }}
            >
              <option value="">All Categories</option>

              {categories.map((item) => (
                <option
                  key={item.public_id}
                  value={item.public_id}
                >
                  {item.name}
                </option>
              ))}
            </select>
          </label>

          <label>
            Operational Status
            <select
              value={status}
              onChange={(event) => {
                setStatus(event.target.value);
                setPage(1);
              }}
            >
              <option value="">All Statuses</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
              <option value="maintenance">Maintenance</option>
              <option value="out_of_service">Out of Service</option>
            </select>
          </label>

          <label>
            Records
            <select
              value={archived ? "1" : "0"}
              onChange={(event) => {
                setArchived(event.target.value === "1");
                setPage(1);
              }}
            >
              <option value="0">Current Units</option>
              <option value="1">Archived Units</option>
            </select>
          </label>

          <div className="flex gap-2">
            <button type="submit" className="unit-primary">
              <Search size={17} />
              Search
            </button>

            <button
              type="button"
              className="unit-secondary"
              onClick={() => {
                setSearch("");
                setTerm("");
                setCategory("");
                setStatus("");
                setArchived(false);
                setPage(1);
              }}
            >
              Clear
            </button>
          </div>
        </form>
      </div>

      {/* UNIT TABLE */}

      <div className="unit-panel overflow-hidden">

        <div className="flex items-center justify-between p-6">
          <h2 className="text-lg font-semibold">
            {archived
              ? "Archived Apartments"
              : "Registered Apartments"}
          </h2>

          <span className="rounded-full bg-slate-100 px-4 py-2 text-xs">
            {units?.meta.total ?? 0} Units
          </span>
        </div>

        {loading ? (
          <div className="space-y-4 p-6">
            {[1, 2, 3, 4].map((item) => (
              <div
                key={item}
                className="h-16 animate-pulse rounded-xl bg-slate-100"
              />
            ))}
          </div>
        ) : units?.data.length ? (
          <div className="overflow-x-auto">
            <table className="min-w-[980px]">

              <thead>
                <tr>
                  <th>Unit</th>
                  <th>Category</th>
                  <th>Building</th>
                  <th>Floor</th>
                  <th>Guests</th>
                  <th>Size</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {units.data.map((unit) => (
                  <tr key={unit.public_id}>

                    <td>
                      <div className="flex items-center gap-3">
                        <div className="rounded-xl bg-[#0B3553]/10 p-3">
                          <Building2 size={21} />
                        </div>

                        <div>
                          <p className="font-semibold">
                            {unit.unit_number}
                          </p>

                          <p className="mt-1 text-xs text-slate-500">
                            {unit.unit_code}
                          </p>

                          {unit.name && (
                            <p className="text-xs text-slate-500">
                              {unit.name}
                            </p>
                          )}
                        </div>
                      </div>
                    </td>

                    <td>
                      {unit.category?.name || "—"}
                    </td>

                    <td>{unit.building || "—"}</td>

                    <td>{unit.floor || "—"}</td>

                    <td>{unit.max_guests ?? "—"}</td>

                    <td>
                      {unit.size_sqm
                        ? `${unit.size_sqm} m²`
                        : "—"}
                    </td>

                    <td>
                      <span
                        className={`whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-medium ${
                          unit.is_archived
                            ? "bg-purple-50 text-purple-700"
                            : statusColors[unit.operational_status]
                        }`}
                      >
                        {unit.is_archived
                          ? "Archived"
                          : statusLabels[unit.operational_status]}
                      </span>
                    </td>

                    <td>
                      <div className="flex items-center gap-2">
                        {!archived && can("update") && (
                          <button
                            className="unit-secondary"
                            disabled={busy}
                            onClick={() => setEditor({ unit })}
                          >
                            <Pencil size={15} />
                            Edit
                          </button>
                        )}

                        <select
                          aria-label={`Actions for ${unit.unit_number}`}
                          className="min-w-[135px]"
                          value=""
                          disabled={busy}
                          onChange={(event) =>
                            void action(unit, event.target.value)
                          }
                        >
                          <option value="">Actions</option>

                          {!archived && (
                            <>
                              {can("activate") &&
                                unit.operational_status !== "active" && (
                                  <option value="activate">
                                    Activate
                                  </option>
                                )}

                              {can("deactivate") &&
                                unit.operational_status !== "inactive" && (
                                  <option value="deactivate">
                                    Deactivate
                                  </option>
                                )}

                              {can("maintenance") && (
                                <>
                                  <option value="maintenance">
                                    Maintenance
                                  </option>

                                  <option value="out_of_service">
                                    Out of Service
                                  </option>
                                </>
                              )}

                              {can("reorder") && (
                                <option value="reorder">
                                  Display Order
                                </option>
                              )}

                              {can("delete") && (
                                <option value="archive">
                                  Archive
                                </option>
                              )}
                            </>
                          )}

                          {archived && can("restore") && (
                            <option value="restore">
                              Restore
                            </option>
                          )}

                          {can("history") && (
                            <option value="history">
                              View History
                            </option>
                          )}
                        </select>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : !error ? (
          <div className="border-t border-slate-100 px-6 py-20 text-center">
            <div className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-full bg-[#0B3553]/5">
              <Building2
                size={38}
                strokeWidth={1.4}
              />
            </div>

            <h3 className="text-xl font-semibold">
              {archived
                ? "No archived units"
                : "No apartment units found"}
            </h3>

            <p className="mt-3 text-sm text-slate-500">
              {archived
                ? "Archived units will appear here."
                : "Register a physical apartment unit or adjust your filters."}
            </p>

            {!archived && can("create") && (
              <button
                className="unit-primary mt-6"
                onClick={() => setEditor({})}
              >
                <Plus size={18} />
                Register Unit
              </button>
            )}
          </div>
        ) : null}

        {units && units.meta.last_page > 1 && (
          <div className="flex items-center justify-between border-t border-slate-200 p-5">
            <span className="text-sm text-slate-500">
              Page {page} of {units.meta.last_page}
            </span>

            <div className="flex gap-2">
              <button
                className="unit-secondary"
                disabled={page <= 1 || loading}
                onClick={() => setPage((value) => value - 1)}
              >
                <ChevronLeft size={18} />
                Previous
              </button>

              <button
                className="unit-secondary"
                disabled={page >= units.meta.last_page || loading}
                onClick={() => setPage((value) => value + 1)}
              >
                Next
                <ChevronRight size={18} />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* HISTORY */}

      {history && (
        <div className="unit-panel p-6">

          <div className="mb-6 flex items-center justify-between">
            <h2 className="text-lg font-semibold">
              Activity History — {history.unit.unit_number}
            </h2>

            <button
              className="unit-secondary"
              onClick={() => setHistory(null)}
            >
              Close
            </button>
          </div>

          {history.records.map((record) => (
            <div
              key={record.public_id}
              className="border-t border-slate-100 py-4"
            >
              <p className="font-semibold capitalize">
                {record.action.replaceAll("_", " ")}
              </p>

              <p className="mt-1 text-sm text-slate-500">
                {record.performed_by || "System"} ·{" "}
                {new Date(record.created_at).toLocaleString()}
              </p>

              {record.reason && (
                <p className="mt-2 text-sm">
                  {record.reason}
                </p>
              )}
            </div>
          ))}

          {!history.records.length && (
            <p>No history records available.</p>
          )}
        </div>
      )}

      {/* REGISTRATION AND EDITING */}

      {editor && (
        <UnitEditor
          unit={editor.unit}
          categories={categories}
          close={() => setEditor(null)}
          saved={saved}
        />
      )}
    </div>
  );
}
