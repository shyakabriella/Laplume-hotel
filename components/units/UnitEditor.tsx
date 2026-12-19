"use client";

import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
} from "react";

import {
  Building2,
  X,
  Save,
  LoaderCircle,
} from "lucide-react";

import {
  api,
  UNIT_API,
  type ApartmentUnit,
  type UnitCategory,
} from "@/lib/units";

type Props = {
  unit?: ApartmentUnit;
  categories: UnitCategory[];
  close: () => void;
  saved: (message: string) => void;
};

export default function UnitEditor({
  unit,
  categories,
  close,
  saved,
}: Props) {
  const dialog = useRef<HTMLDialogElement>(null);

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const modal = dialog.current;
    const previous = document.body.style.overflow;

    modal?.showModal();
    document.body.style.overflow = "hidden";

    return () => {
      modal?.close();
      document.body.style.overflow = previous;
    };
  }, []);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (busy) return;

    setBusy(true);
    setError("");

    const form = new FormData(event.currentTarget);

    try {
      await api(
        unit
          ? `${UNIT_API}/${unit.public_id}`
          : UNIT_API,
        unit ? "PATCH" : "POST",
        form,
      );

      saved(
        unit
          ? "Apartment unit updated successfully."
          : "Apartment unit registered successfully."
      );
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <dialog
      ref={dialog}
      aria-labelledby="unit-editor-title"
      onCancel={(event) => {
        event.preventDefault();
        if (!busy) close();
      }}
    >
      <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-200 bg-white px-6 py-5">

        <div className="flex items-center gap-4">
          <div className="rounded-xl bg-[#0B3553]/10 p-3">
            <Building2 size={25} />
          </div>

          <div>
            <h2
              id="unit-editor-title"
              className="text-xl font-semibold"
            >
              {unit
                ? "Edit Apartment Unit"
                : "Register Apartment Unit"}
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              360 View Apartment Kabeza
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={close}
          disabled={busy}
          aria-label="Close"
          className="rounded-lg p-2 hover:bg-slate-100"
        >
          <X size={23} />
        </button>
      </div>

      <form onSubmit={submit}>
        <fieldset disabled={busy} className="p-6">

          {error && (
            <div
              role="alert"
              className="mb-5 rounded-lg bg-red-50 p-4 text-sm text-red-800"
            >
              {error}
            </div>
          )}

          <h3 className="mb-5 border-b border-slate-100 pb-3 text-base font-semibold">
            Basic Information
          </h3>

          <div className="grid gap-5 md:grid-cols-2">

            <label>
              Unit Code
              <input
                value={unit?.unit_code || "Automatically generated"}
                readOnly
                disabled
              />
            </label>

            <label>
              Unit Number *
              <input
                name="unit_number"
                required
                maxLength={50}
                defaultValue={unit?.unit_number || ""}
                placeholder="Example: A101"
              />
            </label>

            <label>
              Apartment Category *
              <select
                name="category_public_id"
                required
                defaultValue={unit?.category?.public_id || ""}
              >
                <option value="">Select category</option>

                {categories.map((category) => (
                  <option
                    key={category.public_id}
                    value={category.public_id}
                  >
                    {category.name}
                  </option>
                ))}
              </select>
            </label>

            <label>
              Unit Name
              <input
                name="name"
                maxLength={255}
                defaultValue={unit?.name || ""}
                placeholder="Example: Apartment A101"
              />
            </label>

          </div>

          <h3 className="mb-5 mt-8 border-b border-slate-100 pb-3 text-base font-semibold">
            Apartment Details
          </h3>

          <div className="grid gap-5 md:grid-cols-2">

            <label>
              Building / Block
              <input
                name="building"
                maxLength={100}
                defaultValue={unit?.building || ""}
                placeholder="Example: Block A"
              />
            </label>

            <label>
              Floor
              <input
                name="floor"
                maxLength={100}
                defaultValue={unit?.floor || ""}
                placeholder="Example: Ground Floor"
              />
            </label>

            <label>
              Maximum Guests
              <input
                name="max_guests"
                type="number"
                min={1}
                max={65535}
                defaultValue={unit?.max_guests ?? ""}
                placeholder="Example: 4"
              />
            </label>

            <label>
              Apartment Size (m²)
              <input
                name="size_sqm"
                type="number"
                min="0.01"
                step="0.01"
                defaultValue={unit?.size_sqm || ""}
                placeholder="Example: 85"
              />
            </label>

            <label className="md:col-span-2">
              Furnishing
              <select
                name="furnishing"
                defaultValue={unit?.furnishing || ""}
              >
                <option value="">Select furnishing</option>
                <option value="furnished">Fully Furnished</option>
                <option value="semi_furnished">Semi Furnished</option>
                <option value="unfurnished">Unfurnished</option>
              </select>
            </label>

            <label className="md:col-span-2">
              Description
              <textarea
                name="description"
                rows={3}
                maxLength={5000}
                defaultValue={unit?.description || ""}
                placeholder="Enter apartment description"
              />
            </label>

            {!unit && (
              <label className="md:col-span-2">
                Internal Notes
                <textarea
                  name="internal_notes"
                  rows={3}
                  maxLength={5000}
                  placeholder="Optional internal management notes"
                />
              </label>
            )}

          </div>
        </fieldset>

        <div className="sticky bottom-0 flex justify-end gap-3 border-t border-slate-200 bg-white px-6 py-5">
          <button
            type="button"
            onClick={close}
            disabled={busy}
            className="unit-secondary"
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={busy}
            className="unit-primary"
          >
            {busy ? (
              <LoaderCircle size={18} className="animate-spin" />
            ) : (
              <Save size={18} />
            )}

            {busy
              ? "Saving..."
              : unit
              ? "Save Changes"
              : "Register Unit"}
          </button>
        </div>
      </form>
    </dialog>
  );
}
