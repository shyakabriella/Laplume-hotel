import { useEffect, useRef, useState, type FormEvent } from "react";
import { api } from "@/lib/units";
import { formatDate } from "@/lib/availability";
import {
  base,
  type Catalog,
  type Ticket,
  type Entry,
  type Evidence,
  type Panel,
  type Mode,
  type Status,
  labels,
  priorities,
  transitions,
  closed,
  place,
  money,
  failure,
} from "@/lib/dashboard/maintenance";

function Editor({ ticket: t, catalog }: { ticket?: Ticket; catalog: Catalog }) {
  const [common, setCommon] = useState(t ? !t.unit_id : !catalog.units.length);
  const [preventive, setPreventive] = useState(t?.type === "preventive");
  const [repeat, setRepeat] = useState("");
  const [block, setBlock] = useState(!!t?.blocks_unit);
  const [code, setCode] = useState(t?.currency ?? "RWF");
  const costs = {
    estimated: "Estimated total",
    materials: "Materials",
    labour: "Labour",
    other_cost: "Other actual costs",
  };
  return (
    <>
      <label className="col-span-full">
        Request title
        <input name="title" defaultValue={t?.title} required maxLength={150} />
      </label>
      <label>
        Location
        <select
          value={common ? "common" : "unit"}
          onChange={(e) => {
            setCommon(e.target.value === "common");
            setBlock(false);
          }}
        >
          <option value="unit">Apartment</option>
          <option value="common">Common area</option>
        </select>
      </label>
      {common ? (
        <label>
          Common area
          <input
            name="common_area"
            required
            maxLength={120}
            defaultValue={t?.common_area ?? ""}
          />
        </label>
      ) : (
        <label>
          Apartment
          <select name="unit_id" required defaultValue={t?.unit_id ?? ""}>
            <option value="">Choose apartment</option>
            {catalog.units.map((u) => (
              <option key={u.public_id} value={u.public_id}>
                {u.unit_number}
              </option>
            ))}
          </select>
        </label>
      )}
      <label>
        Category
        <input
          name="category"
          required
          maxLength={80}
          list="maintenance-categories"
          placeholder="Select or enter category"
          defaultValue={t?.category}
        />
        <datalist id="maintenance-categories">
          {Array.from(new Set(catalog.data.map((r) => r.category))).map((c) => (
            <option key={c} value={c} />
          ))}
        </datalist>
      </label>
      <label>
        Priority
        <select name="priority" defaultValue={t?.priority ?? "normal"}>
          {priorities.map((p) => (
            <option key={p} value={p}>
              {p[0].toUpperCase() + p.slice(1)}
            </option>
          ))}
        </select>
      </label>
      <label className="col-span-full">
        Description
        <textarea
          name="description"
          maxLength={5000}
          defaultValue={t?.description ?? ""}
        />
      </label>
      <label>
        Maintenance type
        <select
          name="type"
          value={preventive ? "preventive" : "corrective"}
          onChange={(e) => {
            setPreventive(e.target.value === "preventive");
            setRepeat("");
          }}
        >
          <option value="corrective">Corrective</option>
          <option value="preventive">Preventive</option>
        </select>
      </label>
      {!common ? (
        <label>
          Availability
          <select
            name="blocks_unit"
            value={block ? "1" : "0"}
            onChange={(e) => setBlock(e.target.value === "1")}
          >
            <option value="0">Keep availability unchanged</option>
            <option value="1">Block apartment for these dates</option>
          </select>
        </label>
      ) : (
        <input type="hidden" name="blocks_unit" value="0" />
      )}
      <label>
        Start date
        <input
          name="start_date"
          type="date"
          required={block || !!repeat}
          defaultValue={t?.start_date ?? ""}
        />
      </label>
      <label>
        End date (exclusive)
        <input
          name="end_date"
          type="date"
          required={block || !!repeat}
          defaultValue={t?.end_date ?? ""}
        />
      </label>
      {preventive && !t && (
        <>
          <label>
            Repeat
            <select
              name="recurrence"
              value={repeat}
              onChange={(e) => setRepeat(e.target.value)}
            >
              <option value="">Once</option>
              {["daily", "weekly", "monthly", "quarterly", "yearly"].map(
                (s) => (
                  <option key={s}>{s}</option>
                ),
              )}
            </select>
          </label>
          {repeat && (
            <>
              <label>
                Total occurrences
                <input
                  name="occurrences"
                  type="number"
                  min={2}
                  max={52}
                  required
                />
              </label>
              <p className="col-span-full">
                Each occurrence creates a separate request. Estimates repeat.
                Actual costs apply only to the first request.
              </p>
            </>
          )}
        </>
      )}
      {t?.series && (
        <p className="col-span-full">Changes apply to this occurrence only.</p>
      )}
      <label>
        External contractor
        <input
          name="contractor"
          defaultValue={t?.contractor ?? ""}
          maxLength={150}
        />
      </label>
      <label>
        Contractor contact
        <input name="contact" defaultValue={t?.contact ?? ""} maxLength={180} />
      </label>
      <label className="col-span-full">
        Cost currency
        <select
          name="currency"
          value={code}
          onChange={(e) => setCode(e.target.value)}
        >
          <option>RWF</option>
          <option>USD</option>
        </select>
      </label>
      {(Object.keys(costs) as (keyof typeof costs)[]).map((key) => (
        <label key={key}>
          {costs[key]}
          <input
            name={key}
            type="number"
            min={0}
            max={9999999999}
            step={code === "USD" ? 0.01 : 1}
            defaultValue={t?.[key] != null ? Number(t[key]) : ""}
          />
        </label>
      ))}
      <p className="col-span-full">
        Leave unknown costs blank. Actual cost is the sum of materials, labour
        and other expenses. Assign staff from the status dialog after saving.
      </p>
    </>
  );
}
function StatusForm({
  ticket: t,
  catalog,
}: {
  ticket: Ticket;
  catalog: Catalog;
}) {
  const [next, setNext] = useState<Status | "">("");
  return (
    <>
      <label className="col-span-full">
        Change from {labels[t.status]} to
        <select
          name="status"
          required
          value={next}
          onChange={(e) => setNext(e.target.value as Status)}
        >
          <option value="">Choose action</option>
          {transitions[t.status].map((s) => (
            <option key={s} value={s}>
              {s === "pending"
                ? "Reopen as pending"
                : s === "assigned"
                  ? "Assign or reassign"
                  : labels[s]}
            </option>
          ))}
        </select>
      </label>
      {next === "assigned" && (
        <label className="col-span-full">
          Responsible person
          <select
            name="staff_id"
            required={!t.contractor}
            defaultValue={t.staff_id ?? ""}
          >
            <option value="">
              {t.contractor
                ? "Contractor · " + t.contractor
                : catalog.staff.length
                  ? "Select staff"
                  : "No active staff. Add a contractor in Edit."}
            </option>
            {catalog.staff.map((s) => (
              <option key={s.public_id} value={s.public_id}>
                {s.name}
              </option>
            ))}
          </select>
        </label>
      )}
      <label className="col-span-full">
        {next === "cancelled" || next === "pending"
          ? "Reason (required)"
          : "Notes"}
        <textarea
          name="note"
          maxLength={5000}
          required={next === "cancelled" || next === "pending"}
        />
      </label>
      {next === "completed" && (
        <label className="col-span-full mt-check">
          <input type="checkbox" name="confirmed" value="1" required />I confirm
          that the work is complete.
        </label>
      )}
      {t.blocks_unit &&
        ["pending", "completed", "cancelled"].includes(next) && (
          <p className="col-span-full">
            {next === "pending"
              ? "Reopening will check and block the scheduled dates again."
              : "This releases the linked availability block."}
          </p>
        )}
    </>
  );
}
function Attachment({ path, file }: { path: string; file: Evidence }) {
  const [url, setUrl] = useState("");
  const [error, setError] = useState("");
  const [load, setLoad] = useState(false);
  useEffect(() => {
    if (!load) return;
    const controller = new AbortController();
    let link = "";
    api<Blob>(
      path + "/files/" + file.public_id + "/file",
      "GET",
      undefined,
      controller.signal,
    )
      .then((blob) => {
        if (controller.signal.aborted) return;
        link = URL.createObjectURL(blob);
        setUrl(link);
      })
      .catch((e) => {
        if (!controller.signal.aborted) setError(failure(e));
      });
    return () => {
      controller.abort();
      if (link) URL.revokeObjectURL(link);
    };
  }, [path, file.public_id, load]);
  return (
    <div className="grid gap-2">
      {url ? (
        <>
          {file.mime.startsWith("image/") && (
            <img
              className="max-h-64 rounded-lg"
              src={url}
              alt={file.kind + " · " + file.name}
            />
          )}
          <a href={url} download={file.name} className="underline">
            Download {file.name}
          </a>
        </>
      ) : (
        <button
          className="av-button"
          disabled={load}
          onClick={() => setLoad(true)}
        >
          {error || (load ? "Loading…" : file.kind + " · " + file.name)}
        </button>
      )}
    </div>
  );
}
function Upload() {
  const [kind, setKind] = useState("before");
  const [file, setFile] = useState<File>();
  const [preview, setPreview] = useState("");
  useEffect(() => {
    if (!file?.type.startsWith("image/")) {
      setPreview("");
      return;
    }
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);
  return (
    <>
      <label className="col-span-full">
        Maintenance note
        <textarea name="note" required={!file} maxLength={5000} />
      </label>
      <label className="col-span-full">
        File type
        <select
          name="kind"
          value={kind}
          onChange={(e) => {
            setKind(e.target.value);
            setFile(undefined);
          }}
        >
          <option value="before">Before photo</option>
          <option value="after">After photo</option>
          <option value="attachment">Attachment</option>
        </select>
      </label>
      <label className="col-span-full">
        Optional file · up to 4 MB
        <input
          key={kind}
          type="file"
          name="file"
          accept={
            kind === "attachment"
              ? ".pdf,.txt,.png,.jpg,.jpeg,.webp"
              : ".png,.jpg,.jpeg,.webp"
          }
          onChange={(e) => setFile(e.target.files?.[0])}
        />
      </label>
      {preview && (
        <img
          src={preview}
          alt="Upload preview"
          className="max-h-52 col-span-full rounded-lg"
        />
      )}
    </>
  );
}
function display(v: unknown) {
  if (Array.isArray(v)) return v.map((f) => f.name).join(", ") || "None";
  return typeof v === "boolean" ? (v ? "Yes" : "No") : String(v ?? "—");
}
function History({ entries }: { entries: Entry[] }) {
  return entries.length ? (
    entries.map((entry, i) => (
      <article key={i} className="border-b border-slate-200 pb-3">
        <strong>
          {entry.action.replaceAll("_", " ")} · {entry.actor ?? "Former staff"}
        </strong>
        <p>
          {new Date(entry.created_at).toLocaleString("en-GB", {
            timeZone: "Africa/Kigali",
          })}{" "}
          Kigali
        </p>
        <p className="whitespace-pre-wrap">{entry.note}</p>
        {(Object.keys(entry.after) as (keyof Ticket)[]).map((k) => {
          const old = entry.before?.[k],
            value = entry.after[k];
          if (
            [
              "updated_at",
              "public_id",
              "unit_id",
              "staff_id",
              "overdue",
            ].includes(k) ||
            JSON.stringify(old) === JSON.stringify(value) ||
            (!entry.before && value == null)
          )
            return null;
          return (
            <p key={k}>
              <b>{k.replaceAll("_", " ")}</b>{" "}
              {entry.before && display(old) + " → "}
              {display(value)}
            </p>
          );
        })}
      </article>
    ))
  ) : (
    <p>No history recorded.</p>
  );
}
type Props = {
  catalog: Catalog;
  panel: Panel;
  can: (action: string) => boolean;
  close: () => void;
  saved: (msg: string) => void;
};
export default function TicketDialog({
  catalog,
  panel,
  can,
  close,
  saved,
}: Props) {
  const t = panel.ticket;
  const [mode, setMode] = useState<Mode>(panel.mode);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [entries, setEntries] = useState<Entry[]>();
  const ref = useRef<HTMLDialogElement>(null);
  const path = base + (t ? "/" + t.public_id : "");
  const title = {
    edit: t ? "Edit request" : "New maintenance request",
    details: "Request details",
    entry: "Notes and files",
    history: "Maintenance history",
    status: "Status and assignment",
  }[mode];
  useEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  useEffect(() => {
    ref.current?.scrollTo(0, 0);
    setError("");
    if (mode !== "history") return;
    const controller = new AbortController();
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
    return () => controller.abort();
  }, [mode, path]);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const body = new FormData(event.currentTarget);
    if (t && mode !== "entry") body.set("_method", "PATCH");
    const file = body.get("file");
    if (file instanceof File && !file.name) body.delete("file");
    setBusy(true);
    setError("");
    try {
      const result = await api<{ count?: number; data: Ticket }>(
        path +
          (mode === "entry" ? "/entries" : mode === "status" ? "/status" : ""),
        "POST",
        body,
      );
      saved(
        result.count && result.count > 1
          ? result.count + " requests created."
          : result.data.reference + " saved.",
      );
    } catch (e) {
      setBusy(false);
      setError(failure(e));
    }
  }
  return (
    <dialog
      className="rate-dialog mt-dialog"
      ref={ref}
      aria-labelledby="mt-title"
      onCancel={(e) => {
        e.preventDefault();
        if (!busy) close();
      }}
    >
      <header className="av-toolbar">
        <h2 className="av-period" id="mt-title">
          {title}
        </h2>
        <button className="av-button" disabled={busy} onClick={close}>
          Close
        </button>
      </header>
      <div className="grid gap-4 p-5">
        {t && (
          <div>
            <strong>
              {t.reference} · {t.title}
            </strong>
            <p>
              {place(t)} · {labels[t.status]} · {t.priority}
            </p>
          </div>
        )}
        {mode === "details" && t ? (
          <>
            <div className="av-toolbar-group">
              {!closed(t) && can("update") && (
                <button className="av-button" onClick={() => setMode("edit")}>
                  Edit
                </button>
              )}
              {can("status") && (
                <button
                  className="av-button av-primary"
                  onClick={() => setMode("status")}
                >
                  {closed(t) ? "Reopen" : "Status and assignment"}
                </button>
              )}
              {can("attach") && (
                <button className="av-button" onClick={() => setMode("entry")}>
                  Add note or file
                </button>
              )}
              {can("history") && (
                <button
                  className="av-button"
                  onClick={() => setMode("history")}
                >
                  History
                </button>
              )}
            </div>
            <p>
              {t.category} · {t.type}
            </p>
            <p className="whitespace-pre-wrap">{t.description}</p>
            <div>
              <strong>Schedule</strong>
              <p>
                {t.start_date && t.end_date
                  ? formatDate(t.start_date) +
                    " – " +
                    formatDate(t.end_date) +
                    " (exclusive)"
                  : "Unscheduled"}{" "}
                {t.overdue && "· Overdue"}
              </p>
              {t.recurrence && (
                <p>
                  Repeats {t.recurrence} · Series {t.series}
                </p>
              )}
              <p>
                {t.block_id
                  ? "Linked availability block active"
                  : "No active linked block"}
              </p>
              {t.completed_at && (
                <p>
                  Completed{" "}
                  {new Date(t.completed_at).toLocaleString("en-GB", {
                    timeZone: "Africa/Kigali",
                  })}
                </p>
              )}
            </div>
            <div>
              <strong>Responsible staff</strong>
              <p>{t.staff_name || "Unassigned"}</p>
              {t.contractor && (
                <p>
                  Contractor · {t.contractor} {t.contact}
                </p>
              )}
            </div>
            <div>
              <strong>Costs</strong>
              {(
                [
                  "estimated",
                  "materials",
                  "labour",
                  "other_cost",
                  "actual",
                ] as const
              ).map((k) => (
                <p key={k} className="flex justify-between capitalize">
                  <span>{k.replace("_", " ")}</span>
                  {money(t.currency, t[k])}
                </p>
              ))}
            </div>
            <strong>Photos and attachments ({t.files.length})</strong>
            {t.files.map((file) => (
              <Attachment key={file.public_id} file={file} path={path} />
            ))}
          </>
        ) : mode === "history" ? (
          entries ? (
            <History entries={entries} />
          ) : (
            !error && "Loading history…"
          )
        ) : (
          <form onSubmit={submit}>
            <fieldset
              disabled={busy}
              className="grid min-w-0 gap-4 sm:grid-cols-2"
            >
              {mode === "edit" ? (
                <Editor ticket={t} catalog={catalog} />
              ) : mode === "status" && t ? (
                <StatusForm ticket={t} catalog={catalog} />
              ) : (
                <Upload />
              )}
              <button
                className="av-button av-primary col-span-full"
                disabled={busy}
              >
                {busy
                  ? "Saving…"
                  : mode === "edit" && !t
                    ? "Create request"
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
        {t && mode !== "details" && (
          <button
            className="av-button"
            disabled={busy}
            onClick={() => setMode("details")}
          >
            Back to details
          </button>
        )}
      </div>
    </dialog>
  );
}
