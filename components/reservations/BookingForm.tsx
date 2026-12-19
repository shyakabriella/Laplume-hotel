import { useEffect, useState, type FormEvent } from "react";
import { api } from "@/lib/units";
import { kigaliToday, addDays, formatDate } from "@/lib/availability";
import { periods } from "@/lib/pricing";
import {
  base,
  amount,
  sources,
  failure,
  type StayQuote,
  type Details,
  type Guest,
  type Access,
} from "@/lib/dashboard/reservations";

type Customer = { public_id: string; name: string; suffix: string };
type Options = { data: StayQuote[]; unpriced: number; hold_minutes: number };
export function Breakdown({ quotes }: { quotes: StayQuote[] }) {
  return (
    <>
      {quotes.map((q) => (
        <details className="rs-quote" key={q.unit.public_id}>
          <summary>
            Apartment {q.unit.unit_number} · {q.nights}{" "}
            {q.nights === 1 ? "night" : "nights"} ·{" "}
            {amount(q.currency, q.total)}
          </summary>
          {q.lines.map((line) => (
            <div key={line.from} className="border-t border-slate-200 py-2">
              <b>
                {formatDate(line.from)} – {formatDate(line.to)}
              </b>
              <p>
                {line.rate} · {line.kind} · {amount(q.currency, line.amount)}
              </p>
              {line.offer && (
                <p>
                  {line.offer} · −{amount(q.currency, line.discount)}
                </p>
              )}
              <strong>{amount(q.currency, line.total)}</strong>
            </div>
          ))}
          <p>
            Subtotal {amount(q.currency, q.subtotal)} · Discounts{" "}
            {amount(q.currency, q.discount)}
          </p>
        </details>
      ))}
    </>
  );
}
const guestFields = {
  guest_name: "Full name",
  telephone: "Telephone",
  email: "Email",
  nationality: "Nationality",
  address: "Address",
};
type Props = {
  booking?: Details;
  can: Access;
  busy: boolean;
  setBusy: (value: boolean) => void;
  saved: (b: Details) => void;
};
export default function BookingForm({
  booking: b,
  can,
  busy,
  setBusy,
  saved,
}: Props) {
  const [step, setStep] = useState(0);
  const [submission] = useState(() => crypto.randomUUID());
  const [start, setStart] = useState(b?.start_date ?? kigaliToday());
  const [end, setEnd] = useState(b?.end_date ?? addDays(start, 1));
  const [currency, setCurrency] = useState(b?.currency ?? "RWF");
  const [period, setPeriod] = useState(b?.period ?? "nightly");
  const [category, setCategory] = useState("");
  const [inventory, setInventory] = useState<Options>();
  const [selected, select] = useState(b?.units.map((u) => u.public_id) ?? []);
  const [guestId, setGuest] = useState(b?.guest_id ?? "");
  const [guests, setGuests] = useState<Customer[]>([]);
  const [name, setName] = useState(b?.guest_name ?? "");
  const [adults, setAdults] = useState(String(b?.adults ?? 1));
  const [children, setChildren] = useState(String(b?.children ?? 0));
  const [error, setError] = useState("");
  const [directoryError, setDirectoryError] = useState("");
  const [retry, refresh] = useState(0);
  const [manual, setManual] = useState(false);
  const [price, setPrice] = useState("");
  useEffect(() => {
    const controller = new AbortController();
    api<{ data: Customer[] }>(
      base + "/guests",
      "GET",
      undefined,
      controller.signal,
    )
      .then((r) => setGuests(r.data))
      .catch((e) => {
        if (!controller.signal.aborted) setDirectoryError(failure(e));
      });
    return () => controller.abort();
  }, []);
  useEffect(() => {
    const controller = new AbortController();
    setInventory(undefined);
    setCategory("");
    setError("");
    if (!start || !end || end <= start) {
      setError("Choose a checkout date after arrival.");
      return;
    }
    const params = new URLSearchParams({
      start_date: start,
      end_date: end,
      currency,
      period,
    });
    if (b) params.set("editing", b.public_id);
    const timer = setTimeout(async () => {
      try {
        const result = await api<Options>(
          base + "/inventory?" + params,
          "GET",
          undefined,
          controller.signal,
        );
        if (controller.signal.aborted) return;
        setInventory(result);
        select((ids) =>
          ids.filter((id) => result.data.some((q) => q.unit.public_id === id)),
        );
      } catch (e) {
        if (!controller.signal.aborted) setError(failure(e));
      }
    }, 250);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [start, end, currency, period, b, retry]);
  const options = inventory?.data ?? [];
  const selectedQuotes = options.filter((q) =>
    selected.includes(q.unit.public_id),
  );
  const calculated = selectedQuotes.reduce((sum, q) => sum + q.total, 0);
  const same =
    b &&
    b.start_date === start &&
    b.end_date === end &&
    b.currency === currency &&
    b.period === period &&
    b.units.length === selected.length &&
    b.units.every((u) => selected.includes(u.public_id));
  const overrideMinor = Math.round(
    Number(price) * (currency === "USD" ? 100 : 1),
  );
  const charge = manual ? overrideMinor : same ? b.total_minor : calculated;
  const profile = guestId === b?.guest_id ? b.guest : undefined;
  const otherGuest = guestId && !profile;
  const categories = new Map(
    options.map((q) => [q.unit.category_id, q.unit.category]),
  );
  function move(n: number) {
    setError("");
    setStep(n);
    document.querySelector(".rs-dialog")?.scrollTo(0, 0);
  }
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy || !inventory || !selectedQuotes.length) return;
    if (step < 2) {
      move(step + 1);
      return;
    }
    const form = new FormData(event.currentTarget);
    if (b) form.set("_method", "PATCH");
    else form.set("submission_id", submission);
    selected.forEach((id) => form.append("unit_ids[]", id));
    form.set("expected_minor", String(calculated));
    if (manual) form.set("override_minor", String(overrideMinor));
    setBusy(true);
    setError("");
    try {
      const result = await api<{ data: Details }>(
        base + (b ? "/" + b.public_id : ""),
        "POST",
        form,
      );
      saved(result.data);
    } catch (e) {
      setError(failure(e));
    } finally {
      setBusy(false);
    }
  }
  return (
    <form onSubmit={submit}>
      <ol className="rs-steps">
        {["Stay and apartments", "Guest details", "Review charges"].map(
          (v, i) => (
            <li key={v} aria-current={step === i ? "step" : undefined}>
              {i + 1}. {v}
            </li>
          ),
        )}
      </ol>
      <fieldset disabled={busy}>
        <div hidden={step !== 0}>
          <div className="rs-fields">
            <label>
              Check-in
              <input
                required
                type="date"
                name="start_date"
                value={start}
                onChange={(e) => setStart(e.target.value)}
              />
            </label>
            <label>
              Check-out
              <input
                required
                type="date"
                name="end_date"
                value={end}
                onChange={(e) => setEnd(e.target.value)}
              />
            </label>
            <label>
              Rental period
              <select
                name="period"
                value={period}
                onChange={(e) => setPeriod(e.target.value)}
              >
                {periods.map((p) => (
                  <option key={p}>{p}</option>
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
              Adults
              <input
                name="adults"
                type="number"
                required
                min={1}
                max={500}
                value={adults}
                onChange={(e) => setAdults(e.target.value)}
              />
            </label>
            <label>
              Children
              <input
                name="children"
                type="number"
                required
                min={0}
                max={500}
                value={children}
                onChange={(e) => setChildren(e.target.value)}
              />
            </label>
            <label className="col-span-full">
              Apartment category
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                <option value="">All categories</option>
                {Array.from(categories, ([id, name]) => (
                  <option key={id} value={id}>
                    {name}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <div className="my-3 flex items-center justify-between gap-2">
            <strong>Select one or more apartments</strong>
            <button
              className="av-button"
              type="button"
              onClick={() => refresh((n) => n + 1)}
            >
              Refresh
            </button>
          </div>
          {!inventory ? (
            !error && <p role="status">Checking availability and rates…</p>
          ) : (
            <>
              {!options.length && (
                <p>
                  No eligible apartments for this stay. Try different dates or a
                  configured rental period and currency.
                </p>
              )}
              {!!inventory.unpriced && (
                <p>
                  {inventory.unpriced} excluded by rate or minimum stay rules.
                  Choose whole rental periods.
                </p>
              )}
              <div className="max-h-60 overflow-auto">
                {options
                  .filter((q) => !category || q.unit.category_id === category)
                  .map((q) => {
                    const u = q.unit;
                    return (
                      <label className="rs-check" key={u.public_id}>
                        <input
                          type="checkbox"
                          checked={selected.includes(u.public_id)}
                          onChange={(e) =>
                            select(
                              e.target.checked
                                ? [...selected, u.public_id]
                                : selected.filter((id) => id !== u.public_id),
                            )
                          }
                        />
                        <span>
                          {u.unit_number} · {u.category}
                          {u.capacity
                            ? " · Up to " + u.capacity + " guests"
                            : ""}
                        </span>
                        <strong>{amount(currency, q.total)}</strong>
                      </label>
                    );
                  })}
              </div>
              <p className="my-3">
                {selectedQuotes.length} selected ·{" "}
                {amount(currency, calculated)}
              </p>
            </>
          )}
        </div>
        <div hidden={step !== 1}>
          <div className="rs-fields">
            <label className="col-span-full">
              Guest
              <select
                name="guest_id"
                value={guestId}
                onChange={(e) => {
                  setGuest(e.target.value);
                  setName(e.target.value === b?.guest_id ? b.guest_name : "");
                }}
              >
                <option value="">Register new guest</option>
                {guests.map((g) => (
                  <option value={g.public_id} key={g.public_id}>
                    {g.name} {g.suffix && "· …" + g.suffix}
                  </option>
                ))}
              </select>
            </label>
            {directoryError && <p role="alert">{directoryError}</p>}
            {!otherGuest &&
              (Object.keys(guestFields) as (keyof Guest)[]).map((k) => (
                <label key={guestId + k}>
                  {guestFields[k]}
                  <input
                    name={k}
                    required={k === "guest_name" && step === 1}
                    maxLength={
                      k === "telephone"
                        ? 50
                        : k === "address"
                          ? 500
                          : k === "nationality"
                            ? 100
                            : 160
                    }
                    type={
                      k === "email"
                        ? "email"
                        : k === "telephone"
                          ? "tel"
                          : "text"
                    }
                    defaultValue={profile?.[k] ?? ""}
                    onChange={(e) => {
                      if (k === "guest_name") setName(e.target.value);
                    }}
                  />
                </label>
              ))}
            <label>
              Source
              <select
                name="source"
                defaultValue={
                  b?.source ??
                  (new URLSearchParams(window.location.search).has("walk-in")
                    ? "walk_in"
                    : "direct")
                }
              >
                {Object.entries(sources).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v}
                  </option>
                ))}
              </select>
            </label>
            <label className="col-span-full">
              Special requests
              <textarea
                name="special_requests"
                maxLength={4000}
                defaultValue={b?.special_requests ?? ""}
              />
            </label>
            <label className="col-span-full">
              Internal notes
              <textarea
                name="internal_notes"
                maxLength={5000}
                defaultValue={b?.internal_notes ?? ""}
              />
            </label>
          </div>
        </div>
        {step === 2 && (
          <div className="grid gap-3">
            <strong>
              {otherGuest
                ? guests.find((g) => g.public_id === guestId)?.name
                : name}{" "}
              · {adults} {Number(adults) === 1 ? "adult" : "adults"} ·{" "}
              {children} {Number(children) === 1 ? "child" : "children"}
            </strong>
            <p>
              {formatDate(start)} – {formatDate(end)} · {period}
            </p>
            <Breakdown quotes={selectedQuotes} />
            {b?.override_reason && (
              <p>
                {same
                  ? "The existing approved price applies."
                  : "Changing the stay replaces the previous override with the new quote."}
              </p>
            )}
            {can("override") && (
              <>
                <label className="rs-check">
                  <input
                    type="checkbox"
                    checked={manual}
                    onChange={(e) => setManual(e.target.checked)}
                  />
                  Approve a manual total
                </label>
                {manual && (
                  <>
                    <label>
                      Approved total ({currency})
                      <input
                        type="number"
                        required
                        min={currency === "USD" ? 0.01 : 1}
                        step={currency === "USD" ? 0.01 : 1}
                        value={price}
                        onChange={(e) => setPrice(e.target.value)}
                      />
                    </label>
                    <label>
                      Approval reason
                      <textarea
                        name="override_reason"
                        required
                        maxLength={1000}
                      />
                    </label>
                  </>
                )}
              </>
            )}
            <strong className="av-period">
              Total {amount(currency, charge)}
            </strong>
            {!b && (
              <p>
                Saving creates a pending hold for {inventory?.hold_minutes}{" "}
                minutes. Confirm from the reservation details to secure the
                stay.
              </p>
            )}
          </div>
        )}
        {error && (
          <p role="alert" className="av-alert av-error">
            {error}
          </p>
        )}
        <div className="av-toolbar-group mt-5">
          {step > 0 && (
            <button
              type="button"
              className="av-button"
              onClick={() => move(step - 1)}
            >
              Back
            </button>
          )}
          <button
            className="av-button av-primary"
            disabled={
              busy ||
              !inventory ||
              !selectedQuotes.length ||
              selected.length > 20 ||
              !!(guestId && directoryError)
            }
          >
            {busy
              ? "Saving…"
              : step < 2
                ? "Continue"
                : b
                  ? "Save changes"
                  : "Create pending reservation"}
          </button>
        </div>
      </fieldset>
    </form>
  );
}
