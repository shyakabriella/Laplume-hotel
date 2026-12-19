"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronDown, Menu, X, ArrowUpRight } from "lucide-react";

import Link from "next/link";
import { usePathname } from "next/navigation";
import apartments from "@/content/apartments.json";
import contact from "@/content/contact.json";
import { apartmentHref, links } from "@/lib/navigation";

function ApartmentMenu({ mobile = false, onNavigate }: {
  mobile?: boolean;
  onNavigate?: () => void;
}) {
  const path = usePathname().replace(/\/$/, "") + "/";
  const [expanded, setExpanded] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const id = mobile ? "mobile-apartments" : "desktop-apartments";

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
          href="/apartments/"
          onClick={() => { setExpanded(false); onNavigate?.(); }}
          aria-current={path === "/apartments/" ? "page" : undefined}
          className={`flex min-h-11 items-center decoration-gold underline-offset-8 hover:underline ${path.startsWith("/apartments/") ? "underline" : ""} ${mobile
            ? "grow gap-5"
            : "text-[13px] font-medium uppercase tracking-[1.5px]"}`}
        >
          {mobile && <span aria-hidden="true" className="text-xs text-[#d4c2a4]">0{links.findIndex(item => item.href === "/apartments/") + 1}</span>}
          <span className={mobile ? "text-4xl [font-family:'Cormorant_Garamond',serif]" : undefined}>Apartments</span>
        </Link>
        <button
          type="button"
          ref={trigger}
          aria-label="Apartment categories"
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
        <a href="/apartments/" className={`flex min-h-12 items-center border-b border-gold/40 text-xs font-medium uppercase tracking-[2px] hover:underline ${mobile ? "text-[#D5BF98]" : "text-[#796748]"}`}>
          All Apartments
        </a>
        {apartments.map(({ id, name }) => (
          <a key={id} href={apartmentHref(name)} aria-current={path === apartmentHref(name) ? "page" : undefined}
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
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [logoError, setLogoError] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 60);
    };

    handleScroll();

    window.addEventListener("scroll", handleScroll, {
      passive: true,
    });

    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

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
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ${
          scrolled || open
            ? "bg-white text-primary shadow-md"
            : "bg-transparent text-white"
        }`}
      >
        <div className="mx-auto flex h-[82px] w-[92%] max-w-[1500px] items-center justify-between lg:h-[100px]">

          <Link
            href="/"
            onClick={() => setOpen(false)}
            className="relative z-10 flex items-center"
          >
            {!logoError ? (
              <div className="h-[66px] w-[108px] overflow-hidden rounded-sm bg-white lg:h-[80px] lg:w-[138px]">
                <img
                  src="/images/brand/logo.png"
                  alt="360 View Apartment Kabeza"
                  className="h-full w-full object-cover"
                  onError={() => setLogoError(true)}
                />
              </div>
            ) : (
              <div className="leading-none">
                <span className="text-2xl font-semibold">
                  360 VIEW
                </span>
                <span className="mt-1 block text-[10px] tracking-[4px]">
                  APARTMENT
                </span>
              </div>
            )}
          </Link>

          <nav className="hidden items-center gap-3 xl:gap-9 lg:flex">
            {links.map((item) => item.href === "/apartments/" ? (
              <ApartmentMenu key={item.name} />
            ) : (
              <a
                key={item.name}
                href={item.href}
                aria-current={currentPath === item.href ? "page" : undefined}
                className="group relative py-2 text-[13px] font-medium uppercase tracking-[1.5px]"
              >
                {item.name}

                <span className="absolute bottom-0 left-0 h-[1px] w-0 bg-gold transition-all duration-300 group-hover:w-full group-aria-[current=page]:w-full" />
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-5">
            <a
              href={contact.bookingUrl || "/contact/"}
              onClick={() => setOpen(false)}
              className={`hidden items-center gap-3 border px-7 py-3.5 text-xs font-medium uppercase tracking-[2px] transition-all duration-300 sm:flex ${
                scrolled || open
                  ? "border-primary hover:bg-primary hover:text-white"
                  : "border-white/70 hover:bg-white hover:text-primary"
              }`}
            >
              Book Now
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
          {links.map((item, index) => item.href === "/apartments/" ? (
            <ApartmentMenu key={item.name} mobile onNavigate={() => setOpen(false)} />
          ) : (
            <a
              key={item.name}
              href={item.href}
              aria-current={currentPath === item.href ? "page" : undefined}
              onClick={() => setOpen(false)}
              className="flex items-center gap-5 border-b border-white/15 pb-5 aria-[current=page]:border-[#D5BF98]"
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
          href={contact.bookingUrl || "/contact/"}
          onClick={() => setOpen(false)}
          className="mt-8 bg-gold text-[#061F33] px-6 py-4 text-center text-sm uppercase tracking-[3px]"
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
