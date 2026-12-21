import {
  MapPin,
  Phone,
  Mail,
  ArrowUpRight,
} from "lucide-react";

import contact from "@/content/contact.json";
import rooms from "@/content/rooms.json";

import Link from "next/link";
import { roomHref, links } from "@/lib/navigation";

export default function Footer({ showBanner = true }: { showBanner?: boolean }) {
  const year = new Date().getFullYear();

  const socialLinks = [
    { name: "Facebook", url: contact.facebook },
    { name: "Instagram", url: contact.instagram },
    { name: "TikTok", url: contact.tiktok },
  ].filter((item) => item.url);

  return (
    <footer className="relative overflow-hidden bg-[#030164] text-white">

      {/* DECORATIVE BRAND TEXT */}

      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-32 -right-10 select-none text-[280px] leading-none text-white/[0.025] lg:text-[500px]"
        style={{
          fontFamily: "Cormorant Garamond, serif",
        }}
      >
        La Plume Hotel
      </div>

      {/* TOP RESERVATION BANNER */}

      {showBanner && (
        <div className="relative border-b border-white/15">
          <div className="mx-auto flex w-[90%] max-w-[1450px] flex-col justify-between gap-8 py-14 lg:flex-row lg:items-center lg:py-20">

            <div>
              <p className="mb-4 text-[10px] uppercase tracking-[4px] text-[#E8E085]">
                La Plume Hotel
              </p>

              <h2 className="text-4xl font-medium leading-tight md:text-6xl">
                Plan Your Stay{" "}
                <span className="italic text-[#E8E085]">
                  in Kigali
                </span>
              </h2>
            </div>

            <a
              href={contact.bookingUrl || "/contact/#enquiry"}
              className="group inline-flex w-fit items-center gap-7 bg-[#363199] px-9 py-5 text-xs font-medium uppercase tracking-[2px] text-white transition-all duration-500 hover:bg-white hover:text-[#030164]"
            >
              {contact.bookingUrl
                ? "Book Your Stay"
                : "Enquire about a stay"}

              <ArrowUpRight
                size={20}
                className="transition-transform group-hover:-translate-y-1 group-hover:translate-x-1"
              />
            </a>
          </div>
        </div>
      )}

      {/* MAIN FOOTER */}

      <div className="relative mx-auto grid w-[90%] max-w-[1450px] grid-cols-1 gap-12 py-16 sm:grid-cols-2 lg:grid-cols-[1.4fr_0.8fr_1.2fr_1fr] lg:gap-16 lg:py-24">

        {/* LOGO AND DESCRIPTION */}

        <div>
          <Link
            href="/"
            className="mb-7 inline-flex items-center gap-2 font-serif text-4xl"
          >
            <img src="/images/brand/plume.svg" alt="" width="35" />La Plume Hotel
          </Link>

          <p className="max-w-[320px] text-[15px] font-light leading-8 text-white/70">
            Discover hotel rooms in
            Kigali. Find a space that suits your
            next visit to Rwanda.
          </p>

          {socialLinks.length > 0 && (
            <div className="mt-7 flex flex-wrap gap-4">
              {socialLinks.map((item) => (
                <a
                  key={item.name}
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm text-[#E8E085] transition-colors hover:text-white"
                >
                  {item.name}
                </a>
              ))}
            </div>
          )}
        </div>

        {/* QUICK LINKS */}

        <div>
          <h3 className="mb-7 text-[28px] font-medium text-[#E8E085]">
            Quick Links
          </h3>

          <nav className="flex flex-col gap-4">
            {links.map((item) => (
              <a
                key={item.name}
                href={item.href}
                className="w-fit text-[15px] font-light text-white/75 transition-all duration-300 hover:translate-x-1 hover:text-[#E8E085]"
              >
                {item.name}
              </a>
            ))}
          </nav>
        </div>

        {/* ROOMS */}

        <div>
          <h3 className="mb-7 text-[28px] font-medium text-[#E8E085]">
            Our Rooms
          </h3>

          <div className="flex flex-col gap-4">
            {rooms.map((room) => (
              <a
                key={room.id}
                href={roomHref(room.name)}
                className="w-fit text-[15px] font-light text-white/75 transition-all duration-300 hover:translate-x-1 hover:text-[#E8E085]"
              >
                {room.name}
              </a>
            ))}
          </div>
        </div>

        {/* CONTACT INFORMATION */}

        <div>
          <h3 className="mb-7 text-[28px] font-medium text-[#E8E085]">
            Contact Us
          </h3>

          <div className="space-y-6">
            <a
              href="/contact/"
              className="flex items-start gap-4 text-[15px] font-light leading-7 text-white/75 transition-colors hover:text-white"
            >
              <MapPin
                size={20}
                strokeWidth={1.5}
                className="mt-1 shrink-0 text-[#E8E085]"
              />

              {contact.address || contact.location}
            </a>

            {contact.phone && (
              <a
                href={`tel:${contact.phone.replace(/\s/g, "")}`}
                className="flex items-center gap-4 text-[15px] text-white/75 transition-colors hover:text-white"
              >
                <Phone
                  size={19}
                  strokeWidth={1.5}
                  className="shrink-0 text-[#E8E085]"
                />

                {contact.phone}
              </a>
            )}

            {contact.email && (
              <a
                href={`mailto:${contact.email}`}
                className="flex items-start gap-4 break-all text-[15px] text-white/75 transition-colors hover:text-white"
              >
                <Mail
                  size={19}
                  strokeWidth={1.5}
                  className="mt-1 shrink-0 text-[#E8E085]"
                />

                {contact.email}
              </a>
            )}
          </div>
        </div>
      </div>

      {/* COPYRIGHT */}

      <div className="relative border-t border-white/15">
        <div className="mx-auto flex w-[90%] max-w-[1450px] flex-col items-center justify-between gap-4 py-7 text-center md:flex-row">

          <p className="text-[13px] font-light text-white/60">
            © {year} La Plume Hotel.
            All rights reserved.
          </p>

          <p className="text-[11px] uppercase tracking-[3px] text-[#E8E085]">
            Kigali · Rwanda
          </p>
        </div>
      </div>
    </footer>
  );
}
