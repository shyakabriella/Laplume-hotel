"use client";

import { motion } from "framer-motion";
import { ArrowUpRight, MapPin } from "lucide-react";

export default function IntroductionSection() {
  return (
    <section
      id="about"
      className="relative overflow-hidden bg-[#FAF9F6] py-20 lg:py-36"
    >
      <div className="mx-auto grid w-[88%] max-w-[1400px] items-center gap-16 lg:grid-cols-2 lg:gap-24">

        {/* PHOTOGRAPHS */}

        <motion.div
          initial={{ opacity: 0, x: -50 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 1 }}
          className="relative min-h-[410px] sm:min-h-[550px] lg:min-h-[650px]"
        >
          <div className="absolute left-4 top-4 h-[78%] w-[80%] border border-[#363199]/50" />

          <div className="group absolute left-0 top-0 h-[80%] w-[82%] overflow-hidden">
            <img
              src="/images/about/about1.jpg"
              alt="Sample hotel lounge"
              loading="lazy"
              className="h-full w-full object-cover transition-transform duration-[1500ms] group-hover:scale-110"
            />
          </div>

          <motion.div
            initial={{ opacity: 0, y: 45 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 1, delay: 0.3 }}
            className="group absolute bottom-0 right-0 h-[54%] w-[55%] overflow-hidden border-[8px] border-[#FAF9F6] shadow-xl lg:border-[12px]"
          >
            <img
              src="/images/about/about2.jpg"
              alt="Sample room interior"
              loading="lazy"
              className="h-full w-full object-cover transition-transform duration-[1500ms] group-hover:scale-110"
            />
          </motion.div>

          <div className="absolute bottom-[5%] left-0 flex flex-col items-start">
            <span
              className="text-6xl font-medium leading-none text-[#030164] lg:text-8xl"
              style={{
                fontFamily: "Cormorant Garamond, serif",
              }}
            >
              La Plume Hotel
            </span>

            <span className="mt-2 text-[10px] uppercase tracking-[3px] text-[#363199]">
              View Room
            </span>
          </div>
        </motion.div>

        {/* INTRODUCTION CONTENT */}

        <motion.div
          initial={{ opacity: 0, y: 45 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 1 }}
          className="relative"
        >
          <div className="mb-7 flex items-center gap-4">
            <span className="h-px w-14 bg-[#363199]" />

            <span className="text-[11px] font-medium uppercase tracking-[4px] text-[#363199]">
              Welcome to La Plume Hotel
            </span>
          </div>

          <h2 className="mb-8 text-[46px] font-medium leading-[1.05] tracking-[-1px] text-[#030164] sm:text-6xl lg:text-[76px]">
            Your Home

            <span className="block italic text-[#363199]">
              Away From Home
            </span>
          </h2>

          <p className="mb-6 text-[17px] font-light leading-[1.9] text-[#555555]">
            Welcome to La Plume Hotel, located in Kigali,
            Kigali. Discover a place to settle in, unwind and
            experience Rwanda's capital at your own pace.
          </p>

          <p className="mb-8 text-[17px] font-light leading-[1.9] text-[#555555]">
            Whether you are visiting Kigali for business,
            exploring the city or spending time with family,
            we look forward to making your stay a memorable one.
          </p>

          <div className="mb-10 flex items-center gap-4 border-y border-[#363199]/25 py-6">
            <div className="flex h-12 w-12 items-center justify-center rounded-full border border-[#363199]/40">
              <MapPin
                size={22}
                strokeWidth={1.4}
                className="text-[#363199]"
              />
            </div>

            <div>
              <p className="mb-1 text-[10px] uppercase tracking-[3px] text-[#363199]">
                Our Location
              </p>

              <p className="text-base font-medium text-[#030164]">
                Kigali, Rwanda
              </p>
            </div>
          </div>

          <a
            href="/rooms/"
            className="group inline-flex items-center gap-6 bg-[#030164] px-8 py-5 text-[12px] font-medium uppercase tracking-[2px] text-white transition-all duration-500 hover:bg-[#363199]"
          >
            Explore Rooms

            <ArrowUpRight
              size={19}
              strokeWidth={1.5}
              className="transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1"
            />
          </a>
        </motion.div>
      </div>

      <p className="mx-auto mt-5 w-[88%] max-w-[1400px] text-xs text-gray-500">
        Sample photography
      </p>
    </section>
  );
}
