import {
  useState,
  useEffect,
  useRef,
  useCallback,
  createContext,
  useContext,
} from "react";
import type { Data, Key } from "./types";
import { tokenKey, request } from "@/lib/auth";
const base = "platform/dashboard";
const routes = {
  summary: base,
  statistics: base + "/statistics",
  charts: base + "/charts",
  businesses: base + "/recent-businesses?limit=10",
  activities: base + "/activities?limit=10",
  profile: "auth/me",
};
type State = {
  data: Partial<Data>;
  errors: Partial<Record<Key, string>>;
  updated?: number;
  forced?: boolean;
};
const initial: State = { data: {}, errors: {} };
export function useSession() {
  const [state, set] = useState(initial);
  const [busy, setBusy] = useState(true);
  const current = useRef<AbortController | null>(null);
  const closing = useRef(false);
  const logout = useCallback(async (revoke = true) => {
    if (closing.current) return;
    closing.current = true;
    current.current?.abort();
    set(initial);
    const token = sessionStorage.getItem(tokenKey);
    sessionStorage.removeItem(tokenKey);
    try {
      if (token && revoke) {
        const response = await request("auth/logout", token);
        if (!response.ok && response.status !== 401) throw Error();
      }
    } catch {
      alert(
        "Server sign-out could not be confirmed. Close this tab on a shared device.",
      );
    } finally {
      location.replace("/login/");
    }
  }, []);
  const load = useCallback(
    async (only?: Key) => {
      if (closing.current || current.current) return;
      const token = sessionStorage.getItem(tokenKey);
      if (!token) return void logout(false);
      const controller = new AbortController();
      current.current = controller;
      const valid = () =>
        !controller.signal.aborted &&
        sessionStorage.getItem(tokenKey) === token;
      setBusy(true);
      set((old) => ({
        ...old,
        errors: only ? { ...old.errors, [only]: undefined } : {},
      }));
      async function get(key: Key) {
        try {
          const response = await request(
            routes[key],
            token!,
            controller.signal,
          );
          if (!valid()) return false;
          if (response.status === 401) {
            void logout(false);
            return false;
          }
          if (key === "summary" && response.status === 403) {
            const me = await request("auth/me", token!, controller.signal);
            if (!valid()) return false;
            if (me.status === 401) {
              void logout(false);
              return false;
            }
            if (
              me.ok &&
              (await me.json()).data?.must_change_password &&
              valid()
            ) {
              if (
                location.pathname.replace(/\/$/, "") !== "/dashboard/security"
              )
                location.replace("/dashboard/security/");
              else set({ ...initial, forced: true });
              return false;
            }
          }
          if (!response.ok) throw response.status;
          const { data } = await response.json();
          if (
            !data ||
            (key === "summary" &&
              ![
                data.total_users,
                data.total_locations,
                data.total_businesses,
              ].every(Number.isFinite)) ||
            (key === "statistics" &&
              !(
                data.users &&
                data.businesses &&
                data.locations &&
                data.onboarding
              )) ||
            (key === "charts" && !Array.isArray(data.monthly_growth)) ||
            ((key === "businesses" || key === "activities") &&
              !Array.isArray(data))
          )
            throw 500;
          if (!valid()) return false;
          set((old) => ({
            ...old,
            data: { ...old.data, [key]: data },
            updated: key === "summary" ? Date.now() : old.updated,
          }));
          return true;
        } catch (code) {
          if (valid())
            set((old) => ({
              ...(key === "summary" ? initial : old),
              data: key === "summary" ? {} : { ...old.data, [key]: undefined },
              errors: {
                ...old.errors,
                [key]:
                  code === 403
                    ? "Access denied."
                    : code === 429
                      ? "Too many requests. Wait a minute and retry."
                      : "Unable to load data. Check your connection.",
              },
            }));
          return false;
        }
      }
      if (only && only !== "summary") await get(only);
      else if (await get("summary"))
        await Promise.allSettled(
          (Object.keys(routes) as Key[])
            .filter((k) => k !== "summary")
            .map(get),
        );
      if (current.current === controller) {
        current.current = null;
        if (!controller.signal.aborted) setBusy(false);
      }
    },
    [logout],
  );
  useEffect(() => {
    const timer = setTimeout(() => void load(), 0);
    function restore(e: PageTransitionEvent) {
      if (e.persisted) location.reload();
    }
    window.addEventListener("pageshow", restore);
    return () => {
      clearTimeout(timer);
      current.current?.abort();
      current.current = null;
      window.removeEventListener("pageshow", restore);
    };
  }, [load]);
  return { ...state, busy, load, logout };
}
export const Session = createContext<ReturnType<typeof useSession> | null>(
  null,
);
export function useDashboard() {
  return useContext(Session)!;
}
export function date(
  value: string | number,
  options: Intl.DateTimeFormatOptions = {
    dateStyle: "medium",
    timeStyle: "short",
  },
) {
  const d = new Date(value);
  return !value || isNaN(+d)
    ? "—"
    : d.toLocaleString("en-GB", { ...options, timeZone: "Africa/Kigali" });
}
