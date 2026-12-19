"use client";
import { useEffect, useState } from "react";
import { Building2, Camera, Plus, Star, Search } from "lucide-react";
import Editor, { Arrows, Thumbnail } from "@/components/categories/Editor";
import { useDashboard } from "@/lib/dashboard/api";
import { Skeleton, Empty } from "@/components/dashboard/Shared";
import {
  api,
  all,
  order,
  type Page,
  type Property,
  type Category,
  type Stats,
} from "@/lib/categories";
import "./categories.css";

function Failure({ text, retry }: { text: string; retry: () => void }) {
  return (
    <div role="alert" className="p-4 bg-red-50 rounded-xl text-red-900">
      {text}{" "}
      <button className="underline" onClick={retry}>
        Retry
      </button>
    </div>
  );
}
export default function Categories() {
  const [properties, setProperties] = useState<Property[]>();
  const [hotel, choose] = useState("");
  const [retry, refresh] = useState(0);
  const [error, fail] = useState("");
  const { updated } = useDashboard();
  useEffect(() => {
    const c = new AbortController();
    const id = setTimeout(async () => {
      fail("");
      try {
        const { items } = await all<Property>(
          "auth/hotels",
          c.signal,
        );

        if (c.signal.aborted) return;

        const matches = items.filter(
          (h) =>
            h.code === "360-KABEZA" &&
            String(h.id).toLowerCase() ===
              "01ma2ew079v5ehzkvw7dn97pz2"
        );

        setProperties(matches);

        choose(
          matches.length === 1
            ? matches[0].id
            : ""
        );
      } catch (e) {
        if (!c.signal.aborted) fail((e as Error).message);
      }
    }, 0);
    return () => {
      clearTimeout(id);
      c.abort();
    };
  }, [retry, updated]);
  return (
    <div className="category space-y-5">
      <div className="flex gap-3 flex-wrap items-center justify-between">
        <div>
          <h1 className="text-2xl">Apartment Categories</h1>
          <p className="text-slate-600">
            Manage apartment categories, photographs and publication for 360 View Apartment Kabeza.
          </p>
        </div>
      </div>
      {error ? (
        <Failure text={error} retry={() => refresh((n) => n + 1)} />
      ) : !properties ? (
        <Skeleton />
      ) : !hotel ? (
        <Empty>360 View Apartment Kabeza is unavailable for this account.</Empty>
      ) : (
        <Workspace key={hotel} hotel={hotel} updated={updated} />
      )}
    </div>
  );
}
function Workspace({ hotel, updated }: { hotel: string; updated?: number }) {
  const base = "hotels/" + hotel + "/apartment-categories";
  const [permissions, setPermissions] = useState<string[]>();
  const can = (action: string) =>
    permissions?.includes("apartment-categories." + action) ?? false;
  const [rows, setRows] = useState<Page<Category>>();
  const [stats, setStats] = useState<Stats>();
  const [page, setPage] = useState(1);
  const [filters, setFilters] = useState("");
  const [archived, archive] = useState(false);
  const [revision, reload] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, fail] = useState("");
  const [actionError, reject] = useState("");
  const [message, notify] = useState("");
  const [editor, edit] = useState<{ row?: Category; photos: boolean }>();
  const [accessRetry, selectAgain] = useState(0);
  useEffect(() => {
    const c = new AbortController();
    const timer = setTimeout(async () => {
      try {
        fail("");
        const result = await api<{ data: { permissions: string[] } }>(
          "auth/hotels/" + hotel + "/select",
          "POST",
          undefined,
          c.signal,
        );
        if (!c.signal.aborted) setPermissions(result.data.permissions);
      } catch (e) {
        if (!c.signal.aborted) fail((e as Error).message);
      }
    }, 0);
    return () => {
      clearTimeout(timer);
      c.abort();
    };
  }, [hotel, accessRetry]);
  const allowed = can("view");
  const query =
    base +
    "?per_page=10&page=" +
    page +
    "&deleted=" +
    Number(archived) +
    "&" +
    filters;
  const [loaded, setLoaded] = useState("");
  const key = query + "|" + updated + "|" + revision;
  useEffect(() => {
    if (!allowed) return;
    const c = new AbortController();
    const timer = setTimeout(async () => {
      fail("");
      try {
        const [list, summary] = await Promise.all([
          api<Page<Category>>(query, "GET", undefined, c.signal),
          api<{ data: Stats }>(
            base + "/statistics",
            "GET",
            undefined,
            c.signal,
          ),
        ]);
        if (c.signal.aborted) return;
        if (page > list.meta.last_page) {
          setPage(list.meta.last_page);
          return;
        }
        setRows(list);
        setStats(summary.data);
        setLoaded(key);
      } catch (e) {
        if (!c.signal.aborted) fail((e as Error).message);
      }
    }, 0);
    return () => {
      clearTimeout(timer);
      c.abort();
    };
  }, [query, base, allowed, key, page]);
  function close() {
    edit(undefined);
    reject("");
  }
  async function run(path: string, method = "PATCH", body?: FormData) {
    if (busy) return false;
    setBusy(true);
    reject("");
    notify("");
    try {
      await api(base + path, method, body);
      if (editor?.photos && editor.row) {
        const result = await api<{ data: Category }>(
          base + "/" + editor.row.public_id,
        );
        edit({ photos: true, row: result.data });
      } else {
        close();
        notify(
          method === "DELETE"
            ? "Category archived."
            : method === "POST"
              ? "Draft created. Open Photos to add a cover."
              : "Changes saved.",
        );
      }
      reload((n) => n + 1);
      return true;
    } catch (e) {
      reject((e as Error).message);
      return false;
    } finally {
      setBusy(false);
    }
  }
  async function move(i: number, to: number) {
    setBusy(true);
    try {
      const { items } = await all<Category>(base + "?per_page=100");
      const index = items.findIndex(
        (c) => c.public_id === rows?.data[i].public_id,
      );
      if (index !== i + (page - 1) * 10)
        throw Error("Order changed. Refresh and retry.");
      await run("/reorder", "PATCH", order(items, index, index + to - i));
    } catch (e) {
      reject((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  if (!permissions)
    return error ? (
      <Failure text={error} retry={() => selectAgain((n) => n + 1)} />
    ) : (
      <Skeleton />
    );
  if (!allowed)
    return (
      <div className="panel">
        Apartment category access is unavailable for this property. Check the
        Module 07 migration and role permissions.
      </div>
    );
  return (
    <>
      {stats && (
        <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
          {[
            ["Categories", "total", "active", "active"],
            ["Published", "published", "draft", "drafts"],
            ["Featured", "featured", "inactive", "inactive"],
            [
              "Photos",
              "total_photographs",
              "without_photographs",
              "categories without photos",
            ],
          ].map(([label, value, extra, caption]) => (
            <div className="panel" key={value}>
              <div className="text-slate-600">{label}</div>
              <strong className="block text-3xl py-1">{stats[value]}</strong>
              <small className="text-slate-600">
                {stats[extra]} {caption}
              </small>
            </div>
          ))}
        </div>
      )}
      <section className="panel">
        <div className="flex flex-wrap gap-3 justify-between mb-5">
          <div className="flex rounded-xl bg-slate-100 p-1">
            {["Current", "Archived"].map((t, i) => (
              <button
                key={t}
                className={
                  "px-3 rounded-lg py-2 " +
                  (archived === !!i ? "bg-white shadow-sm font-medium" : "")
                }
                onClick={() => {
                  archive(!!i);
                  setPage(1);
                  notify("");
                  reject("");
                }}
              >
                {t}
              </button>
            ))}
          </div>
          {can("create") && !archived && (
            <button
              className="action"
              onClick={() => {
                reject("");
                edit({ photos: false });
              }}
            >
              <Plus size={17} />
              New category
            </button>
          )}
        </div>
        <form
          className="flex flex-wrap gap-2 mb-4 items-end"
          onSubmit={(e) => {
            e.preventDefault();
            const params = new URLSearchParams();
            new FormData(e.currentTarget).forEach((v, k) => {
              if (v) params.set(k, String(v));
            });
            setFilters(params.toString());
            setPage(1);
          }}
          onReset={() => {
            setFilters("");
            setPage(1);
          }}
        >
          <input
            aria-label="Search categories"
            className="flex-1 min-w-36"
            name="search"
            placeholder="Name or code"
          />
          <input
            aria-label="Bedrooms"
            name="bedrooms"
            type="number"
            min={1}
            className="w-28"
            placeholder="Bedrooms"
          />
          {[
            ["is_active", "All states", "Active", "Inactive"],
            ["is_published", "Publication", "Published", "Draft"],
            ["is_featured", "Featuring", "Featured", "Standard"],
          ].map(([name, label, yes, no]) => (
            <select key={name} name={name} aria-label={label}>
              <option value="">{label}</option>
              <option value="1">{yes}</option>
              <option value="0">{no}</option>
            </select>
          ))}
          <select aria-label="Sort" name="sort">
            <option value="">Display order</option>
            <option value="name">Name</option>
            <option value="created_at">Created date</option>
          </select>
          <button className="action">
            <Search size={16} />
            Apply
          </button>
          <button className="tool px-2" type="reset">
            Clear
          </button>
        </form>
        {message && (
          <p className="p-3 bg-teal-50 text-teal-900" role="status">
            {message}
          </p>
        )}
        {!editor && actionError && (
          <p role="alert" className="p-3 text-red-800">
            {actionError}
          </p>
        )}
        {error ? (
          <Failure text={error} retry={() => reload((n) => n + 1)} />
        ) : !rows || loaded !== key ? (
          <Skeleton />
        ) : !rows.data.length ? (
          <Empty>
            {filters
              ? "No categories match these filters."
              : archived
                ? "No archived categories."
                : "No apartment categories yet."}
          </Empty>
        ) : (
          <fieldset
            disabled={busy}
            className="divide-y divide-slate-100 min-w-0"
          >
            {rows.data.map((row, i) => {
              const id = "/" + row.public_id;
              const cover = row.gallery.find((photo) => photo.is_cover);
              return (
                <article
                  key={id}
                  className="flex flex-wrap items-center gap-4 py-5"
                >
                  <div className="grid place-items-center bg-cream w-24 h-20 rounded-xl overflow-hidden">
                    {cover ? (
                      <Thumbnail
                        key={cover.public_id}
                        path={
                          base + id + "/images/" + cover.public_id + "/file"
                        }
                        alt={cover.alt_text || row.name}
                      />
                    ) : (
                      <Building2 className="text-gold" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0 basis-44 wrap-anywhere">
                    <strong className="text-base">{row.name}</strong>
                    <p className="text-slate-600 mb-2">
                      {row.category_code} · {row.bedrooms ?? "—"} bedrooms
                    </p>
                    <div className="flex flex-wrap gap-2 text-xs">
                      <span
                        className={
                          "rounded-full px-2 py-1 " +
                          (row.is_published
                            ? "bg-teal-50 text-teal-900"
                            : "bg-amber-50 text-amber-900")
                        }
                      >
                        {row.is_published ? "Published" : "Draft"}
                      </span>
                      <span className="rounded-full px-2 py-1 bg-slate-100">
                        {row.is_active ? "Active" : "Inactive"}
                      </span>
                      {row.is_featured && (
                        <Star size={17} className="text-gold fill-gold" />
                      )}
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    {archived ? (
                      can("restore") && (
                        <button
                          className="action"
                          onClick={() => run(id + "/restore")}
                        >
                          Restore
                        </button>
                      )
                    ) : (
                      <>
                        <button
                          className="tool px-3"
                          onClick={() => {
                            reject("");
                            edit({ row, photos: true });
                          }}
                        >
                          <Camera size={17} />
                          Photos ({row.gallery.length})
                        </button>
                        <button
                          className="action"
                          onClick={() => {
                            reject("");
                            edit({ row, photos: false });
                          }}
                        >
                          {can("update") ? "Edit" : "View"}
                        </button>
                        <select
                          aria-label={"Actions for " + row.name}
                          value=""
                          onChange={(e) => {
                            const action = e.target.value;
                            if (
                              action &&
                              confirm(
                                e.target.selectedOptions[0].text +
                                  " “" +
                                  row.name +
                                  "”?",
                              )
                            )
                              void run(
                                action === "archive" ? id : id + "/" + action,
                                action === "archive" ? "DELETE" : "PATCH",
                              );
                          }}
                        >
                          <option value="">Actions</option>
                          {can("publish") &&
                            (row.is_published ? (
                              <option value="unpublish">Unpublish</option>
                            ) : (
                              <option value="publish">Publish</option>
                            ))}
                          {can("update") && (
                            <>
                              {row.is_active ? (
                                <option value="deactivate">Deactivate</option>
                              ) : (
                                <option value="activate">Activate</option>
                              )}
                              {row.is_featured ? (
                                <option value="unfeature">Unfeature</option>
                              ) : (
                                <option value="feature">Feature</option>
                              )}
                            </>
                          )}
                          {can("delete") && (
                            <option value="archive">Archive</option>
                          )}
                        </select>
                        {!filters && can("reorder") && (
                          <Arrows
                            i={(page - 1) * 10 + i}
                            length={rows.meta.total}
                            move={(to) => move(i, to - (page - 1) * 10)}
                          />
                        )}
                      </>
                    )}
                  </div>
                </article>
              );
            })}
          </fieldset>
        )}
        {rows && rows.meta.last_page > 1 && (
          <div className="flex justify-between items-center gap-2 flex-wrap">
            <button
              className="tool px-2"
              disabled={page === 1}
              onClick={() => setPage(page - 1)}
            >
              Previous
            </button>
            {page} / {rows.meta.last_page}
            <button
              className="tool px-2"
              disabled={page === rows.meta.last_page}
              onClick={() => setPage(page + 1)}
            >
              Next
            </button>
          </div>
        )}
      </section>
      {editor && (
        <Editor
          {...editor}
          editable={can(
            editor.photos ? "images" : editor.row ? "update" : "create",
          )}
          base={base}
          run={run}
          close={close}
          busy={busy}
          error={actionError}
        />
      )}
    </>
  );
}
