import { useEffect, useRef, useState, type FormEvent } from "react";
import { api } from "@/lib/units";
import {
  base,
  icons,
  iconKeywords,
  effective,
  failure,
  type Panel,
  type Catalog,
  type Amenity,
  type Entry,
  type Scope,
  type Assignment,
} from "@/lib/dashboard/amenities";

function Editor({ panel, catalog }: { panel: Panel; catalog: Catalog }) {
  const { item, group, mode } = panel;
  const record = item ?? group;
  const [icon, setIcon] = useState(item?.icon ?? "Check");
  const [search, setSearch] = useState("");
  const [paid, setPaid] = useState(item?.paid ?? false);
  const [currency, setCurrency] = useState(item?.currency ?? "RWF");
  const options = Object.entries(icons).filter(([name]) =>
    (name + " " + (iconKeywords[name] ?? ""))
      .toLowerCase()
      .includes(search.toLowerCase().trim()),
  );
  return (
    <>
      <label>
        Name
        <input
          required
          maxLength={120}
          name="name"
          defaultValue={record?.name}
        />
      </label>
      <label>
        Display order
        <input
          name="display_order"
          type="number"
          min={0}
          max={999999}
          required
          defaultValue={record?.display_order ?? 0}
        />
      </label>
      <label className="col-span-full">
        Description
        <textarea
          name="description"
          maxLength={3000}
          rows={2}
          defaultValue={record?.description ?? ""}
        />
      </label>
      {mode === "edit" && (
        <>
          <label className="col-span-full">
            Amenity category
            <select
              name="group_id"
              required
              defaultValue={item?.group.public_id ?? ""}
            >
              <option value="">Choose category</option>
              {catalog.groups.map((g) => (
                <option key={g.public_id} value={g.public_id}>
                  {g.name}
                </option>
              ))}
            </select>
          </label>
          <div className="col-span-full">
            <label>
              Lucide icon · {icon}
              <input
                type="search"
                placeholder="Search icons or facilities"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </label>
            <input type="hidden" name="icon" value={icon} />
            <div className="icon-list">
              {options.map(([name, Icon]) => (
                <button
                  type="button"
                  aria-label={name}
                  aria-pressed={icon === name}
                  title={name}
                  key={name}
                  onClick={() => setIcon(name as Amenity["icon"])}
                >
                  <Icon size={20} />
                </button>
              ))}
            </div>
            {!options.length && <small>No matching icons</small>}
          </div>
          <label>
            Charge
            <select
              name="paid"
              value={paid ? "1" : "0"}
              onChange={(e) => setPaid(e.target.value === "1")}
            >
              <option value="0">Free</option>
              <option value="1">Paid</option>
            </select>
          </label>
          {paid && (
            <>
              <label>
                Charging frequency
                <select name="frequency" defaultValue={item?.frequency ?? ""}>
                  <option value="">Unspecified</option>
                  {[
                    "once",
                    "per_use",
                    "per_hour",
                    "per_day",
                    "per_night",
                    "per_week",
                    "per_month",
                    "per_person",
                    "per_stay",
                  ].map((v) => (
                    <option key={v} value={v}>
                      {v.replaceAll("_", " ")}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Currency
                <select
                  name="currency"
                  value={currency}
                  onChange={(e) => setCurrency(e.target.value)}
                >
                  <option>RWF</option>
                  <option>USD</option>
                </select>
              </label>
              <label>
                Price (optional)
                <input
                  type="number"
                  step={currency === "USD" ? 0.01 : 1}
                  min={currency === "USD" ? 0.01 : 1}
                  max={9999999999}
                  name="price"
                  defaultValue={item?.price ?? ""}
                />
              </label>
            </>
          )}
          <label>
            Website visibility
            <select name="published" defaultValue={item?.published ? "1" : "0"}>
              <option value="0">Hidden</option>
              <option value="1">Show when active and assigned</option>
            </select>
          </label>
          <label>
            Placement
            <select name="featured" defaultValue={item?.featured ? "1" : "0"}>
              <option value="0">Standard</option>
              <option value="1">Featured</option>
            </select>
          </label>
          {!item && (
            <p className="col-span-full text-slate-600">
              New amenities start inactive and unassigned. Confirm availability
              separately using Assign.
            </p>
          )}
        </>
      )}
    </>
  );
}

function Assign({ item, catalog }: { item: Amenity; catalog: Catalog }) {
  const [scope, setScope] = useState<Scope>("unit");
  const [mode, setMode] = useState("");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [ids, setIds] = useState<string[]>([]);
  const targets = (
    scope === "unit" ? catalog.units : catalog.categories
  ).filter(
    (t) =>
      (!category || t.category === category) &&
      t.name.toLowerCase().includes(search.trim().toLowerCase()),
  );
  const all =
    targets.length > 0 && targets.every((t) => ids.includes(t.public_id));
  return (
    <>
      <p className="col-span-full">
        Property setting ·{" "}
        {effective(item)?.included ? "Included" : "Not included"}. Apartment
        overrides take priority over category settings, then the property
        setting.
      </p>
      <label>
        Apply to
        <select
          name="scope"
          value={scope}
          onChange={(e) => {
            setScope(e.target.value as Scope);
            setCategory("");
            setIds([]);
            setSearch("");
            setMode("");
          }}
        >
          <option value="unit">Apartment units</option>
          <option value="category">Apartment categories</option>
          <option value="property">Entire property</option>
        </select>
      </label>
      <label>
        Action
        <select
          required
          name="mode"
          value={mode}
          onChange={(e) => setMode(e.target.value)}
        >
          <option value="">Choose action</option>
          <option value="include">Include</option>
          {scope !== "property" && <option value="exclude">Exclude</option>}
          <option value="inherit">
            {scope === "property"
              ? "Remove property setting"
              : "Restore inheritance"}
          </option>
        </select>
      </label>
      {scope !== "property" && (
        <>
          <label>
            Find targets
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </label>
          {scope === "unit" && (
            <label>
              Apartment category
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                <option value="">All categories</option>
                {catalog.categories.map((t) => (
                  <option key={t.public_id} value={t.public_id}>
                    {t.name}
                  </option>
                ))}
              </select>
            </label>
          )}
          <div className="col-span-full">
            <button
              type="button"
              className="av-button"
              disabled={!targets.length}
              onClick={() =>
                setIds(
                  all
                    ? ids.filter(
                        (id) => !targets.some((t) => t.public_id === id),
                      )
                    : [
                        ...new Set([
                          ...ids,
                          ...targets.map((t) => t.public_id),
                        ]),
                      ],
                )
              }
            >
              {all ? "Deselect matches" : "Select matches"}
            </button>{" "}
            {ids.length} selected
            {ids.map((id) => (
              <input key={id} type="hidden" name="targets[]" value={id} />
            ))}
            <div className="mt-2 max-h-56 overflow-auto">
              {!targets.length && <p>No matching targets.</p>}
              {targets.map((t) => {
                const row =
                  scope === "unit"
                    ? effective(item, t.category, t.public_id)
                    : effective(item, t.public_id);
                return (
                  <label key={t.public_id} className="amenity-check">
                    <input
                      type="checkbox"
                      checked={ids.includes(t.public_id)}
                      onChange={(e) =>
                        setIds(
                          e.target.checked
                            ? [...ids, t.public_id]
                            : ids.filter((id) => id !== t.public_id),
                        )
                      }
                    />
                    {t.name} ·{" "}
                    {row
                      ? (row.included ? "Included" : "Excluded") +
                        " via " +
                        row.scope
                      : "Unassigned"}
                  </label>
                );
              })}
            </div>
          </div>
        </>
      )}
      <label
        className="amenity-check col-span-full"
        key={mode + scope + ids.join(",")}
      >
        <input type="checkbox" name="confirmed" value="1" required />I confirm
        this change for{" "}
        {scope === "property"
          ? "the entire property"
          : ids.length + " selected targets"}
        .
      </label>
    </>
  );
}
function History({ catalog, entries }: { catalog: Catalog; entries: Entry[] }) {
  function describe(key: string, value: unknown) {
    if (key === "group") return (value as { name: string })?.name;
    if (key === "assignments" && Array.isArray(value))
      return (
        value
          .map((r: Assignment) => {
            const name = (
              r.scope === "unit" ? catalog.units : catalog.categories
            ).find((t) => t.public_id === r.target)?.name;
            return (
              (r.included ? "Include " : "Exclude ") +
              r.scope +
              (r.scope === "property" ? "" : " " + (name ?? r.target))
            );
          })
          .join(", ") || "Unassigned"
      );
    return String(value ?? "—");
  }
  return entries.length ? (
    entries.map((entry, i) => (
      <article className="border-b border-slate-200 pb-3" key={i}>
        <strong>
          {entry.action.replace(".", " ")} · {entry.actor ?? "Administrator"}
        </strong>
        <p>
          {new Date(entry.created_at).toLocaleString("en-GB", {
            timeZone: "Africa/Kigali",
          })}{" "}
          Kigali
        </p>
        {Object.entries(entry.after).map(([key, value]) => {
          const before = entry.before?.[key as keyof typeof entry.before];
          if (
            key === "public_id" ||
            JSON.stringify(before) === JSON.stringify(value)
          )
            return null;
          return (
            <p key={key}>
              <b className="capitalize">{key.replaceAll("_", " ")}</b>{" "}
              {entry.before && describe(key, before) + " → "}
              {describe(key, value)}
            </p>
          );
        })}
      </article>
    ))
  ) : (
    <p>No changes recorded.</p>
  );
}

type Props = {
  panel: Panel;
  catalog: Catalog;
  close: () => void;
  saved: (msg: string) => void;
};
export default function AmenityDialog({ panel, catalog, close, saved }: Props) {
  const { mode, item, group } = panel;
  const ref = useRef<HTMLDialogElement>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [entries, setEntries] = useState<Entry[]>();
  const record = item ?? group;
  const action = item?.active ? "Deactivate" : "Activate";
  const title = {
    edit: item ? "Edit amenity" : "New amenity",
    group: group ? "Edit category" : "New category",
    toggle: action + " amenity",
    history: "Change history",
    assign: "Assign amenity",
  }[mode];
  const path =
    base +
    (mode === "group" ? "/groups" : "") +
    (record ? "/" + record.public_id : "");
  useEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    const controller = new AbortController();
    if (mode === "history")
      api<{ data: Entry[] }>(
        path + "/history",
        "GET",
        undefined,
        controller.signal,
      )
        .then((r) => setEntries(r.data))
        .catch((e) => {
          if (!controller.signal.aborted) setError(failure(e));
        });
    return () => {
      controller.abort();
      dialog.close();
    };
  }, [path, mode]);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const body = new FormData(event.currentTarget);
    if (
      mode === "assign" &&
      body.get("scope") !== "property" &&
      !body.has("targets[]")
    ) {
      setError("Select at least one target.");
      return;
    }
    if (record) body.set("_method", "PATCH");
    setBusy(true);
    setError("");
    try {
      await api(
        path +
          (mode === "toggle"
            ? "/" + action.toLowerCase()
            : mode === "assign"
              ? "/assignments"
              : ""),
        "POST",
        body,
      );
      saved(
        mode === "assign"
          ? "Assignments updated."
          : mode === "toggle"
            ? "Amenity " + action.toLowerCase() + "d."
            : mode === "group"
              ? "Category saved."
              : "Amenity saved.",
      );
    } catch (e) {
      setBusy(false);
      setError(failure(e));
    }
  }
  return (
    <dialog
      className="rate-dialog amenity-dialog"
      ref={ref}
      aria-labelledby="amen-title"
      onCancel={(e) => {
        e.preventDefault();
        if (!busy) close();
      }}
    >
      <header className="av-toolbar">
        <h2 id="amen-title" className="av-period">
          {title}
        </h2>
        <button className="av-button" disabled={busy} onClick={close}>
          Close
        </button>
      </header>
      <div className="grid gap-4 p-5">
        {record && <strong>{record.name}</strong>}
        {mode === "history" ? (
          entries ? (
            <History catalog={catalog} entries={entries} />
          ) : (
            !error && "Loading history…"
          )
        ) : (
          <form onSubmit={submit} onChange={() => setError("")}>
            <fieldset
              disabled={busy}
              className="grid min-w-0 gap-4 sm:grid-cols-2"
            >
              {mode === "assign" && item ? (
                <Assign item={item} catalog={catalog} />
              ) : mode === "toggle" ? (
                <p className="col-span-full">
                  {action} this amenity?{" "}
                  {item?.active
                    ? "This hides it from the website and preserves its assignments."
                    : "Only confirmed assignments with website visibility enabled will be public."}
                </p>
              ) : (
                <Editor panel={panel} catalog={catalog} />
              )}
              <button
                disabled={busy}
                className="av-button av-primary col-span-full"
              >
                {busy
                  ? "Saving…"
                  : mode === "toggle"
                    ? action
                    : mode === "assign"
                      ? "Confirm assignments"
                      : "Save changes"}
              </button>
            </fieldset>
          </form>
        )}
        {error && (
          <p role="alert" className="av-alert av-error">
            {error}
          </p>
        )}
      </div>
    </dialog>
  );
}
