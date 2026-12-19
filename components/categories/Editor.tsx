"use client";
import { useEffect, useState, useRef } from "react";
import Image from "next/image";
import { X, ArrowUp, ArrowDown, ImageIcon } from "lucide-react";
import { api, order, type Category, type Run } from "@/lib/categories";
export function Thumbnail({ path, alt }: { path: string; alt: string }) {
  const [src, set] = useState("");
  useEffect(() => {
    const c = new AbortController();
    let url = "";
    api<Blob>(path, "GET", undefined, c.signal)
      .then((blob) => {
        if (!c.signal.aborted) {
          url = URL.createObjectURL(blob);
          set(url);
        }
      })
      .catch(() => {});
    return () => {
      c.abort();
      if (url) URL.revokeObjectURL(url);
    };
  }, [path]);
  return src ? (
    <Image
      src={src}
      alt={alt}
      width={320}
      height={200}
      unoptimized
      className="size-full object-cover"
    />
  ) : (
    <ImageIcon
      aria-label="Photo unavailable"
      className="m-auto text-slate-400"
    />
  );
}
export function Arrows({
  i,
  length,
  move,
}: {
  i: number;
  length: number;
  move: (to: number) => void;
}) {
  return (
    <div className="flex">
      <button
        type="button"
        className="tool"
        aria-label="Move up"
        disabled={!i}
        onClick={() => move(i - 1)}
      >
        <ArrowUp size={16} />
      </button>
      <button
        type="button"
        className="tool"
        aria-label="Move down"
        disabled={i === length - 1}
        onClick={() => move(i + 1)}
      >
        <ArrowDown size={16} />
      </button>
    </div>
  );
}
const fields = [
  "name",
  "slug",
  "short_description",
  "description",
  "bedrooms",
  "bathrooms",
  "living_rooms",
  "kitchens",
  "balconies",
  "size_sqm",
  "max_guests",
  "max_adults",
  "max_children",
  "floor_description",
  "bed_configuration",
  "seo_title",
  "seo_description",
];
export default function Editor({
  row,
  photos,
  base,
  run,
  close,
  busy,
  error,
  editable,
}: {
  row?: Category;
  photos: boolean;
  base: string;
  run: Run;
  close: () => void;
  busy: boolean;
  error: string;
  editable: boolean;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  const path = "/" + row?.public_id + "/images";
  return (
    <dialog
      className="m-auto w-[min(94vw,760px)] max-h-[90dvh] rounded-2xl text-primary backdrop:bg-primary/55"
      ref={ref}
      onCancel={(e) => {
        e.preventDefault();
        if (!busy) close();
      }}
    >
      <div className="sticky top-0 bg-white p-4 flex gap-2 justify-between items-center border-b border-slate-200 z-10">
        <strong className="text-lg wrap-anywhere">
          {photos ? "Gallery · " + row?.name : row ? row.name : "New category"}
        </strong>
        <button
          className="tool"
          disabled={busy}
          aria-label="Close"
          onClick={close}
        >
          <X size={18} />
        </button>
      </div>
      <fieldset disabled={busy} className="p-5 min-w-0">
        {photos && row ? (
          <div className="space-y-4">
            {editable && (
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  const form = e.currentTarget;
                  if (await run(path, "POST", new FormData(form))) form.reset();
                }}
                className="p-4 rounded-xl bg-cream space-y-3"
              >
                <label className="block">
                  JPEG, PNG or WebP · up to 10 photos, 10 MB each
                  <input
                    className="block w-full mt-2 file:bg-white file:p-2 file:rounded-lg"
                    required
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    multiple
                    name="images[]"
                  />
                </label>
                <button className="action">Upload photos</button>
              </form>
            )}
            {row.gallery.some((p) => p.is_sample) && (
              <p className="text-amber-900">
                Replace all sample photography before publishing.
              </p>
            )}
            {!row.gallery.length && <p>No photos yet.</p>}
            {row.gallery.map((photo, i) => {
              const url = path + "/" + photo.public_id;
              return (
                <article
                  className="grid gap-4 sm:grid-cols-[180px_1fr] border-t border-slate-200 py-4"
                  key={photo.public_id}
                >
                  <div>
                    <div className="h-32 grid bg-slate-100 rounded-xl overflow-hidden">
                      <Thumbnail
                        path={base + url + "/file"}
                        alt={photo.alt_text || row.name}
                      />
                    </div>
                    <p className="mt-2 text-xs">
                      {photo.is_cover && "Cover · "}
                      {photo.is_sample && "Sample · "}
                      {photo.width} × {photo.height}
                    </p>
                  </div>
                  <form
                    className="space-y-2"
                    onSubmit={(e) => {
                      e.preventDefault();
                      void run(url, "PATCH", new FormData(e.currentTarget));
                    }}
                  >
                    <label>
                      Alternative text
                      <input
                        disabled={!editable}
                        name="alt_text"
                        maxLength={255}
                        defaultValue={photo.alt_text || ""}
                      />
                    </label>
                    <label>
                      Caption
                      <input
                        disabled={!editable}
                        name="caption"
                        maxLength={500}
                        defaultValue={photo.caption || ""}
                      />
                    </label>
                    {editable && (
                      <div className="flex flex-wrap gap-3 items-center">
                        <button className="action">Save</button>
                        {!photo.is_cover && (
                          <button
                            type="button"
                            onClick={() => run(url + "/cover")}
                          >
                            Make cover
                          </button>
                        )}
                        <Arrows
                          i={i}
                          length={row.gallery.length}
                          move={(to) =>
                            run(
                              path + "/reorder",
                              "PATCH",
                              order(row.gallery, i, to),
                            )
                          }
                        />
                        <button
                          type="button"
                          className="text-red-800"
                          onClick={() => {
                            if (confirm("Delete this photograph permanently?"))
                              void run(url, "DELETE");
                          }}
                        >
                          Delete
                        </button>
                      </div>
                    )}
                  </form>
                </article>
              );
            })}
          </div>
        ) : (
          <form
            className="grid gap-4 sm:grid-cols-2"
            onSubmit={(e) => {
              e.preventDefault();
              const form = new FormData(e.currentTarget);
              if (!form.get("slug")) form.delete("slug");
              void run(
                row ? "/" + row.public_id : "",
                row ? "PATCH" : "POST",
                form,
              );
            }}
          >
            {fields.map((name, i) => {
              const value = String(row?.[name as keyof Category] ?? "");
              const num = i >= 4 && i <= 12;
              return (
                <label
                  key={name}
                  className={
                    "capitalize " +
                    ([2, 3, 16].includes(i) ? "sm:col-span-2" : "")
                  }
                >
                  {name.replaceAll("_", " ").replace("size sqm", "Size (m²)")}
                  {i === 3 ? (
                    <textarea
                      disabled={!editable}
                      name={name}
                      rows={4}
                      defaultValue={value}
                      maxLength={15000}
                    />
                  ) : (
                    <input
                      disabled={!editable}
                      type={num ? "number" : "text"}
                      name={name}
                      required={!i || (i === 1 && !!row)}
                      placeholder={i === 1 ? "Generated from name" : ""}
                      min={i === 9 ? 0.01 : [4, 10].includes(i) ? 1 : 0}
                      step={i === 9 ? 0.01 : 1}
                      maxLength={
                        i === 1 ? 180 : i === 2 || i === 16 ? 500 : 255
                      }
                      defaultValue={value}
                    />
                  )}
                </label>
              );
            })}
            <div className="sm:col-span-2">
              <p className="text-slate-600 mb-4">
                Publishing requires bedrooms, a description of at least 20
                characters and a cover photo. Changing the slug changes the
                public URL.
              </p>
              {editable && (
                <button className="action">
                  {row ? "Save changes" : "Create draft"}
                </button>
              )}
            </div>
          </form>
        )}
      </fieldset>
      {(error || busy) && (
        <div
          role="status"
          className="sticky bottom-0 p-4 bg-cream text-red-900"
        >
          {busy ? "Saving…" : error}
        </div>
      )}
    </dialog>
  );
}
