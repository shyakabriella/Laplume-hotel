"use client";
import { useState, type FormEvent } from "react";
import { Camera, Trash2 } from "lucide-react";
import Avatar from "@/components/account/Avatar";
import { account } from "@/lib/auth";
import { useDashboard } from "@/lib/dashboard/api";
import { Skeleton, ErrorState } from "@/components/dashboard/Shared";
export default function Profile() {
  const {
    data: { profile },
    errors,
    load,
    busy,
  } = useDashboard();
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [changed, setChanged] = useState(false);
  if (!profile)
    return errors.profile ? <ErrorState section="profile" /> : <Skeleton />;
  async function save(method: string, body?: FormData) {
    if (busy || saving) return;
    setSaving(true);
    setError("");
    setMessage("");
    try {
      await account(method === "PATCH" ? "me" : "me/photo", method, body);
      await load("profile");
      if (method === "PATCH") setChanged(false);
      setMessage(
        method === "PATCH" ? "Profile saved." : "Profile picture updated.",
      );
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setSaving(false);
    }
  }
  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    void save("PATCH", new FormData(e.currentTarget));
  }
  const input =
    "block w-full mt-2 border border-slate-300 rounded-lg px-3 py-3 text-base";
  return (
    <div className="max-w-4xl space-y-5">
      <section className="panel flex flex-wrap gap-5 items-center">
        <Avatar large profile={profile} />
        <div>
          <h2>Profile picture</h2>
          <div className="flex flex-wrap gap-3">
            <label className="action relative overflow-hidden focus-within:ring-2">
              <Camera size={17} />
              Upload picture
              <input
                aria-label="Upload picture"
                className="absolute inset-0 opacity-0 w-full cursor-pointer"
                type="file"
                disabled={busy || saving}
                accept="image/jpeg,image/png,image/webp"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  e.target.value = "";
                  if (file.size > 2097152)
                    return setError("Choose a picture under 2 MB.");
                  const body = new FormData();
                  body.set("photo", file);
                  void save("POST", body);
                }}
              />
            </label>
            {profile.photo && (
              <button
                disabled={busy || saving}
                className="flex gap-2 items-center text-red-800 py-2"
                onClick={() => {
                  if (confirm("Remove your picture?")) void save("DELETE");
                }}
              >
                <Trash2 size={16} />
                Remove picture
              </button>
            )}
          </div>
          <p className="mt-2 text-slate-600">
            JPEG, PNG or WebP up to 2 MB and 3000 × 3000 pixels.
          </p>
        </div>
      </section>
      <form
        key={profile.email + ":" + profile.name}
        onSubmit={submit}
        onReset={() => {
          setChanged(false);
          setError("");
          setMessage("");
        }}
        className="panel"
      >
        <h2>Personal information</h2>
        <fieldset
          disabled={busy || saving}
          className="grid gap-5 sm:grid-cols-2 min-w-0"
        >
          <label>
            Full name
            <input
              className={input}
              name="name"
              defaultValue={profile.name}
              required
              maxLength={255}
              autoComplete="name"
            />
          </label>
          <label>
            Email address
            <input
              className={input}
              name="email"
              defaultValue={profile.email}
              type="email"
              required
              autoComplete="email"
              onChange={(e) => setChanged(e.target.value !== profile.email)}
            />
          </label>
          {changed && (
            <label className="sm:col-span-2">
              Current password to change email
              <input
                className={input}
                name="current_password"
                type="password"
                autoComplete="current-password"
                required
              />
              Changing email signs out other devices.
            </label>
          )}
          {[
            ["Assigned role", profile.role],
            [
              "Business access",
              profile.workspace?.businesses?.map((b) => b.name).join(", "),
            ],
          ].map(([label, value]) => (
            <div
              key={label}
              className="rounded-xl bg-slate-50 p-4 wrap-anywhere"
            >
              <p className="text-slate-600 mb-1">{label}</p>
              {value || "Unavailable"}
            </div>
          ))}
          <div className="flex flex-wrap gap-4 sm:col-span-2">
            <button className="action">Save changes</button>
            <button type="reset" className="px-3 py-2">
              Cancel changes
            </button>
          </div>
        </fieldset>
        <p className="mt-3 text-teal-800" role="status">
          {saving ? "Saving…" : message}
        </p>
        {error && (
          <p className="text-red-800" role="alert">
            {error}
          </p>
        )}
      </form>
    </div>
  );
}
