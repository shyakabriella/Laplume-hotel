export const tokenKey = "360_admin_token";
export const accountLinks = [
  ["profile", "My Profile"],
  ["security", "Account Security"],
  ["sessions", "Active Sessions"],
  ["login-history", "Login History"],
];
export function request(
  path: string,
  token?: string,
  signal?: AbortSignal,
  body?: FormData,
  method = body || path === "auth/logout" ? "POST" : "GET",
) {
  const origin =
    process.env.NEXT_PUBLIC_API_URL ||
    (["localhost", "127.0.0.1"].includes(location.hostname)
      ? "http://localhost:8000"
      : "");
  const timeout = AbortSignal.timeout(15000);
  return fetch(origin.replace(/\/$/, "") + "/api/v1/" + path, {
    method,
    body:
      method === "PATCH" && body
        ? new URLSearchParams(
            Array.from(body, ([key, value]) => [key, String(value)]),
          )
        : body,
    headers: {
      Accept: "application/json",
      ...(token && { Authorization: "Bearer " + token }),
    },
    cache: "no-store",
    credentials: "omit",
    signal: signal ? AbortSignal.any([signal, timeout]) : timeout,
  });
}
export function clearSession(destination = "/login/") {
  sessionStorage.removeItem(tokenKey);
  location.replace(destination);
}
export async function account<T = unknown>(
  path: string,
  method = "GET",
  body?: FormData,
  signal?: AbortSignal,
  guest = false,
): Promise<T> {
  const token = guest
    ? undefined
    : sessionStorage.getItem(tokenKey) || undefined;
  if (!guest && !token) {
    clearSession();
    throw Error("Please sign in.");
  }
  const r = await request("auth/" + path, token, signal, body, method).catch(
    () => {
      throw Error("Check your connection and try again.");
    },
  );
  if (!guest && token !== sessionStorage.getItem(tokenKey))
    throw Error("Session changed.");
  if (!guest && r.status === 401) clearSession();
  if (r.status === 403)
    throw Error("Access denied. Check your account permissions.");
  if (r.status === 429)
    throw Error("Too many requests. Wait a few minutes and try again.");
  if (r.status === 413) throw Error("The file is too large.");
  const result = await r.json().catch(() => null);
  if (r.status === 422)
    throw Error(
      String(
        Object.values(result?.errors || {}).flat()[0] ||
          "Check your details and try again.",
      ),
    );
  if (!r.ok || !result) throw Error("Request failed. Please try again.");
  return result.data;
}
export function deviceName() {
  const ua = navigator.userAgent;
  const browser = /Edg/.test(ua)
    ? "Edge"
    : /Firefox|FxiOS/.test(ua)
      ? "Firefox"
      : /Chrome|CriOS/.test(ua)
        ? "Chrome"
        : /Safari/.test(ua)
          ? "Safari"
          : "Browser";
  const platform = ua.match(/Android|iPhone|iPad|Windows|Macintosh|Linux/)?.[0];
  return [browser, platform].filter(Boolean).join(" · ");
}
