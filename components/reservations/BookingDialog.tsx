import { createPortal } from "react-dom";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { api } from "@/lib/units";
import { formatDate, kigaliToday } from "@/lib/availability";
import {
  base,
  amount,
  stamp,
  rooms,
  statuses,
  sources,
  failure,
  type Details,
  type Revision,
  type Access,
} from "@/lib/dashboard/reservations";
import BookingForm, { Breakdown } from "./BookingForm";
type Props = {
  id: string;
  can: Access;
  close: () => void;
  saved: (b: Details) => void;
};
const actions = {
  confirm: "Confirm reservation",
  cancel: "Cancel reservation",
  no_show: "Mark no-show",
};
function Summary({ booking: b }: { booking: Details }) {
  return (
    <div className="grid gap-3">
      <div className="rs-brand">
        <img src="/images/brand/logo.png" alt="" width="62" height="62" />
        <div>
          <strong>360 View Apartment Kabeza</strong>
          <p>Kabeza, Kigali · 360-KABEZA</p>
        </div>
      </div>
      <h3 className="av-period">
        {b.status === "confirmed"
          ? "Reservation confirmation"
          : statuses[b.status]}
      </h3>
      <p>{b.reference}</p>
      <strong>
        {b.guest_name} · {b.adults} {b.adults === 1 ? "adult" : "adults"} ·{" "}
        {b.children} {b.children === 1 ? "child" : "children"}
      </strong>
      <p>
        Check-in {formatDate(b.start_date)} · Check-out {formatDate(b.end_date)}
      </p>
      {b.units.map((u) => (
        <p key={u.public_id}>
          Apartment {u.unit_number} · {u.category}
        </p>
      ))}
      <p>
        {b.period} · {sources[b.source]}
      </p>
      <Breakdown quotes={b.quotes} />
      {b.override_reason && (
        <p>
          Configured charges {amount(b.currency, b.calculated_minor)} · Adjusted
          total approved
        </p>
      )}
      <strong className="av-period">
        Total charges {amount(b.currency, b.total_minor)}
      </strong>
      {b.confirmed_at && <p>Confirmed {stamp(b.confirmed_at)}</p>}
      {b.special_requests && <p>Special requests · {b.special_requests}</p>}
      <div className="rs-private grid gap-2">
        {b.hold_until && b.status === "pending" && (
          <strong>Hold expires {stamp(b.hold_until)}</strong>
        )}
        <p>
          {[
            b.guest.telephone,
            b.guest.email,
            b.guest.nationality,
            b.guest.address,
          ]
            .filter(Boolean)
            .join(" · ")}
        </p>
        {b.internal_notes && <p>Internal notes · {b.internal_notes}</p>}
        {b.override_reason && <p>Approval reason · {b.override_reason}</p>}
      </div>
    </div>
  );
}
export default function BookingDialog({ id, can, close, saved }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const [mode, setMode] = useState<
    "details" | "edit" | "history" | keyof typeof actions
  >(id === "new" ? "edit" : "details");
  const [b, setBooking] = useState<Details>();
  const [history, setHistory] = useState<Revision[]>();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const path = base + "/" + id;
  useEffect(() => {
    const d = ref.current!;
    d.showModal();
    return () => d.close();
  }, []);
  useEffect(() => {
    const controller = new AbortController();
    if (id !== "new")
      api<{ data: Details }>(path, "GET", undefined, controller.signal)
        .then((r) => setBooking(r.data))
        .catch((e) => {
          if (!controller.signal.aborted) setError(failure(e));
        });
    return () => controller.abort();
  }, [path, id]);
  useEffect(() => {
    ref.current?.scrollTo(0, 0);
    setError("");
    if (mode !== "history") return;
    const controller = new AbortController();
    api<{ data: Revision[] }>(
      path + "/history",
      "GET",
      undefined,
      controller.signal,
    )
      .then((r) => setHistory(r.data))
      .catch((e) => {
        if (!controller.signal.aborted) setError(failure(e));
      });
    return () => controller.abort();
  }, [mode, path]);
  function done(result: Details) {
    setBooking(result);
    setMode("details");
    setHistory(undefined);
    setBusy(false);
    saved(result);
  }
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy) return;
    const body = new FormData(e.currentTarget);
    body.set("_method", "PATCH");
    setBusy(true);
    setError("");
    try {
      done(
        (
          await api<{ data: Details }>(
            path + "/" + mode.replace("_", "-"),
            "POST",
            body,
          )
        ).data,
      );
    } catch (e) {
      setError(failure(e));
      setBusy(false);
    }
  }
  const title =
    mode === "details"
      ? "Reservation details"
      : mode === "edit"
        ? b
          ? "Edit reservation"
          : "New reservation"
        : mode === "history"
          ? "Booking history"
          : actions[mode];
  return (
    <>
      {mode === "details" &&
        b?.status === "confirmed" &&
        createPortal(
          <section className="rs-print">
            <Summary booking={b} />
          </section>,
          document.body,
        )}
      <dialog
        className="rate-dialog rs-dialog"
        ref={ref}
        aria-labelledby="rs-title"
        onCancel={(e) => {
          e.preventDefault();
          if (!busy) close();
        }}
      >
        <header className="av-toolbar rs-private">
          <h2 className="av-period" id="rs-title">
            {title}
          </h2>
          <button className="av-button" disabled={busy} onClick={close}>
            Close
          </button>
        </header>
        <div className="grid gap-4 p-5">
          {mode === "edit" ? (
            <BookingForm
              booking={b}
              can={can}
              busy={busy}
              setBusy={setBusy}
              saved={done}
            />
          ) : !b ? (
            !error && "Loading booking…"
          ) : mode === "details" ? (
            <>
              <div className="av-toolbar-group rs-private">
                {["pending", "confirmed"].includes(b.status) && (
                  <>
                    {b.status === "pending" && can("confirm") && (
                      <button
                        className="av-button av-primary"
                        onClick={() => setMode("confirm")}
                      >
                        Confirm
                      </button>
                    )}
                    {can("update") && (
                      <button
                        className="av-button"
                        onClick={() => setMode("edit")}
                      >
                        Edit or extend
                      </button>
                    )}
                    {can("cancel") && (
                      <button
                        className="av-button"
                        onClick={() => setMode("cancel")}
                      >
                        Cancel reservation
                      </button>
                    )}
                    {b.status === "confirmed" &&
                      b.start_date <= kigaliToday() &&
                      can("no_show") && (
                        <button
                          className="av-button"
                          onClick={() => setMode("no_show")}
                        >
                          No-show
                        </button>
                      )}
                  </>
                )}
                {can("history") && (
                  <button
                    className="av-button"
                    onClick={() => setMode("history")}
                  >
                    History
                  </button>
                )}
                {b.status === "confirmed" && (
                  <button
                    className="av-button av-primary"
                    onClick={() => window.print()}
                  >
                    Print confirmation
                  </button>
                )}
              </div>
              <Summary booking={b} />
            </>
          ) : mode === "history" ? (
            history ? (
              history.map((h, i) => (
                <article key={i} className="border-b border-slate-200 pb-3">
                  <strong>
                    {h.action.replace("_", " ")} · {h.actor ?? "System"}
                  </strong>
                  <p>{stamp(h.created_at)}</p>
                  <p>{h.reason}</p>
                  <details>
                    <summary>View saved details</summary>
                    <Summary booking={h.snapshot} />
                  </details>
                </article>
              ))
            ) : (
              !error && "Loading history…"
            )
          ) : (
            <form onSubmit={submit} className="grid gap-4">
              <strong>
                {b.guest_name} · {rooms(b)} ·{" "}
                {amount(b.currency, b.total_minor)}
              </strong>
              <p>
                {formatDate(b.start_date)} – {formatDate(b.end_date)}
              </p>
              {mode !== "confirm" && (
                <label>
                  Reason for releasing inventory
                  <textarea required name="reason" maxLength={1000} />
                </label>
              )}
              <button
                className={
                  "av-button " +
                  (mode === "confirm" ? "av-primary" : "av-danger")
                }
                disabled={busy}
              >
                {busy ? "Saving…" : actions[mode]}
              </button>
            </form>
          )}
          {error && (
            <p role="alert" className="av-alert av-error">
              {error}
            </p>
          )}
          {b && mode !== "details" && (
            <button
              className="av-button rs-private"
              disabled={busy}
              onClick={() => setMode("details")}
            >
              Back to details
            </button>
          )}
        </div>
      </dialog>
    </>
  );
}
