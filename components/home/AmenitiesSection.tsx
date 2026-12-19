"use client";

import { motion } from "framer-motion";

import { ArrowUpRight } from "lucide-react";
import { usePublishedAmenities, publishedIcon as amenityIcon } from "@/components/amenities/PublishedAmenities";

export default function AmenitiesSection() {
  const items = usePublishedAmenities();
  const featured = items.filter(item => item.featured);
  const availableAmenities = featured.length ? featured : items;
  return (
    <section
      id="amenities"
      className="relative isolate overflow-hidden py-24 text-white lg:py-36"
    >
      {/* Background image */}

      <div
        className="absolute inset-0 -z-30 bg-cover bg-center lg:bg-fixed"
        style={{
          backgroundImage:
            "url('/images/hero/hero2.jpg')",
        }}
      />

      {/* Navy overlay */}

      <div className="absolute inset-0 -z-20 bg-[#061F33]/90" />

      {/* Decorative background */}

      <div className="pointer-events-none absolute -right-16 -top-24 -z-10 select-none">
        <span
          className="text-[260px] leading-none text-white/[0.035] lg:text-[480px]"
          style={{
            fontFamily: "Cormorant Garamond, serif",
          }}
        >
          360°
        </span>
      </div>

      <div className="mx-auto w-[90%] max-w-[1400px]">

        {/* Section heading */}

        <motion.div
          initial={{ opacity: 0, y: 35 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="mx-auto mb-16 max-w-[800px] text-center"
        >
          <div className="mb-6 flex items-center justify-center gap-5">
            <span className="h-px w-12 bg-[#C6AF87]" />

            <span className="text-[11px] uppercase tracking-[4px] text-[#D5BF98]">
              360 View Apartment
            </span>

            <span className="h-px w-12 bg-[#C6AF87]" />
          </div>

          <h2 className="text-[46px] font-medium leading-[1.1] md:text-6xl lg:text-[76px]">
            Facilities &amp;{" "}
            <span className="italic text-[#D5BF98]">
              Amenities
            </span>
          </h2>

          <p className="mx-auto mt-7 max-w-[620px] text-base font-light leading-8 text-white/75 lg:text-lg">
            Find out which amenities are included with your preferred apartment in Kabeza, Kigali.
          </p>
        </motion.div>

        {/* Amenities grid */}

        {availableAmenities.length > 0 ? (
          <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4 lg:gap-6">
            {availableAmenities.map((item, index) => {
              const Icon = amenityIcon(item.icon);

              return (
                <motion.div
                  key={item.name}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{
                    once: true,
                    amount: 0.15,
                  }}
                  transition={{
                    duration: 0.6,
                    delay: (index % 4) * 0.1,
                  }}
                  className="group relative flex min-h-[170px] flex-col items-center justify-center overflow-hidden border border-white/20 bg-white/[0.025] px-3 py-8 text-center backdrop-blur-sm transition-all duration-500 hover:border-[#C6AF87] hover:bg-[#99886C] lg:min-h-[220px]"
                >
                  <div className="mb-6 transition-transform duration-500 group-hover:-translate-y-2">
                    <Icon
                      size={43}
                      strokeWidth={1.2}
                      className="text-[#D5BF98] transition-colors duration-500 group-hover:text-white"
                    />
                  </div>

                  <h3
                    className="text-[13px] font-medium tracking-wide text-white sm:text-base lg:text-lg"
                    style={{
                      fontFamily: "Jost, sans-serif",
                    }}
                  >
                    {item.name}
                    {item.charge && <small className="block">{item.charge}</small>}
                  </h3>

                  <span className="absolute bottom-0 left-1/2 h-[2px] w-0 -translate-x-1/2 bg-white transition-all duration-500 group-hover:w-20" />
                </motion.div>
              );
            })}
          </div>
        ) : (
          <div className="mx-auto max-w-2xl border border-white/20 bg-white/5 px-8 py-10 text-center">
            <h3 className="text-3xl text-[#D5BF98]">
              Planning Your Stay?
            </h3>

            <p className="mt-4 font-light leading-7 text-white/80">
              Please inquire about the facilities and
              amenities available for your preferred
              apartment.
            </p>
          </div>
        )}

        {/* Reservation button */}

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
          className="mt-16 flex flex-wrap justify-center gap-4"
        >
          <a
            href="/amenities/"
            className="inline-flex items-center gap-5 bg-[#D5BF98] px-7 py-5 text-[11px] font-medium uppercase tracking-[2px] text-[#061F33] transition-colors hover:bg-white"
          >
            View Amenities <ArrowUpRight size={19} strokeWidth={1.5} />
          </a>
          <a
            href="/apartments/"
            className="group inline-flex items-center gap-6 border border-[#D5BF98] px-6 py-5 text-[11px] font-medium uppercase tracking-[3px] text-[#D5BF98] transition-all duration-500 hover:bg-[#D5BF98] hover:text-[#0B3553]"
          >
            Explore Apartments

            <ArrowUpRight
              size={19}
              strokeWidth={1.5}
              className="transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1"
            />
          </a>
        </motion.div>

        <p className="mt-8 text-center text-[10px] text-white/50">
          Sample background photography
        </p>
      </div>
    </section>
  );
}
