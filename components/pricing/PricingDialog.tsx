import { useEffect, useRef, useState, type FormEvent } from "react";
import { api } from "@/lib/units";
import { formatDate, kigaliToday, addDays } from "@/lib/availability";
import {
  type Rate,
  type Change,
  type Catalog,
  type Kind,
  type Quote,
  periods,
  kinds,
  discount,
  pricingPath,
  errorMessage,
} from "@/lib/pricing";
export type Panel = {
  mode: "edit" | "calculate" | "toggle" | "history";
  rate?: Rate;
};
type Props = {
  panel: Panel;
  catalog: Catalog;
  unit: string;
  category: string;
  currency: string;
  kind: Kind;
  close: () => void;
  saved: (message: string) => void;
};
function Breakdown({ quote: q }: { quote: Quote }) {
  const money = (amount: number) =>
    q.currency +
    " " +
    (amount / 10 ** q.minor_units).toLocaleString("en-US", {
      minimumFractionDigits: q.minor_units,
      maximumFractionDigits: q.minor_units,
    });
  return (
    <section className="grid gap-3" aria-live="polite">
      <h3 className="av-period">
        {q.nights} nights · {money(q.total)}
      </h3>
      <p>
        Subtotal {money(q.subtotal)} · Discounts {money(q.discount)}
      </p>
      {q.lines.map((line) => (
        <article className="border-t border-slate-200 pt-3" key={line.from}>
          <strong>
            {formatDate(line.from)} – {formatDate(line.to)} ·{" "}
            {money(line.total)}
          </strong>
          <p>
            {line.rate} · {line.scope} · {kinds[line.kind]} ·{" "}
            {money(line.amount)}
          </p>
          {line.offer && (
            <p className="text-green-800">
              {line.offer} ({(line.basis_points ?? 0) / 100}%) −
              {money(line.discount)}
            </p>
          )}
        </article>
      ))}
    </section>
  );
}
function History({ changes }: { changes: Change[] }) {
  return changes.length ? (
    changes.map((item, i) => (
      <article className="border-b border-slate-200 pb-4" key={i}>
        <strong className="capitalize">
          {item.action} · {item.actor || "Administrator"}
        </strong>
        <p>
          {new Date(item.created_at).toLocaleString("en-GB", {
            timeZone: "Africa/Kigali",
          })}{" "}
          Kigali
        </p>
        {Object.entries(item.after).map(([k, v]) => {
          const old = item.before?.[k as keyof Rate];
          if (k === "public_id" || k === "target" || old === v) return null;
          return (
            <p key={k}>
              <b className="capitalize">{k.replaceAll("_", " ")}</b>{" "}
              {item.before && String(old ?? "—") + " → "}
              {String(v ?? "—")}
            </p>
          );
        })}
      </article>
    ))
  ) : (
    <p>No changes recorded.</p>
  );
}
export default function PricingDialog({
  panel: { mode, rate },
  catalog,
  unit,
  category,
  currency,
  kind,
  close,
  saved,
}: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const [scope, setScope] = useState(
    rate?.scope ?? (unit ? "unit" : "category"),
  );
  const [rule, setRule] = useState(rate?.kind ?? kind);
  const [code, setCode] = useState(rate?.currency ?? currency);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [changes, setChanges] = useState<Change[]>();
  const [quote, setQuote] = useState<Quote>();
  const calculating = mode === "calculate";
  const action = rate?.active ? "Deactivate" : "Activate";
  const title = calculating
    ? "Price calculator"
    : mode === "history"
      ? "Pricing history"
      : mode === "toggle"
        ? action + " rule"
        : rate
          ? "Edit pricing rule"
          : "New pricing rule";
  const path = pricingPath + (rate ? "/" + rate.public_id : "");
  const weekend = !calculating && rule === "weekend";
  const dated = calculating || rule === "seasonal";
  const percentage = discount(rule);
  const today = kigaliToday();
  useEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    const controller = new AbortController();
    if (mode === "history")
      api<{ data: Change[] }>(
        path + "/history",
        "GET",
        undefined,
        controller.signal,
      )
        .then((r) => setChanges(r.data))
        .catch((e) => {
          if (!controller.signal.aborted) setError(errorMessage(e));
        });
    return () => {
      controller.abort();
      dialog.close();
    };
  }, [mode, path]);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const body = new FormData(event.currentTarget);
    setBusy(true);
    setError("");
    setQuote(undefined);
    try {
      if (calculating) {
        const params = new URLSearchParams(
          Object.fromEntries(body) as Record<string, string>,
        );
        const result = await api<{ data: Quote }>(
          pricingPath + "/calculate?" + params,
        );
        setQuote(result.data);
      } else {
        if (rate) body.set("_method", "PATCH");
        await api(
          path + (mode === "toggle" ? "/" + action.toLowerCase() : ""),
          "POST",
          body,
        );
        saved(
          mode === "toggle"
            ? action + "d successfully."
            : "Pricing rule saved.",
        );
      }
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  }
  return (
    <dialog
      className="rate-dialog"
      ref={ref}
      aria-labelledby="rate-title"
      onCancel={(e) => {
        e.preventDefault();
        if (!busy) close();
      }}
    >
      <header className="av-toolbar">
        <h2 id="rate-title" className="av-period">
          {title}
        </h2>
        <button disabled={busy} className="av-button" onClick={close}>
          Close
        </button>
      </header>
      <div className="grid gap-4 p-5">
        {mode === "history" ? (
          <>
            <h3>{rate?.name}</h3>
            {changes ? (
              <History changes={changes} />
            ) : (
              !error && "Loading history…"
            )}
          </>
        ) : (
          <form
            onSubmit={submit}
            onChange={() => {
              setQuote(undefined);
              setError("");
            }}
          >
            <fieldset
              disabled={busy}
              className="grid min-w-0 gap-4 sm:grid-cols-2"
            >
              {mode === "toggle" ? (
                <p className="col-span-full">
                  {action} “{rate?.name}” for {rate?.label}?
                </p>
              ) : (
                <>
                  {calculating ? (
                    <label className="col-span-full">
                      Apartment
                      <select
                        name="unit_public_id"
                        required
                        defaultValue={unit}
                      >
                        <option value="">
                          {catalog.units.length
                            ? "Select an apartment"
                            : "No apartments registered"}
                        </option>
                        {catalog.units.map((u) => (
                          <option key={u.public_id} value={u.public_id}>
                            {u.name}
                          </option>
                        ))}
                      </select>
                    </label>
                  ) : (
                    <>
                      <label className="col-span-full">
                        Rule name
                        <input
                          name="name"
                          required
                          maxLength={120}
                          defaultValue={rate?.name}
                        />
                      </label>
                      <label>
                        Applies to
                        <select
                          name="scope"
                          value={scope}
                          onChange={(e) =>
                            setScope(e.target.value as Rate["scope"])
                          }
                        >
                          <option value="category">Category</option>
                          <option value="unit">Apartment</option>
                        </select>
                      </label>
                      <label>
                        {scope === "unit" ? "Apartment" : "Category"}
                        <select
                          name="target"
                          required
                          key={scope}
                          defaultValue={
                            rate?.scope === scope
                              ? rate.target
                              : scope === "unit"
                                ? unit
                                : category
                          }
                        >
                          <option value="">Select target</option>
                          {(scope === "unit"
                            ? catalog.units
                            : catalog.categories
                          ).map((u) => (
                            <option key={u.public_id} value={u.public_id}>
                              {u.name}
                            </option>
                          ))}
                        </select>
                      </label>
                      <label>
                        Rule type
                        <select
                          name="kind"
                          value={rule}
                          onChange={(e) => setRule(e.target.value as Kind)}
                        >
                          {Object.entries(kinds).map(([k, v]) => (
                            <option key={k} value={k}>
                              {v}
                            </option>
                          ))}
                        </select>
                      </label>
                    </>
                  )}
                  <label>
                    Rental period
                    <select
                      name="period"
                      key={String(weekend)}
                      defaultValue={weekend ? "nightly" : rate?.period}
                    >
                      {(weekend ? ["nightly"] : periods).map((p) => (
                        <option key={p} value={p}>
                          {p[0].toUpperCase() + p.slice(1)}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label>
                    Currency
                    <select
                      name="currency"
                      value={code}
                      onChange={(e) => setCode(e.target.value)}
                    >
                      <option>RWF</option>
                      <option>USD</option>
                    </select>
                  </label>
                  {!calculating && (
                    <>
                      <label>
                        {percentage ? "Discount (%)" : "Price (" + code + ")"}
                        <input
                          name="amount"
                          type="number"
                          required
                          min={percentage || code === "USD" ? 0.01 : 1}
                          step={percentage || code === "USD" ? 0.01 : 1}
                          max={percentage ? 100 : 9999999999}
                          defaultValue={rate?.amount}
                        />
                      </label>
                      <label>
                        Minimum nights
                        <input
                          name="minimum_nights"
                          type="number"
                          required
                          min={rule === "extended" ? 2 : 1}
                          max={366}
                          key={String(rule === "extended")}
                          defaultValue={
                            rate?.minimum_nights ??
                            (rule === "extended" ? 2 : 1)
                          }
                        />
                      </label>
                    </>
                  )}
                  <label>
                    {calculating ? "Check-in" : "Effective from"}
                    <input
                      type="date"
                      name="start_date"
                      required={dated}
                      defaultValue={
                        calculating ? today : (rate?.start_date ?? "")
                      }
                    />
                  </label>
                  <label>
                    {calculating ? "Checkout" : "End date (exclusive)"}
                    <input
                      type="date"
                      name="end_date"
                      required={dated}
                      defaultValue={
                        calculating ? addDays(today, 1) : (rate?.end_date ?? "")
                      }
                    />
                  </label>
                  <p className="col-span-full text-slate-600">
                    {calculating
                      ? "Choose whole rental periods up to 366 nights. Each rate must cover the entire billed period."
                      : "New rules are active immediately within their effective dates. Leave optional dates blank for open-ended pricing."}{" "}
                    No currency conversion.
                  </p>
                  <details className="col-span-full">
                    <summary className="cursor-pointer font-semibold">
                      How pricing works
                    </summary>
                    <p>
                      Apartment rules take priority over category rules. Within
                      each scope, seasonal rates come first, then Saturday and
                      Sunday nightly rates, then standard rates. The minimum
                      stay applies to the full visit.
                    </p>
                    <p>
                      One discount applies per period. Apartment offers take
                      priority, then promotions before the longest qualifying
                      extended stay. Discounts round to the nearest franc or
                      cent per period.
                    </p>
                  </details>
                </>
              )}
              <button
                className="av-button av-primary col-span-full"
                disabled={busy}
              >
                {busy
                  ? "Working…"
                  : calculating
                    ? "Calculate price"
                    : mode === "toggle"
                      ? action
                      : "Save rule"}
              </button>
            </fieldset>
          </form>
        )}
        {error && (
          <p role="alert" className="av-alert av-error">
            {error}
          </p>
        )}
        {quote && <Breakdown quote={quote} />}
      </div>
    </dialog>
  );
}
