"use client";
import { useState, useEffect, useRef, type FormEvent } from "react";
import Link from "next/link";
import { Eye, EyeOff } from "lucide-react";
import { account, clearSession } from "@/lib/auth";
const input =
  "mt-1 block w-full min-w-0 rounded-lg border border-slate-300 px-3 py-3 text-base focus:outline-primary";
function Secret({ name, label }: { name: string; label: string }) {
  const [show, set] = useState(false);
  const current = name === "current_password";
  return (
    <div>
      <label htmlFor={name} className="font-medium">
        {label}
      </label>
      <div className="relative">
        <input
          id={name}
          name={name}
          type={show ? "text" : "password"}
          required
          minLength={current ? 1 : 12}
          maxLength={current ? 255 : 64}
          autoComplete={current ? "current-password" : "new-password"}
          className={input + " pr-12"}
        />
        <button
          type="button"
          className="absolute right-0 inset-y-0 px-3"
          aria-label={(show ? "Hide " : "Show ") + label}
          onClick={() => set(!show)}
        >
          {show ? <EyeOff size={18} /> : <Eye size={18} />}
        </button>
      </div>
    </div>
  );
}
export default function PasswordForm({
  mode,
}: {
  mode: "forgot" | "reset" | "change";
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  const token = useRef("");
  const email = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (mode !== "reset") return;
    const params = new URLSearchParams(
      location.hash.slice(1) || location.search,
    );
    if (params.has("token")) {
      token.current = params.get("token") || "";
      if (email.current) email.current.value = params.get("email") || "";
      history.replaceState(history.state, "", location.pathname);
    }
  }, [mode]);
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy) return;
    const form = e.currentTarget;
    const body = new FormData(form);
    setError("");
    if (mode !== "forgot") {
      const value = String(body.get("password"));
      if (value !== body.get("password_confirmation"))
        return setError("The passwords do not match.");
      if (
        !/\p{Lu}/u.test(value) ||
        !/\p{Ll}/u.test(value) ||
        !/\p{N}/u.test(value) ||
        !/[\p{P}\p{S}\p{Z}]/u.test(value) ||
        new TextEncoder().encode(value).length > 72
      )
        return setError("Check the password requirements below.");
    }
    if (mode === "reset") {
      if (!token.current)
        return setError(
          "Open the link from your reset email or request a new one.",
        );
      body.set("token", token.current);
    }
    setBusy(true);
    try {
      await account(
        mode + "-password",
        "POST",
        body,
        undefined,
        mode !== "change",
      );
      form.reset();
      if (mode === "forgot") setDone(true);
      else if (mode === "change") clearSession("/login/?password=changed");
      else location.replace("/login/?password=changed");
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className={mode === "change" ? "panel max-w-2xl" : ""}>
      {mode === "change" && (
        <>
          <h2>Change password</h2>
          <p className="mb-5 text-slate-600">
            Changing your password signs you out on every device.
          </p>
        </>
      )}
      {done ? (
        <p role="status">
          If your account is eligible, a password reset link will be sent to
          your email address.
        </p>
      ) : (
        <form onSubmit={submit} className="space-y-5 text-sm">
          {mode === "change" ? (
            <Secret label="Current password" name="current_password" />
          ) : (
            <label className="block font-medium">
              Email address
              <input
                ref={email}
                className={input}
                required
                name="email"
                type="email"
                autoComplete="email"
              />
            </label>
          )}
          {mode !== "forgot" && (
            <>
              <Secret label="New password" name="password" />
              <p className="text-slate-600">
                Use 12–64 characters, including uppercase and lowercase letters,
                a number and a symbol. Maximum 72 bytes.
              </p>
              <Secret
                label="Confirm new password"
                name="password_confirmation"
              />
            </>
          )}
          {error && (
            <p role="alert" className="text-red-800">
              {error}
            </p>
          )}
          <button
            disabled={busy}
            className="w-full rounded-lg bg-primary py-3 font-medium text-white disabled:opacity-60"
          >
            {busy
              ? "Please wait…"
              : mode === "forgot"
                ? "Send reset link"
                : mode === "reset"
                  ? "Reset password"
                  : "Change password"}
          </button>
        </form>
      )}
      {mode !== "change" && (
        <div className="mt-5 flex justify-between gap-3 text-sm underline">
          <Link href="/login/">Return to login</Link>
          {mode === "reset" && (
            <Link href="/forgot-password/">Request a new link</Link>
          )}
        </div>
      )}
    </div>
  );
}
