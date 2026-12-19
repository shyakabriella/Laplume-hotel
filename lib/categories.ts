import { request, tokenKey, clearSession } from "./auth";
export type Photo = {
  public_id: string;
  is_cover: boolean;
  is_sample: boolean;
  alt_text: string | null;
  caption: string | null;
  width: number;
  height: number;
};
export type Category = {
  public_id: string;
  name: string;
  category_code: string;
  slug: string;
  bedrooms: number | null;
  is_published: boolean;
  is_active: boolean;
  is_featured: boolean;
  gallery: Photo[];
};
export type Property = { id: string; name: string; code: string };
export type Page<T> = {
  data: T[];
  meta: { last_page: number; total: number };
  selected_hotel?: string;
};
export type Stats = Record<string, number>;
export type Run = (
  path: string,
  method?: string,
  body?: FormData,
) => Promise<boolean>;
export async function api<T>(
  path: string,
  method = "GET",
  body?: FormData,
  signal?: AbortSignal,
): Promise<T> {
  const token = sessionStorage.getItem(tokenKey);
  if (!token) {
    clearSession();
    throw Error("Please sign in.");
  }
  const response = await request(path, token, signal, body, method).catch(
    () => {
      throw Error("Connection interrupted. Refresh to check your changes.");
    },
  );
  if (token !== sessionStorage.getItem(tokenKey))
    throw Error("Session changed.");
  if (response.status === 401) clearSession();
  if (response.status === 403)
    throw Error("Your account does not have permission for this action.");
  if (response.status === 404)
    throw Error("This property or record is no longer available.");
  if (response.status === 413)
    throw Error("Upload too large. Choose smaller files.");
  if (response.status === 429)
    throw Error("Too many requests. Wait a minute and retry.");
  if (response.ok && path.endsWith("/file"))
    return (await response.blob()) as T;
  const result = await response.json().catch(() => null);
  if (response.status === 422)
    throw Error(
      Object.values(result?.errors || {})
        .flat()
        .join(" ") || "Please check the form.",
    );
  if (!response.ok || !result)
    throw Error(
      "Category service unavailable. Check the API and database setup.",
    );
  return result;
}
export async function all<T>(path: string, signal?: AbortSignal) {
  const items: T[] = [];
  let page = 1,
    selected;
  while (true) {
    const response = await api<Page<T>>(
      path + (path.includes("?") ? "&" : "?") + "page=" + page,
      "GET",
      undefined,
      signal,
    );
    selected = response.selected_hotel;
    items.push(...response.data);
    if (page++ >= response.meta.last_page) return { items, selected };
  }
}
export function order(rows: { public_id: string }[], from: number, to: number) {
  const ids = rows.map((row) => row.public_id);
  ids.splice(to, 0, ...ids.splice(from, 1));
  const form = new FormData();
  ids.forEach((id) => form.append("ids[]", id));
  return form;
}
