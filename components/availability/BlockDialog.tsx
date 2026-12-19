"use client";
import { useEffect, useRef, useState, type FormEvent } from "react";
import {
  all,
  api,
  AVAILABILITY_API,
  addDays,
  blockLabels,
  blockOptions,
  cancelBlock,
  formatDate,
  saveBlock,
  type CalendarUnit,
  type AvailabilityBlock,
  type AvailabilityHistory,
} from "@/lib/availability";

type Props = {
  id?: string;
  unit?: string;
  day: string;
  units: CalendarUnit[];
  can: (action: string) => boolean;
  close: () => void;
  saved: (message: string) => void;
};
function timestamp(value: string) {
  return new Date(value).toLocaleString("en-GB", { timeZone: "Africa/Kigali" });
}

export default function BlockDialog({
  id,
  unit,
  day,
  units,
  can,
  close,
  saved,
}: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const [mode, setMode] = useState<"details" | "edit" | "cancel" | "history">(
    id ? "details" : "edit",
  );
  const [block, setBlock] = useState<AvailabilityBlock>();
  const [history, setHistory] = useState<AvailabilityHistory[]>();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const path = AVAILABILITY_API + "/blocks/" + id;
  useEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    const controller = new AbortController();
    if (id)
      api<{ data: AvailabilityBlock }>(
        path,
        "GET",
        undefined,
        controller.signal,
      )
        .then((r) => setBlock(r.data))
        .catch((e) => {
          if (!controller.signal.aborted) setError(e.message);
        });
    return () => {
      controller.abort();
      dialog.close();
    };
  }, [id, path]);

  useEffect(() => {
    if (mode !== "history" || history) return;
    const controller = new AbortController();
    all<AvailabilityHistory>(path + "/history?per_page=100", controller.signal)
      .then((r) => setHistory(r.items))
      .catch((e) => {
        if (!controller.signal.aborted) setError(e.message);
      });
    return () => controller.abort();
  }, [mode, path, history]);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy) return;
    const values = Object.fromEntries(new FormData(e.currentTarget)) as Record<
      string,
      string
    >;
    setError("");
    if (mode === "edit" && values.end_date <= values.start_date) {
      setError("End date must be after the start date.");
      return;
    }
    setBusy(true);
    try {
      const result =
        mode === "cancel" && id
          ? await cancelBlock(id, values.reason)
          : await saveBlock(values, id);
      saved(result.message);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unable to save changes.");
      setBusy(false);
    }
  }
  const active = block?.status === "active" && !block.maintenance_reference;
  return (
    <dialog
      ref={ref}
      aria-labelledby="block-heading"
      onCancel={(e) => {
        e.preventDefault();
        if (!busy) close();
      }}
      className="m-auto w-[min(94vw,36rem)] rounded-2xl bg-white text-primary backdrop:bg-black/40"
    >
      <div className="av-toolbar">
        <h2 id="block-heading" className="av-period">
          {!id
            ? "New block"
            : mode === "edit"
              ? "Edit block"
              : mode === "cancel"
                ? "Cancel block"
                : mode === "history"
                  ? "Block history"
                  : "Block details"}
        </h2>
        <button className="av-button" disabled={busy} onClick={close}>
          Close
        </button>
      </div>
      <div className="grid gap-4 p-6 break-words">
        {block && (
          <div className="min-w-0">
            <strong>
              Apartment {block.unit.unit_number} · {block.title}
              {block.maintenance_reference && (
                <a className="block underline" href="/dashboard/maintenance/">
                  Manage {block.maintenance_reference} in Maintenance
                </a>
              )}
            </strong>
            <p>
              {blockLabels[block.block_type]} · {block.status}
            </p>
            <p>
              {formatDate(block.start_date)} – {formatDate(block.end_date)}{" "}
              (exclusive) · {block.duration_days} days
            </p>
          </div>
        )}
        {mode === "details" &&
          (block ? (
            <>
              <p className="whitespace-pre-wrap">
                <strong>Reason</strong>
                <br />
                {block.reason}
              </p>
              {block.internal_notes && (
                <p className="whitespace-pre-wrap">
                  <strong>Internal notes</strong>
                  <br />
                  {block.internal_notes}
                </p>
              )}
              <p>
                Created {timestamp(block.created_at)}{" "}
                {block.created_by && "by " + block.created_by}
                <br />
                Updated {timestamp(block.updated_at)}{" "}
                {block.updated_by && "by " + block.updated_by}
              </p>
              {block.cancelled_at && (
                <p>
                  Cancelled {timestamp(block.cancelled_at)}{" "}
                  {block.cancelled_by && "by " + block.cancelled_by}
                  <br />
                  {block.cancellation_reason}
                </p>
              )}
              <div className="av-toolbar-group">
                {active && can("update") && (
                  <button
                    className="av-button av-primary"
                    onClick={() => setMode("edit")}
                  >
                    Edit block
                  </button>
                )}
                {can("history") && (
                  <button
                    className="av-button"
                    onClick={() => setMode("history")}
                  >
                    View history
                  </button>
                )}
                {active && can("cancel") && (
                  <button
                    className="av-button av-danger"
                    onClick={() => setMode("cancel")}
                  >
                    Cancel block
                  </button>
                )}
              </div>
            </>
          ) : (
            !error && "Loading block…"
          ))}
        {mode === "history" &&
          (history
            ? history.length
              ? history.map((item) => (
                  <article
                    className="min-w-0 border-t border-slate-200 pt-3"
                    key={item.public_id}
                  >
                    <strong className="capitalize">
                      {item.action.replaceAll("_", " ")}
                    </strong>
                    <p>
                      {timestamp(item.created_at)} ·{" "}
                      {item.performed_by || "System"}
                    </p>
                    <p>{item.reason}</p>
                    {Array.from(
                      new Set([
                        ...Object.keys(item.previous_values ?? {}),
                        ...Object.keys(item.new_values ?? {}),
                      ]),
                    ).map((key) => {
                      const before = item.previous_values?.[key],
                        after = item.new_values?.[key];
                      return (
                        before !== after && (
                          <p key={key} className="text-sm">
                            <b className="capitalize">
                              {key.replaceAll("_", " ")}
                            </b>{" "}
                            {String(before ?? "—")} → {String(after ?? "—")}
                          </p>
                        )
                      );
                    })}
                  </article>
                ))
              : "No history recorded."
            : !error && "Loading history…")}
        {(mode === "edit" || mode === "cancel") && (
          <form
            onSubmit={submit}
            className="grid gap-3 min-w-0 [&_label]:grid [&_label]:gap-1"
          >
            {mode === "edit" && (
              <>
                {!id && (
                  <label>
                    Apartment
                    <select
                      className="av-input"
                      name="unit_public_id"
                      required
                      defaultValue={unit || ""}
                    >
                      <option value="">Select apartment</option>
                      {units.map((u) => (
                        <option key={u.public_id} value={u.public_id}>
                          {u.unit_number} · {u.category.name || u.unit_code}
                        </option>
                      ))}
                    </select>
                  </label>
                )}
                <label>
                  Title
                  <input
                    className="av-input"
                    required
                    name="title"
                    maxLength={200}
                    defaultValue={block?.title}
                  />
                </label>
                <label>
                  Block type
                  <select
                    className="av-input"
                    name="block_type"
                    defaultValue={block?.block_type}
                  >
                    {blockOptions.map(([v, l]) => (
                      <option key={v} value={v}>
                        {l}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  Start date
                  <input
                    className="av-input"
                    type="date"
                    required
                    name="start_date"
                    defaultValue={block?.start_date || day}
                  />
                </label>
                <label>
                  End date (excluded)
                  <input
                    className="av-input"
                    type="date"
                    required
                    name="end_date"
                    defaultValue={block?.end_date || addDays(day, 1)}
                  />
                </label>
              </>
            )}
            <label>
              {mode === "cancel" ? "Cancellation reason" : "Reason"}
              <textarea
                className="av-input"
                name="reason"
                required
                maxLength={5000}
                defaultValue={mode === "edit" ? block?.reason : ""}
              />
            </label>
            {mode === "edit" && (
              <label>
                Internal notes
                <textarea
                  className="av-input"
                  name="internal_notes"
                  maxLength={10000}
                  defaultValue={block?.internal_notes ?? ""}
                />
              </label>
            )}
            <button
              disabled={busy}
              className={
                "av-button " + (mode === "cancel" ? "av-danger" : "av-primary")
              }
            >
              {busy
                ? "Saving…"
                : mode === "cancel"
                  ? "Confirm cancellation"
                  : id
                    ? "Save changes"
                    : "Create block"}
            </button>
          </form>
        )}
        {error && (
          <p role="alert" className="av-alert av-error">
            {error}
          </p>
        )}
        {id && mode !== "details" && (
          <button
            disabled={busy}
            className="av-button"
            onClick={() => {
              setError("");
              setMode("details");
            }}
          >
            Back to details
          </button>
        )}
      </div>
    </dialog>
  );
}
