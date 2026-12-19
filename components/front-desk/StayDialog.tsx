import { useState, useEffect, useRef, type FormEvent } from "react";
import { createPortal } from "react-dom";
import { api } from "@/lib/units";
import {
  base,
  type Stay,
  type Catalog,
  type Row,
  type Can,
  type EventRow,
} from "@/lib/dashboard/frontDesk";
import { amount, stamp, failure } from "@/lib/dashboard/reservations";
import { addDays, formatDate } from "@/lib/availability";
type Identity = { type: string; number: string; verified_by: string };
const titles = {
  details: "Stay details",
  arrival: "Check-in",
  checkout: "Check-out",
  extend: "Extend stay",
  transfer: "Transfer apartment",
  guests: "Additional guests",
  charges: "Approve charge",
  history: "Stay timeline",
};
type Mode = keyof typeof titles;
function Summary({ r, s }: { r: Row; s: Stay }) {
  return (
    <section className="grid gap-3">
      <header className="flex items-center gap-4 border-b border-[#99886c] pb-4">
        <img src="/images/brand/logo.png" width="58" height="58" alt="" />
        <div>
          <strong>360 View Apartment Kabeza</strong>
          <h2 className="text-xl">
            {s.inspection ? "Checkout confirmation" : "Guest registration"}
          </h2>
        </div>
      </header>
      <p>
        {r.reference} · Apartment {r.unit_number}
      </p>
      <strong>{r.guest_name}</strong>
      <p>{r.companions.join(", ")}</p>
      {!s.inspection && (
        <p>
          {[
            s.guest.telephone,
            s.guest.email,
            s.guest.nationality,
            s.guest.address,
          ]
            .filter(Boolean)
            .join(" · ")}
        </p>
      )}
      <p>
        Arrival · {stamp(r.arrived_at!)}
        <br />
        Expected departure · {stamp(r.expected_at!)}
      </p>
      {r.departed_at && <p>Departure · {stamp(r.departed_at)}</p>}
      {!s.inspection && (
        <p>Identity verified · Keys issued · {s.registration.keys}</p>
      )}
      {[s.special_requests, s.registration.requests]
        .filter(Boolean)
        .map((text, i) => (
          <p key={i}>Request · {text}</p>
        ))}
      {s.inspection && (
        <>
          <p>
            Keys {s.inspection.keys_returned ? "returned" : "outstanding"} ·
            Condition · {s.inspection.condition}
          </p>
          <p>
            {s.inspection.damage && "Damage · " + s.inspection.damage}{" "}
            {s.inspection.missing && "Missing · " + s.inspection.missing}
          </p>
        </>
      )}
      <p>
        Confirmed accommodation · Entire reservation ·{" "}
        {amount(r.currency, s.reservation_minor)}
      </p>
      <p>
        Original apartment rate before booking adjustments ·{" "}
        {amount(r.currency, s.room_minor)}
      </p>
      {s.extensions.map((x, i) => (
        <p key={i}>
          Extension · {x.from} – {x.to} · {amount(r.currency, x.total)}
        </p>
      ))}
      {s.charges.map((x, i) => (
        <p key={i}>
          {x.type.replaceAll("_", " ")} · {x.reason} ·{" "}
          {amount(r.currency, x.amount)}
        </p>
      ))}
      <strong>
        Extras and extensions for this stay ·{" "}
        {amount(r.currency, s.extension_minor + s.additional_minor)}
      </strong>
      <p className="mt-8">Guest signature _________________________</p>
    </section>
  );
}
type Props = {
  row: Row;
  catalog: Catalog;
  can: Can;
  close: () => void;
  saved: (message: string) => void;
};
export default function StayDialog({
  row: r,
  catalog: c,
  can,
  close,
  saved,
}: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const [mode, change] = useState<Mode>("details");
  const [step, next] = useState(0);
  const [stay, set] = useState<Stay>();
  const [history, timeline] = useState<EventRow[]>();
  const [identity, reveal] = useState<Identity>();
  const [busy, lock] = useState(false);
  const [error, fail] = useState("");
  const [returned, keys] = useState(true);
  const [price, charge] = useState("");
  const path = base + "/stays/" + r.id;
  const active = r.status === "occupied";
  const early =
    c.today < r.start_date || (c.today === r.start_date && c.time < c.arrival);
  const ahead = c.today < r.end_date;
  const arrival = mode === "arrival",
    checkout = mode === "checkout",
    guided = arrival || checkout;
  const reason = arrival
    ? early
    : checkout
      ? ahead || r.overdue || !returned
      : ["extend", "transfer", "guests"].includes(mode);
  function go(m: Mode) {
    change(m);
    next(0);
    fail("");
    keys(true);
    charge("");
    reveal(undefined);
  }
  useEffect(() => {
    const d = ref.current!;
    d.showModal();
    return () => d.close();
  }, []);
  useEffect(() => {
    ref.current?.scrollTo(0, 0);
  }, [step, mode]);
  useEffect(() => {
    if (!r.id) return;
    const controller = new AbortController();
    api<{ data: Stay }>(path, "GET", undefined, controller.signal)
      .then((res) => set(res.data))
      .catch((e) => {
        if (!controller.signal.aborted) fail(failure(e));
      });
    return () => controller.abort();
  }, [path, r.id]);
  async function read(action: "identity" | "file" | "history") {
    lock(true);
    fail("");
    try {
      if (action === "history") {
        go("history");
        timeline((await api<{ data: EventRow[] }>(path + "/history")).data);
      }
      if (action === "identity")
        reveal((await api<{ data: Identity }>(path + "/identity")).data);
      if (action === "file") {
        const blob = await api<Blob>(path + "/identity/file");
        const a = document.createElement("a");
        a.href = URL.createObjectURL(blob);
        a.download = "identity." + blob.type.split("/")[1];
        a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 1000);
      }
    } catch (e) {
      fail(failure(e));
    } finally {
      lock(false);
    }
  }
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    if (guided && !step) {
      next(1);
      return;
    }
    const body = new FormData(event.currentTarget);
    if (arrival) body.set("unit_id", r.unit_id);
    const doc = body.get("document");
    if (doc instanceof File && !doc.name) body.delete("document");
    if (price)
      body.set(
        "charge_minor",
        String(Math.round(Number(price) * (r.currency === "USD" ? 100 : 1))),
      );
    const names = String(body.get("names") ?? "")
      .split("\n")
      .map((v) => v.trim())
      .filter(Boolean);
    names.forEach((n) => body.append("companions[]", n));
    body.delete("names");
    lock(true);
    fail("");
    try {
      await api(
        arrival ? base + "/arrivals/" + r.booking_id : path + "/" + mode,
        "POST",
        body,
      );
      saved(titles[mode] + " saved for apartment " + r.unit_number + ".");
    } catch (e) {
      fail(failure(e));
      lock(false);
    }
  }
  return (
    <dialog
      className="rate-dialog fd-dialog"
      ref={ref}
      aria-labelledby="fd-title"
      onCancel={(e) => {
        e.preventDefault();
        if (!busy) close();
      }}
    >
      <header className="av-toolbar">
        <h2 id="fd-title" className="av-period">
          {titles[mode]}
        </h2>
        <button disabled={busy} className="av-button" onClick={close}>
          Close
        </button>
      </header>
      <div className="grid gap-4 p-5">
        <div>
          <strong>
            {r.guest_name} · Apartment {r.unit_number}
          </strong>
          <p>{r.reference}</p>
          <p>
            {formatDate(r.start_date)} – {formatDate(r.end_date)} ·{" "}
            {amount(r.currency, r.total)} per reservation
          </p>
        </div>
        {mode === "details" ? (
          r.id ? (
            stay ? (
              <>
                <div className="av-toolbar-group">
                  {active && can("check_out") && (
                    <button
                      className="av-button av-primary"
                      onClick={() => go("checkout")}
                    >
                      Check out
                    </button>
                  )}
                  {active &&
                    (["extend", "transfer", "guests", "charges"] as const).map(
                      (m) =>
                        can(m === "charges" ? "charge" : m) && (
                          <button
                            className="av-button"
                            key={m}
                            onClick={() => go(m)}
                          >
                            {titles[m]}
                          </button>
                        ),
                    )}
                  {can("history") && (
                    <button
                      className="av-button"
                      onClick={() => read("history")}
                    >
                      Timeline
                    </button>
                  )}
                  <button className="av-button" onClick={() => window.print()}>
                    Print
                  </button>
                </div>
                <Summary r={r} s={stay} />
                {createPortal(
                  <div className="fd-print">
                    <Summary r={r} s={stay} />
                  </div>,
                  document.body,
                )}
                {[stay.internal_notes, stay.registration.notes]
                  .filter(Boolean)
                  .map((v, i) => (
                    <p key={i}>Internal · {v}</p>
                  ))}
                {can("identity") && (
                  <div className="av-toolbar-group">
                    <button
                      className="av-button"
                      disabled={busy}
                      onClick={() =>
                        identity ? reveal(undefined) : read("identity")
                      }
                    >
                      {identity ? "Hide identity" : "View identity"}
                    </button>
                    {identity && (
                      <p>
                        {identity.type} · {identity.number} · Verified by{" "}
                        {identity.verified_by}
                      </p>
                    )}
                    {stay.has_document && (
                      <button
                        className="av-button"
                        disabled={busy}
                        onClick={() => read("file")}
                      >
                        Download private document
                      </button>
                    )}
                  </div>
                )}
              </>
            ) : (
              !error && "Loading stay…"
            )
          ) : (
            <>
              <p>{r.telephone}</p>
              <p>{r.requests}</p>
              <p>{r.notes}</p>
              {c.today >= r.end_date ? (
                <p>Reservation dates have expired.</p>
              ) : (
                can("check_in") && (
                  <button
                    className="av-button av-primary"
                    onClick={() => go("arrival")}
                  >
                    Check in
                  </button>
                )
              )}
            </>
          )
        ) : mode === "history" ? (
          history?.map((h, i) => (
            <article key={i} className="border-t border-slate-200 py-3">
              <strong>
                {h.action.replaceAll("_", " ")} · {h.actor}
              </strong>
              <p>{stamp(h.created_at)}</p>
              {Object.entries(h.details).map(
                ([k, v]) =>
                  v != null && (
                    <p key={k}>
                      {k.replaceAll("_", " ")} ·{" "}
                      {k === "amount"
                        ? amount(r.currency, Number(v))
                        : String(v)}
                    </p>
                  ),
              )}
            </article>
          ))
        ) : (
          <form key={mode} onSubmit={submit}>
            <fieldset disabled={busy} className="grid gap-4 min-w-0">
              {guided && (
                <strong>
                  Step {step + 1} of 2 ·{" "}
                  {step
                    ? "Review and confirm"
                    : arrival
                      ? "Identity and guests"
                      : "Apartment inspection"}
                </strong>
              )}
              {arrival && (
                <div hidden={!!step}>
                  <div className="grid gap-3">
                    <label>
                      Identity type
                      <select name="identity_type">
                        <option value="national_id">National ID</option>
                        <option value="passport">Passport</option>
                      </select>
                    </label>
                    <label>
                      Document number
                      <input
                        required
                        maxLength={100}
                        name="identity_number"
                        autoComplete="off"
                      />
                    </label>
                    <label>
                      Optional private document · PDF, JPEG, PNG or WebP up to 4
                      MB
                      <input
                        type="file"
                        name="document"
                        accept=".pdf,.jpg,.jpeg,.png,.webp"
                      />
                    </label>
                    <label className="fd-check">
                      <input type="checkbox" required name="verified" />I
                      verified the guest’s identity
                    </label>
                    <label>
                      Additional guests, one per line
                      <textarea name="names" />
                    </label>
                  </div>
                </div>
              )}
              {checkout && (
                <div hidden={!!step}>
                  <div className="grid gap-3">
                    <label>
                      Keys
                      <select
                        name="keys_returned"
                        value={returned ? "1" : "0"}
                        onChange={(e) => keys(e.target.value === "1")}
                      >
                        <option value="1">Returned</option>
                        <option value="0">Missing or outstanding</option>
                      </select>
                    </label>
                    <label>
                      Apartment condition
                      <textarea required name="condition" />
                    </label>
                    <label>
                      Damage
                      <textarea name="damage" />
                    </label>
                    <label>
                      Missing items
                      <textarea name="missing" />
                    </label>
                  </div>
                </div>
              )}
              {(!guided || !!step) && (
                <>
                  {arrival && (
                    <>
                      <p>
                        Expected departure · {r.end_date} at {c.departure}{" "}
                        Kigali
                      </p>
                      <label>
                        Special requests
                        <textarea name="requests" />
                      </label>
                      <label>
                        Internal notes
                        <textarea name="notes" />
                      </label>
                      <label className="fd-check">
                        <input
                          required
                          name="assignment_confirmed"
                          type="checkbox"
                        />
                        Confirm apartment {r.unit_number}
                      </label>
                    </>
                  )}
                  {mode === "guests" && (
                    <label>
                      Additional guests, one per line. Clear to remove all.
                      <textarea
                        name="names"
                        defaultValue={r.companions.join("\n")}
                      />
                    </label>
                  )}
                  {mode === "transfer" && (
                    <label>
                      Destination apartment
                      <select name="unit_id" required defaultValue="">
                        <option value="">Choose apartment</option>
                        {c.units
                          .filter(
                            (u) => u.status === "active" && u.id !== r.unit_id,
                          )
                          .map((u) => (
                            <option key={u.id} value={u.id}>
                              {u.number}
                            </option>
                          ))}
                      </select>
                    </label>
                  )}
                  {(arrival || mode === "transfer") && (
                    <label>
                      Keys issued
                      <input name="keys" required maxLength={250} />
                    </label>
                  )}
                  {mode === "extend" && (
                    <>
                      <label>
                        New departure date
                        <input
                          type="date"
                          min={addDays(r.end_date, 1)}
                          name="end_date"
                          required
                        />
                      </label>
                      <p>
                        Additional nights are charged using the configured{" "}
                        {r.currency} rates for the original rental period.
                      </p>
                    </>
                  )}
                  {reason && (
                    <label>
                      {arrival
                        ? "Early check-in approval"
                        : checkout
                          ? r.overdue
                            ? "Late checkout approval"
                            : !returned
                              ? "Key exception approval"
                              : "Early departure approval"
                          : "Reason"}
                      <textarea name="reason" required />
                    </label>
                  )}
                  {(guided || mode === "charges") && can("charge") && (
                    <>
                      <label>
                        Approved additional charge ({r.currency})
                        <input
                          type="number"
                          required={mode === "charges"}
                          min={r.currency === "USD" ? 0.01 : 1}
                          step={r.currency === "USD" ? 0.01 : 1}
                          value={price}
                          onChange={(e) => charge(e.target.value)}
                        />
                      </label>
                      {price && (
                        <label>
                          Charge reason
                          <textarea name="charge_reason" required />
                        </label>
                      )}
                    </>
                  )}
                  {checkout && (
                    <label className="fd-check">
                      <input type="checkbox" required name="confirmed" />
                      Confirm departure and mark this apartment awaiting
                      cleaning
                    </label>
                  )}
                </>
              )}
              {guided && !!step && (
                <button
                  type="button"
                  className="av-button"
                  onClick={() => next(0)}
                >
                  Previous step
                </button>
              )}
              <button className="av-button av-primary">
                {busy
                  ? "Saving…"
                  : guided && !step
                    ? "Continue"
                    : "Confirm " + titles[mode].toLowerCase()}
              </button>
            </fieldset>
          </form>
        )}
        {error && (
          <p role="alert" className="av-alert av-error">
            {error}
          </p>
        )}
        {mode !== "details" && (
          <button
            className="av-button"
            disabled={busy}
            onClick={() => go("details")}
          >
            Back to details
          </button>
        )}
      </div>
    </dialog>
  );
}
