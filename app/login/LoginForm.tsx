"use client";

import { useEffect, useState, type FormEvent } from "react";
import { ArrowRight, Eye, EyeOff, LockKeyhole, Mail } from "lucide-react";

const inputStyle =
  "h-14 w-full border border-gold/50 bg-white pl-12 pr-4 text-base placeholder:text-slate-500 focus:border-primary focus:outline-2 focus:outline-offset-2 focus:outline-primary";

import Link from "next/link";
import { request as api, tokenKey, deviceName } from "@/lib/auth";

export default function LoginForm() {
  const [visible, setVisible] = useState(false);

  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    let active = true;
    if (location.search.includes("password=changed"))
      queueMicrotask(() => {
        if (active) setMessage("Password changed. Please sign in again.");
      });

    async function checkSession() {
      try {
        const token = sessionStorage.getItem(tokenKey);

        if (!token) return;

        const response = await api("platform/dashboard", token);

        if (!active) return;

        if (sessionStorage.getItem(tokenKey) !== token) return;

        if (response.ok) {
          window.location.replace("/dashboard/");
          return;
        }

        if (response.status === 403) {
          const me = await api("auth/me", token);
          if (
            active &&
            me.ok &&
            (await me.json()).data?.must_change_password &&
            sessionStorage.getItem(tokenKey) === token
          )
            window.location.replace("/dashboard/security/");
        }
        if (response.status === 401) {
          sessionStorage.removeItem(tokenKey);
        }
      } catch {
        if (active) {
          setMessage("Unable to verify your previous session.");
        }
      }
    }

    void checkSession();

    return () => {
      active = false;
    };
  }, []);

  async function signIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setMessage("");
    let token: string | undefined;
    try {
      const body = new FormData(event.currentTarget);
      body.set("device_name", deviceName());
      const login = await api("auth/login", undefined, undefined, body);
      if (!login.ok) {
        setMessage(
          login.status === 429
            ? "Too many attempts. Try again later."
            : [401, 403, 422].includes(login.status)
              ? "Check your email and password or contact the administrator."
              : "Sign-in is unavailable. Please try again later.",
        );
        return;
      }
      const { data } = await login.json();
      token = data.access_token;
      if (!token) throw new Error();
      if (data.user.must_change_password) {
        sessionStorage.setItem(tokenKey, token);
        token = undefined;
        location.replace("/dashboard/security/");
        return;
      }
      const dashboard = await api("platform/dashboard", token);
      if (dashboard.status === 403) {
        setMessage("This account does not have platform administrator access.");
        return;
      }
      if (!dashboard.ok) throw new Error();
      const stats = (await dashboard.json()).data;
      if (!stats) throw new Error();
      sessionStorage.setItem(tokenKey, token);
      window.location.replace("/dashboard/");
      token = undefined;
      setVisible(false);
    } catch {
      setMessage(
        "Could not load the admin dashboard. Check your connection and try again.",
      );
    } finally {
      if (token) await api("auth/logout", token).catch(() => {});
      setBusy(false);
    }
  }

  return (
    <form
      aria-label="Sign in"
      aria-describedby="login-status"
      onSubmit={signIn}
    >
      <label htmlFor="email" className="text-sm font-medium">
        Email address
      </label>
      <div className="relative mt-2 mb-5">
        <Mail
          aria-hidden="true"
          size={19}
          strokeWidth={1.5}
          className="absolute top-1/2 left-4 -translate-y-1/2 text-[#796748]"
        />
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="username"
          required
          placeholder="you@example.com"
          className={inputStyle}
        />
      </div>
      <label htmlFor="password" className="text-sm font-medium">
        Password
      </label>
      <div className="relative mt-2">
        <LockKeyhole
          aria-hidden="true"
          size={19}
          strokeWidth={1.5}
          className="absolute top-1/2 left-4 -translate-y-1/2 text-[#796748]"
        />
        <input
          id="password"
          name="password"
          type={visible ? "text" : "password"}
          autoComplete="current-password"
          required
          placeholder="Enter your password"
          className={`${inputStyle} pr-14`}
        />
        <button
          type="button"
          aria-label={visible ? "Hide password" : "Show password"}
          aria-controls="password"
          onClick={() => setVisible(!visible)}
          className="absolute inset-y-1 right-1 grid w-12 place-items-center hover:bg-[#FAF9F6]"
        >
          {visible ? <EyeOff size={20} /> : <Eye size={20} />}
        </button>
      </div>
      <Link
        className="mt-3 block text-right text-sm underline underline-offset-4"
        href="/forgot-password/"
      >
        Forgot password?
      </Link>
      <button
        type="submit"
        disabled={busy}
        className="mt-7 flex h-14 w-full items-center justify-center gap-4 bg-primary text-xs font-medium uppercase tracking-[.2em] text-white disabled:cursor-not-allowed disabled:opacity-75"
      >
        {busy ? "Signing in…" : "Sign in"} <ArrowRight size={18} />
      </button>
      <p
        id="login-status"
        role="status"
        className="mt-3 text-center text-sm text-slate-600"
      >
        {message}
      </p>
    </form>
  );
}
