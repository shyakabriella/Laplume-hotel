from pathlib import Path
from datetime import datetime
import shutil

path = Path("app/login/LoginForm.tsx")
source = path.read_text()

if "setSession({ token, stats });" not in source:
    raise SystemExit("STOP: Login source has changed. No changes made.")

if Path("app/dashboard/page.tsx").exists():
    raise SystemExit("STOP: Dashboard already exists. Inspect it first.")

backup = Path("backups") / datetime.now().strftime("login-%Y%m%d-%H%M%S")
backup.mkdir(parents=True, exist_ok=True)

shutil.copy2(path, backup / "LoginForm.tsx.bak")

source = source.replace(
    'import { useState, type FormEvent } from "react";',
    'import { useEffect, useState, type FormEvent } from "react";'
)

start = source.index("type Dashboard =")
end = source.index("function api(", start)

source = source[:start] + source[end:]

start = source.index("  const [session, setSession]")
end = source.index("  async function signIn", start)

source = source[:start] + '''
  useEffect(() => {
    let active = true;

    async function checkSession() {
      try {
        const token = sessionStorage.getItem("360_admin_token");

        if (!token) return;

        const response = await api("platform/dashboard", token);

        if (!active) return;

        if (sessionStorage.getItem("360_admin_token") !== token) return;

        if (response.ok) {
          window.location.replace("/dashboard/");
          return;
        }

        if (response.status === 401 || response.status === 403) {
          sessionStorage.removeItem("360_admin_token");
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

''' + source[end:]

source = source.replace(
    "setSession({ token, stats });",
    '''sessionStorage.setItem("360_admin_token", token);
      window.location.replace("/dashboard/");'''
)

start = source.index("  async function signOut()")
end = source.index('  return (\n    <form', start)

source = source[:start] + source[end:]

path.write_text(source)

print("================================")
print("LOGIN UPDATED SUCCESSFULLY")
print("Original backup:", backup)
print("================================")
