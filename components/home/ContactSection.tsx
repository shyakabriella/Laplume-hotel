"use client";

import { motion } from "framer-motion";
import {
  MapPin,
  Phone,
  Mail,
  MessageCircle,
  ArrowUpRight,
  Navigation,
} from "lucide-react";

import contact from "@/content/contact.json";

export default function ContactSection({ standalone = false }: { standalone?: boolean }) {
  const whatsapp = contact.whatsapp.replace(/\D/g, "");

  const message = encodeURIComponent(
    "Hello La Plume Hotel, I would like to inquire about room availability and prices."
  );

  const query = encodeURIComponent(contact.address || contact.location);
  const mapLink =
    contact.googleMaps ||
    `https://www.google.com/maps/search/?api=1&query=${query}`;

  const mapEmbed =
    contact.mapEmbed ||
    `https://maps.google.com/maps?q=${query}&z=14&output=embed`;

  return (
    <section
      id="contact"
      className="relative overflow-hidden bg-white py-20 lg:py-32"
    >
      <div className="mx-auto grid w-[90%] max-w-[1400px] items-center gap-16 lg:grid-cols-2 lg:gap-24">

        {/* CONTACT INFORMATION */}

        <motion.div
          initial={standalone ? false : { opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
        >
          <div className="mb-6 flex items-center gap-4">
            <span className="h-px w-12 bg-[#363199]" />

            <span className="text-[11px] font-medium uppercase tracking-[4px] text-[#363199]">
              Location &amp; Contact
            </span>
          </div>

          <h2 className="mb-7 text-[48px] font-medium leading-[1.05] text-[#030164] md:text-6xl lg:text-[76px]">
            Find Us in
            <span className="block italic text-[#363199]">
              Kigali
            </span>
          </h2>

          <p className="mb-10 max-w-[520px] text-[17px] font-light leading-8 text-[#606060]">
            {standalone
              ? "Planning a visit? Use the map for directions to the hotel."
              : "Planning a stay in Kigali? Get in touch with La Plume Hotel for availability, reservations and directions."}
          </p>

          <div className="border-t border-gray-200">

            {/* ADDRESS */}

            <a
              href={mapLink}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex items-center gap-5 border-b border-gray-200 py-6"
            >
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full border border-[#363199]/40 text-[#363199] transition-all duration-300 group-hover:bg-[#363199] group-hover:text-white">
                <MapPin size={23} strokeWidth={1.5} />
              </div>

              <div className="flex-1">
                <p className="mb-1 text-[10px] uppercase tracking-[3px] text-[#363199]">
                  Our Location
                </p>

                <p className="text-base font-medium text-[#030164]">
                  {contact.address || contact.location}
                </p>
              </div>

              <ArrowUpRight
                size={20}
                className="text-[#363199]"
              />
            </a>

            {/* TELEPHONE */}

            {contact.phone && (
              <a
                href={`tel:${contact.phone.replace(/\s/g, "")}`}
                className="group flex items-center gap-5 border-b border-gray-200 py-6"
              >
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full border border-[#363199]/40 text-[#363199] transition-all group-hover:bg-[#363199] group-hover:text-white">
                  <Phone size={22} strokeWidth={1.5} />
                </div>

                <div>
                  <p className="mb-1 text-[10px] uppercase tracking-[3px] text-[#363199]">
                    Telephone
                  </p>

                  <p className="text-base font-medium text-[#030164]">
                    {contact.phone}
                  </p>
                </div>
              </a>
            )}

            {/* EMAIL */}

            {contact.email && (
              <a
                href={`mailto:${contact.email}`}
                className="group flex items-center gap-5 border-b border-gray-200 py-6"
              >
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full border border-[#363199]/40 text-[#363199] transition-all group-hover:bg-[#363199] group-hover:text-white">
                  <Mail size={22} strokeWidth={1.5} />
                </div>

                <div className="min-w-0">
                  <p className="mb-1 text-[10px] uppercase tracking-[3px] text-[#363199]">
                    Email Address
                  </p>

                  <p className="break-words text-base font-medium text-[#030164]">
                    {contact.email}
                  </p>
                </div>
              </a>
            )}

          </div>

          {/* CONTACT BUTTONS */}

          <div className="mt-10 flex flex-wrap gap-4">
            <a
              href={standalone ? "#enquiry" : "/contact/"}
              className="inline-flex items-center gap-3 bg-primary px-6 py-5 text-xs uppercase tracking-[2px] text-white transition-colors hover:bg-[#030164]"
            >
              {standalone ? "Plan an Enquiry" : "Contact Us"}
              <ArrowUpRight size={18} />
            </a>
            {whatsapp && (
              <a
                href={`https://wa.me/${whatsapp}?text=${message}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-3 bg-[#030164] px-7 py-5 text-xs uppercase tracking-[2px] text-white transition-all hover:bg-[#363199]"
              >
                <MessageCircle size={19} />
                WhatsApp
              </a>
            )}

            {contact.bookingUrl && (
              <a
                href={contact.bookingUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-3 bg-[#030164] px-7 py-5 text-xs uppercase tracking-[2px] text-white transition-all hover:bg-[#363199]"
              >
                Book Online
                <ArrowUpRight size={19} />
              </a>
            )}

            <a
              href={mapLink}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-3 border border-[#363199] px-7 py-5 text-xs uppercase tracking-[2px] text-[#030164] transition-all hover:bg-[#363199] hover:text-white"
            >
              <Navigation size={17} />

              {contact.googleMaps
                ? "Get Directions"
                : "Get directions"}
            </a>
          </div>

          <p className="my-5 leading-7">The hotel is near {contact.landmarks}. The main hub is at {contact.hub}.</p>
          {!contact.bookingUrl &&
            !contact.phone &&
            !contact.email &&
            !whatsapp && (
              <p className="mt-6 text-sm text-gray-500">
                Reservation contact details coming soon.
              </p>
            )}
        </motion.div>

        {/* GOOGLE MAPS */}

        <motion.div
          initial={standalone ? false : { opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.9, delay: 0.15 }}
          className="relative"
        >
          <div className="absolute -right-4 -top-4 h-full w-full border border-[#363199]/50" />

          <div className="relative h-[420px] overflow-hidden bg-[#F1EFE9] lg:h-[600px]">
            <iframe
              title={contact.mapEmbed ? contact.name : "La Plume Hotel location"}
              src={mapEmbed}
              width="100%"
              height="100%"
              loading="lazy"
              allowFullScreen
              referrerPolicy="no-referrer-when-downgrade"
              className="h-full w-full border-0"
            />
          </div>

          <div className="relative mx-4 -mt-16 flex items-center justify-between gap-4 bg-[#030164] p-4 text-white md:mx-8 md:p-6">
            <div>
              <p className="mb-2 text-[10px] uppercase tracking-[3px] text-[#E8E085]">
                {contact.mapEmbed
                  ? "La Plume Hotel"
                  : "Neighborhood Map"}
              </p>

              <h3 className="text-2xl font-medium md:text-3xl">
                {contact.address}
              </h3>
            </div>

            <a
              href={mapLink}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Open Google Maps"
              className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-white/40 transition-all hover:bg-white hover:text-[#030164]"
            >
              <ArrowUpRight size={24} />
            </a>
          </div>
        </motion.div>

      </div>
    </section>
  );
}
