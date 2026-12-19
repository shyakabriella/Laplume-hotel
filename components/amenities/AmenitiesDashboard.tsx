"use client";
import { useEffect, useState } from "react";
import {
  Plus,
  LayoutGrid,
  List,
  Star,
  Tags,
  Globe,
  CheckCircle,
  RefreshCw,
} from "lucide-react";
import { initializeUnits, api } from "@/lib/units";
import {
  base,
  icons,
  effective,
  cost,
  failure,
  type Panel,
  type Catalog,
  type Amenity,
} from "@/lib/dashboard/amenities";
import AmenityDialog from "./AmenityDialog";

export default function AmenitiesDashboard() {
  const [catalog, setCatalog] = useState<Catalog>();
  const [rights, setRights] = useState<string[]>([]);
  const [revision, reload] = useState(0);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [panel, open] = useState<Panel>();
  const [grid, setGrid] = useState(false);
  const [groups, setGroups] = useState(false);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("");
  const [groupId, setGroup] = useState("");
  const [unit, setUnit] = useState("");
  const can = (key: string) => rights.includes("apartment-amenities." + key);
  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    async function load() {
      setCatalog(undefined);
      setError("");
      try {
        const access = await initializeUnits(signal);
        if (signal.aborted) return;
        if (!access.includes("apartment-amenities.view"))
          throw Error("You do not have permission to view amenities.");
        const data = await api<Catalog>(base, "GET", undefined, signal);
        if (!signal.aborted) {
          setCatalog(data);
          setRights(access);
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
        <div role="alert" className="av-alert av-error">
          {error}
          <button className="av-button" onClick={() => reload((n) => n + 1)}>
            Retry
          </button>
        </div>
      </div>
    );
  if (!catalog)
    return (
      <div role="status" className="av-empty">
        Loading amenities…
      </div>
    );
  const { data, units } = catalog;
  const selected = units.find((u) => u.public_id === unit);
  const assigned = (a: Amenity) =>
    effective(a, selected?.category, selected?.public_id);
  const visible = data.filter(
    (a) =>
      (!groupId || a.group.public_id === groupId) &&
      (!unit || assigned(a)?.included) &&
      [a.name, a.description, a.group.name]
        .join(" ")
        .toLowerCase()
        .includes(search.toLowerCase().trim()) &&
      (!filter ||
        (
          {
            active: a.active,
            inactive: !a.active,
            free: !a.paid,
            paid: a.paid,
            featured: a.featured,
            published: a.published,
            hidden: !a.published,
            property: effective(a)?.included,
            unassigned: !a.assignments.some((r) => r.included),
          } as Record<string, boolean | undefined>
        )[filter]),
  );
  const cards = [
    { label: "Total amenities", icon: Tags, count: data.length },
    {
      label: "Active",
      icon: CheckCircle,
      count: data.filter((a) => a.active).length,
    },
    {
      label: "Featured",
      icon: Star,
      count: data.filter((a) => a.featured).length,
    },
    {
      label: "Public property amenities",
      icon: Globe,
      count: data.filter(
        (a) => a.active && a.published && effective(a)?.included,
      ).length,
    },
  ];
  return (
    <div className="av-page pricing amenities">
      <header className="av-heading">
        <div>
          <h1>Amenities</h1>
          <p>360 View Apartment Kabeza · 360-KABEZA</p>
        </div>
        <div className="av-toolbar-group">
          {can("categories") && (
            <button
              className="av-button"
              onClick={() => open({ mode: "group" })}
            >
              New category
            </button>
          )}
          {can("create") && (
            <button
              className="av-button av-primary"
              disabled={!catalog.groups.length}
              onClick={() => open({ mode: "edit" })}
            >
              <Plus size={17} />
              New amenity
            </button>
          )}
        </div>
      </header>
      {message && (
        <p role="status" className="av-alert av-success">
          {message}
        </p>
      )}
      <div className="av-stats">
        {cards.map(({ label, icon: Icon, count }) => (
          <article key={label} className="av-stat">
            <div className="av-stat-icon">
              <Icon size={22} />
            </div>
            <p>{label}</p>
            <strong>{count}</strong>
          </article>
        ))}
      </div>
      <section className="av-panel">
        <div className="av-toolbar">
          <div className="av-toolbar-group">
            <button
              className={"av-button " + (!groups ? "av-primary" : "")}
              onClick={() => setGroups(false)}
            >
              Amenities ({visible.length})
            </button>
            <button
              className={"av-button " + (groups ? "av-primary" : "")}
              onClick={() => setGroups(true)}
            >
              Categories ({catalog.groups.length})
            </button>
          </div>
          <div className="av-toolbar-group">
            {!groups && (
              <>
                <button
                  className="av-button"
                  aria-pressed={!grid}
                  onClick={() => setGrid(false)}
                >
                  <List size={16} />
                  Table
                </button>
                <button
                  className="av-button"
                  aria-pressed={grid}
                  onClick={() => setGrid(true)}
                >
                  <LayoutGrid size={16} />
                  Grid
                </button>
              </>
            )}
            <button
              className="av-button"
              aria-label="Refresh amenities"
              onClick={() => reload((n) => n + 1)}
            >
              <RefreshCw size={16} />
            </button>
          </div>
        </div>
        {groups ? (
          <>
            {!catalog.groups.length && (
              <div className="av-empty">No amenity categories yet.</div>
            )}
            {catalog.groups.map((group) => (
              <div key={group.public_id} className="av-toolbar">
                <div className="min-w-0 wrap-anywhere">
                  <strong>
                    {group.display_order} · {group.name}
                  </strong>
                  <p>{group.description}</p>
                  <small>
                    {
                      data.filter((a) => a.group.public_id === group.public_id)
                        .length
                    }{" "}
                    amenities
                  </small>
                </div>
                <div className="av-toolbar-group">
                  {can("categories") && (
                    <button
                      className="av-button"
                      onClick={() => open({ mode: "group", group })}
                    >
                      Edit category
                    </button>
                  )}
                  {can("history") && (
                    <button
                      className="av-button"
                      onClick={() => open({ mode: "history", group })}
                    >
                      History
                    </button>
                  )}
                </div>
              </div>
            ))}
          </>
        ) : (
          <>
            <div className="av-filters">
              <input
                type="search"
                className="av-input"
                placeholder="Search amenities"
                aria-label="Search amenities"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              <select
                className="av-input"
                aria-label="Amenity category"
                value={groupId}
                onChange={(e) => setGroup(e.target.value)}
              >
                <option value="">All categories</option>
                {catalog.groups.map((g) => (
                  <option key={g.public_id} value={g.public_id}>
                    {g.name}
                  </option>
                ))}
              </select>
              <select
                className="av-input"
                aria-label="Filter amenities"
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
              >
                <option value="">All amenities</option>
                {[
                  "active",
                  "inactive",
                  "free",
                  "paid",
                  "featured",
                  "published",
                  "hidden",
                  "property",
                  "unassigned",
                ].map((f) => (
                  <option key={f} value={f}>
                    {f[0].toUpperCase() + f.slice(1)}
                  </option>
                ))}
              </select>
              <select
                aria-label="Apartment assignments"
                className="av-input"
                value={unit}
                onChange={(e) => setUnit(e.target.value)}
              >
                <option value="">All apartments</option>
                {units.map((u) => (
                  <option key={u.public_id} value={u.public_id}>
                    Apartment {u.name}
                  </option>
                ))}
              </select>
            </div>
            {!visible.length ? (
              <div className="av-empty">
                <Tags size={32} />
                <h3>
                  {data.length ? "No matching amenities" : "No amenities yet"}
                </h3>
                <p>
                  {data.length
                    ? "Try another filter."
                    : !catalog.groups.length
                      ? "Create an amenity category first."
                      : "Add an amenity, confirm where it applies and activate it."}
                </p>
              </div>
            ) : (
              <table className={"rate-table " + (grid ? "amenity-grid" : "")}>
                <thead>
                  <tr>
                    {[
                      "Amenity",
                      "Category",
                      "Charge",
                      "Assignment",
                      "Status",
                      "Actions",
                    ].map((h) => (
                      <th key={h}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {visible.map((item) => {
                    const Icon = icons[item.icon] ?? Tags;
                    return (
                      <tr key={item.public_id}>
                        <td>
                          <div className="flex items-center gap-2">
                            <Icon
                              className="shrink-0 text-[#927846]"
                              size={20}
                            />
                            <strong>{item.name}</strong>
                          </div>
                          <small>{item.description}</small>
                        </td>
                        <td>
                          {item.group.name}
                          <small>Order {item.display_order}</small>
                        </td>
                        <td>{cost(item)}</td>
                        <td>
                          {unit
                            ? "Via " + assigned(item)?.scope
                            : effective(item)?.included
                              ? "Property-wide"
                              : item.assignments.some((a) => a.included)
                                ? "Selected targets"
                                : "Unassigned"}
                          <small>
                            {
                              item.assignments.filter(
                                (r) => r.scope !== "property",
                              ).length
                            }{" "}
                            overrides
                          </small>
                        </td>
                        <td>
                          <span
                            className="rate-status"
                            data-state={item.active ? "Active" : "Inactive"}
                          >
                            {item.active ? "Active" : "Inactive"}
                          </span>
                          <small>
                            {item.published ? "Website enabled" : "Hidden"}
                            {item.featured ? " · Featured" : ""}
                          </small>
                        </td>
                        <td>
                          <div className="av-toolbar-group">
                            {can("update") && (
                              <button
                                onClick={() => open({ mode: "edit", item })}
                              >
                                Edit
                              </button>
                            )}
                            {can("assign") && (
                              <button
                                onClick={() => open({ mode: "assign", item })}
                              >
                                Assign
                              </button>
                            )}
                            {can(item.active ? "deactivate" : "activate") && (
                              <button
                                onClick={() => open({ mode: "toggle", item })}
                              >
                                {item.active ? "Deactivate" : "Activate"}
                              </button>
                            )}
                            {can("history") && (
                              <button
                                onClick={() => open({ mode: "history", item })}
                              >
                                History
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </>
        )}
      </section>
      {panel && (
        <AmenityDialog
          panel={panel}
          catalog={catalog}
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
