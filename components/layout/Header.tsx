"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronDown, Menu, X, ArrowUpRight } from "lucide-react";

import Link from "next/link";
import { usePathname } from "next/navigation";
import rooms from "@/content/rooms.json";
import contact from "@/content/contact.json";
import { roomHref, links } from "@/lib/navigation";

function RoomMenu({ mobile = false, onNavigate }: {
  mobile?: boolean;
  onNavigate?: () => void;
}) {
  const path = usePathname().replace(/\/$/, "") + "/";
  const [expanded, setExpanded] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const id = mobile ? "mobile-rooms" : "desktop-rooms";

  useEffect(() => {
    if (!expanded) return;
    const dismiss = (event: Event) => {
      if (!root.current?.contains(event.target as Node)) setExpanded(false);
    };
    document.addEventListener("pointerdown", dismiss);
    document.addEventListener("focusin", dismiss);
    return () => {
      document.removeEventListener("pointerdown", dismiss);
      document.removeEventListener("focusin", dismiss);
    };
  }, [expanded]);

  return (
    <div
      ref={root}
      className={mobile ? "border-b border-white/15 pb-5" : "relative"}
      onKeyDown={(event) => {
        if (expanded && event.key === "Escape") {
          event.stopPropagation();
          setExpanded(false);
          trigger.current?.focus();
        }
      }}
    >
      <div className="flex items-center">
        <Link
          href="/rooms/"
          onClick={() => { setExpanded(false); onNavigate?.(); }}
          aria-current={path === "/rooms/" ? "page" : undefined}
          className={`flex min-h-11 items-center decoration-[#E8E085] underline-offset-8 hover:underline ${path.startsWith("/rooms/") ? "underline" : ""} ${mobile
            ? "grow gap-5"
            : "text-[15px] font-medium"}`}
        >
          {mobile && <span aria-hidden="true" className="text-xs text-[#d4c2a4]">0{links.findIndex(item => item.href === "/rooms/") + 1}</span>}
          <span className={mobile ? "text-4xl [font-family:'Cormorant_Garamond',serif]" : undefined}>Rooms</span>
        </Link>
        <button
          type="button"
          ref={trigger}
          aria-label="Room categories"
          aria-expanded={expanded}
          aria-controls={id}
          onClick={() => setExpanded(!expanded)}
          className="grid h-11 w-11 place-items-center lg:w-6"
        >
          <ChevronDown aria-hidden="true" size={mobile ? 20 : 15}
            className={`transition-transform ${expanded ? "rotate-180" : ""}`} />
        </button>
      </div>
      <div
        id={id}
        hidden={!expanded}
        className={mobile
          ? "mt-3 pl-8 text-white"
          : "absolute top-full left-1/2 w-72 -translate-x-1/2 border-t-2 border-gold bg-white px-5 py-2 text-primary shadow-md"}
        onClick={() => {
          setExpanded(false);
          onNavigate?.();
        }}
      >
        <a href="/rooms/" className={`flex min-h-12 items-center border-b border-gold/40 text-xs font-medium uppercase tracking-[2px] hover:underline ${mobile ? "text-[#E8E085]" : "text-[#796748]"}`}>
          All Rooms
        </a>
        {rooms.map(({ id, name }) => (
          <a key={id} href={roomHref(name)} aria-current={path === roomHref(name) ? "page" : undefined}
            className="flex min-h-11 items-center border-b border-gold/20 py-2 text-[15px] underline-offset-4 last:border-0 hover:underline aria-[current=page]:underline">
            {name}
          </a>
        ))}
      </div>
    </div>
  );
}

export default function Header() {
  const currentPath = usePathname().replace(/\/$/, "") + "/";
  const [open, setOpen] = useState(false);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";

    const escape = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };

    const desktop = window.matchMedia("(min-width: 64rem)");
    const closeMenu = () => setOpen(false);
    desktop.addEventListener("change", closeMenu);
    window.addEventListener("keydown", escape);

    return () => {
      document.body.style.overflow = "";
      desktop.removeEventListener("change", closeMenu);
      window.removeEventListener("keydown", escape);
    };
  }, [open]);

  return (
    <>
      <header className="fixed inset-x-0 top-0 z-50 bg-primary text-white border-b border-white/15">
        <div className="mx-auto flex h-20 w-[89%] max-w-[1600px] items-center justify-between">
          <Link href="/" onClick={() => setOpen(false)} className="flex items-center gap-2 font-serif text-[26px] sm:text-3xl tracking-tight">
            <img src="/images/brand/plume.svg" alt="" width="35" />La Plume
          </Link>

          <nav className="hidden items-center gap-3 xl:gap-9 lg:flex">
            {links.map((item) => item.href === "/rooms/" ? (
              <RoomMenu key={item.name} />
            ) : (
              <a
                key={item.name}
                href={item.href}
                aria-current={currentPath === item.href ? "page" : undefined}
                className="group relative py-2 text-[15px] font-medium"
              >
                {item.name}

                <span className="absolute bottom-0 left-0 h-[1px] w-0 bg-[#E8E085] transition-all duration-300 group-hover:w-full group-aria-[current=page]:w-full" />
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-1">
            <a
              href={contact.bookingUrl || "/contact/#enquiry"}
              onClick={() => setOpen(false)}
              className="flex items-center gap-2 rounded-full max-[380px]:hidden bg-[#E8E085] px-4 py-3 text-sm font-medium text-primary hover:bg-white sm:px-6"
            >
              Book a stay
              <ArrowUpRight size={16} />
            </a>

            <button
              type="button"
              aria-label={open ? "Close menu" : "Open menu"}
              aria-expanded={open}
              onClick={() => setOpen(!open)}
              className="flex min-h-11 min-w-11 items-center justify-end lg:hidden"
            >
              {open ? <X size={30} /> : <Menu size={30} />}
            </button>
          </div>

        </div>
      </header>

      <div
        className={`fixed inset-0 z-40 flex flex-col justify-center-safe overflow-y-auto bg-primary px-8 pt-24 pb-8 text-white transition-all duration-500 lg:hidden ${
          open
            ? "visible translate-x-0 opacity-100"
            : "invisible translate-x-full opacity-0"
        }`}
      >
        <nav className="flex shrink-0 flex-col gap-6 max-[750px]:gap-3">
          {links.map((item, index) => item.href === "/rooms/" ? (
            <RoomMenu key={item.name} mobile onNavigate={() => setOpen(false)} />
          ) : (
            <a
              key={item.name}
              href={item.href}
              aria-current={currentPath === item.href ? "page" : undefined}
              onClick={() => setOpen(false)}
              className="flex items-center gap-5 border-b border-white/15 pb-5 aria-[current=page]:border-[#E8E085]"
            >
              <span className="text-xs text-[#d4c2a4]">
                0{index + 1}
              </span>

              <span
                className="text-4xl"
                style={{ fontFamily: "Cormorant Garamond, serif" }}
              >
                {item.name}
              </span>
            </a>
          ))}
        </nav>

        <a
          href={contact.bookingUrl || "/contact/#enquiry"}
          onClick={() => setOpen(false)}
          className="mt-8 bg-[#E8E085] text-[#030164] px-6 py-4 text-center text-sm uppercase tracking-[3px]"
        >
          Book Your Stay
        </a>

        <p className="mt-8 text-xs uppercase tracking-[2px] text-white/60">
          {contact.location}
        </p>
      </div>
    </>
  );
}
