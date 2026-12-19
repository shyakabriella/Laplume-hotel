"use client";
import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { ChevronDown, LogOut, PanelLeft, ExternalLink, X } from "lucide-react";
import { Session, useSession, useDashboard, date } from "@/lib/dashboard/api";
import { navigation } from "@/lib/dashboard/navigation";
import { Loading, Refresh, ErrorState } from "./Shared";
import { accountLinks } from "@/lib/auth";
import Avatar from "@/components/account/Avatar";
import PasswordForm from "@/components/account/PasswordForm";
function SignOut() {
  const { logout } = useDashboard();
  return (
    <button
      className="flex items-center gap-3 p-3 rounded-lg hover:bg-slate-400/20"
      title="Sign out"
      onClick={() => logout()}
    >
      <LogOut size={19} />
      <span className="caption">Sign out</span>
    </button>
  );
}
function Sidebar({
  expand,
  close,
}: {
  expand: () => void;
  close?: () => void;
}) {
  const path = usePathname();
  const [open, set] = useState(
    path.includes("/dashboard/front-desk")
      ? "Front Desk"
      : path.includes("/dashboard/reservations")
        ? "Reservations"
        : path.includes("apartment-categories") ||
            path.includes("apartment-units") ||
            path.includes("availability") ||
            path.includes("pricing-rates") ||
            path.includes("amenities") ||
            path.includes("maintenance")
          ? "Apartments"
          : "",
  );
  return (
    <aside className="flex h-full flex-col bg-primary text-white p-3">
      <div className="flex items-center gap-3 py-3 mb-4">
        <Image
          width={52}
          height={52}
          className="rounded-xl bg-cream p-1 object-contain size-[52px]"
          src="/images/brand/logo.png"
          alt="360"
        />
        <div className="caption font-semibold whitespace-nowrap">
          360 View Apartment
          <div className="text-xs uppercase tracking-[.25em] text-[#e0ccaa]">
            Kabeza
          </div>
        </div>
        {close && (
          <button
            className="p-2 ml-auto"
            aria-label="Close navigation"
            onClick={close}
          >
            <X size={18} />
          </button>
        )}
      </div>
      <nav
        className="flex-1 overflow-y-auto space-y-1"
        aria-label="Administration"
      >
        {navigation.map(({ title, icon: Icon, items }, i) => {
          const shown = open === title;
          return (
            <div key={title}>
              {i === 0 ? (
                <div className="caption px-3 text-xs tracking-widest uppercase text-slate-300 mb-2">
                  {title}
                </div>
              ) : (
                <button
                  title={title}
                  aria-label={title}
                  aria-expanded={shown}
                  className="navrow"
                  onClick={() => {
                    expand();
                    set(shown ? "" : title);
                  }}
                >
                  <Icon size={19} />
                  <span className="caption">{title}</span>
                  <ChevronDown
                    size={15}
                    className={"caption ml-auto " + (shown ? "rotate-180" : "")}
                  />
                </button>
              )}
              {(!i || shown) && (
                <div
                  className={
                    i ? "caption ml-5 pl-4 border-l border-white/20" : ""
                  }
                >
                  {items.map((item) =>
                    item.enabled ? (
                      <Link
                        key={item.label}
                        href={item.href}
                        onClick={close}
                        title={item.label}
                        aria-current={
                          path.replace(/\/$/, "") ===
                          item.href.replace(/\/$/, "")
                            ? "page"
                            : undefined
                        }
                        className="navrow"
                      >
                        {!i && <Icon size={19} />}
                        <span className="caption">{item.label}</span>
                      </Link>
                    ) : (
                      <span
                        key={item.label}
                        aria-disabled="true"
                        className="block py-2 text-slate-300"
                      >
                        {item.label}
                      </span>
                    ),
                  )}
                  {i > 0 && (
                    <small className="text-[#e0ccaa]">Coming soon</small>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </nav>
      <div className="border-t border-white/15 mt-2 pt-2">
        <SignOut />
      </div>
    </aside>
  );
}
function Profile() {
  const {
    data: { profile },
  } = useDashboard();
  const ref = useRef<HTMLDetailsElement>(null);
  useEffect(() => {
    function outside(e: PointerEvent) {
      if (ref.current && !ref.current.contains(e.target as Node))
        ref.current.open = false;
    }
    function escape(e: KeyboardEvent) {
      if (e.key === "Escape" && ref.current?.open) {
        ref.current.open = false;
        ref.current.querySelector("summary")?.focus();
      }
    }
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("keydown", escape);
    };
  }, []);
  const name = profile?.name || "Administrator";
  return (
    <details ref={ref} className="relative">
      <summary
        aria-label="Account information"
        className="cursor-pointer flex items-center gap-2 p-1"
      >
        <Avatar profile={profile} />
        <span className="hidden sm:block max-w-40 truncate font-medium">
          {name}
          {profile?.role && <small className="block">{profile.role}</small>}
        </span>
        <ChevronDown size={15} />
      </summary>
      <div className="panel absolute right-0 top-full w-64 max-w-[90vw] break-words">
        <strong>{name}</strong>
        <p>{profile?.email}</p>
        <ErrorState section="profile" />
        <div className="border-y border-slate-100 py-2 my-3">
          {accountLinks.map(([slug, title]) => (
            <Link
              className="block rounded-lg p-3 hover:bg-cream"
              key={slug}
              href={"/dashboard/" + slug + "/"}
              onClick={() => {
                if (ref.current) ref.current.open = false;
              }}
            >
              {title}
            </Link>
          ))}
        </div>
        <SignOut />
      </div>
    </details>
  );
}
function Frame({ children }: { children: React.ReactNode }) {
  const { updated } = useDashboard();
  const path = usePathname();
  const frontDesk = path.includes("/dashboard/front-desk");
  const reservation = navigation
    .find((g) => g.title === (frontDesk ? "Front Desk" : "Reservations"))
    ?.items.find(
      (i) => i.enabled && i.href.replace(/\/$/, "") === path.replace(/\/$/, ""),
    );
  const title = reservation
    ? reservation.label
    : path.includes("maintenance")
      ? "Maintenance"
      : path.includes("amenities")
        ? "Amenities"
        : path.includes("pricing-rates")
          ? "Pricing & Rates"
          : path.includes("availability")
            ? "Availability"
            : path.includes("apartment-units")
              ? "Apartment Units"
              : path.includes("apartment-categories")
                ? "Apartment Categories"
                : accountLinks.find(
                    ([slug]) => path.split("/")[2] === slug,
                  )?.[1] || "Overview";
  const [mini, set] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const id = setTimeout(
      () => set(localStorage.getItem("360_sidebar") === "mini"),
      0,
    );
    const mq = matchMedia("(min-width:1024px)");
    function resize() {
      dialog.current?.close();
    }
    mq.addEventListener("change", resize);
    return () => {
      clearTimeout(id);
      mq.removeEventListener("change", resize);
    };
  }, []);
  function collapse(value: boolean) {
    set(value);
    localStorage.setItem("360_sidebar", value ? "mini" : "full");
  }
  return (
    <div className={mini ? "mini" : ""}>
      <div className="rail hidden lg:block fixed inset-y-0 left-0">
        <Sidebar expand={() => collapse(false)} />
      </div>
      <dialog
        ref={dialog}
        aria-label="Navigation"
        className="h-dvh max-h-none w-72 max-w-[95vw] backdrop:bg-primary/50"
        onClick={(e) => {
          if (e.target === dialog.current) dialog.current.close();
        }}
      >
        <Sidebar expand={() => {}} close={() => dialog.current?.close()} />
      </dialog>
      <div className="workspace flex min-h-dvh flex-col">
        <header className="sticky z-20 top-0 flex items-center gap-0 sm:gap-3 bg-white border-b border-slate-200 px-2 sm:px-6 h-18">
          <button
            className="tool"
            aria-label="Toggle navigation"
            onClick={() =>
              matchMedia("(min-width:1024px)").matches
                ? collapse(!mini)
                : dialog.current?.showModal()
            }
          >
            <PanelLeft size={20} />
          </button>
          <div className="mr-auto min-w-0">
            <strong className="block truncate sm:text-lg">{title}</strong>
            <nav className="hidden sm:block text-xs text-slate-600">
              Dashboard /{" "}
              {reservation
                ? frontDesk
                  ? "Front Desk / "
                  : "Reservations / "
                : path.includes("pricing-rates") ||
                    path.includes("amenities") ||
                    path.includes("maintenance")
                  ? "Apartments / "
                  : ""}
              {title}
            </nav>
          </div>
          <Refresh />
          <Link
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            title="View public website"
            className="tool"
          >
            <ExternalLink size={18} />
          </Link>
          <Profile />
        </header>
        <main className="mx-auto w-full max-w-[1600px] flex-1 p-3 sm:p-6 xl:p-8">
          {children}
        </main>
        <footer className="text-center text-slate-600 p-5">
          © {date(updated!, { year: "numeric" })} 360 View Apartment Kabeza
        </footer>
      </div>
    </div>
  );
}
export default function DashboardShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = useSession();
  return (
    <Session.Provider value={session}>
      <div className="crm min-h-dvh bg-[#F5F7FA] text-sm">
        {session.forced ? (
          <main className="mx-auto max-w-xl p-5">
            <h1 className="text-xl mb-4">Change your password to continue</h1>
            <PasswordForm mode="change" />
            <SignOut />
          </main>
        ) : session.data.summary ? (
          <Frame>{children}</Frame>
        ) : session.errors.summary ? (
          <div className="mx-auto max-w-md pt-20">
            <div className="panel">
              <h2>Administration</h2>
              <ErrorState section="summary" />
              <SignOut />
            </div>
          </div>
        ) : (
          <Loading />
        )}
      </div>
    </Session.Provider>
  );
}
