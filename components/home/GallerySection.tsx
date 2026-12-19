"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowRight,
  Expand,
} from "lucide-react";

import Link from "next/link";
import PhotoViewer from "@/components/gallery/PhotoViewer";
import gallery from "@/content/gallery.json";

const categories = [
  "All Photos",
  ...Array.from(new Set(gallery.map((item) => item.category))),
];

export default function GallerySection() {
  const [category, setCategory] = useState("All Photos");
  const [selected, setSelected] = useState<number | null>(null);

  const photos =
    category === "All Photos"
      ? gallery
      : gallery.filter((item) => item.category === category);

  return (
    <section
      id="gallery"
      className="relative overflow-hidden bg-[#FAF9F6] py-20 lg:py-32"
    >
      <div className="mx-auto w-[90%] max-w-[1450px]">

        {/* GALLERY HEADING */}

        <motion.div
          initial={{ opacity: 0, y: 35 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="mb-12 text-center"
        >
          <div className="mb-6 flex items-center justify-center gap-4">
            <span className="h-px w-12 bg-[#99886C]" />

            <span className="text-[11px] font-medium uppercase tracking-[4px] text-[#99886C]">
              Photo Gallery
            </span>

            <span className="h-px w-12 bg-[#99886C]" />
          </div>

          <h2 className="text-[46px] font-medium leading-[1.05] text-[#0B3553] md:text-6xl lg:text-[76px]">
            A Glimpse{" "}
            <span className="italic text-[#99886C]">
              Inside
            </span>
          </h2>

          <p className="mx-auto mt-6 max-w-xl text-base font-light leading-8 text-[#606060]">
            Explore the living spaces, bedrooms and interior
            details of apartment living.
          </p>

          <p className="mt-3 text-xs text-[#76664F]">
            Sample photography
          </p>
        </motion.div>

        {/* CATEGORY FILTERS */}

        <div className="mb-12 flex flex-wrap items-center justify-center gap-3 md:gap-5">
          {categories.map((item) => (
            <button
              key={item}
              type="button"
              aria-pressed={category === item}
              onClick={() => setCategory(item)}
              className={`border px-5 py-3 text-[11px] font-medium uppercase tracking-[1.5px] transition-all duration-300 md:px-8 md:py-4 ${
                category === item
                  ? "border-[#0B3553] bg-[#0B3553] text-white"
                  : "border-[#99886C]/40 bg-transparent text-[#0B3553] hover:border-[#99886C] hover:bg-[#99886C] hover:text-white"
              }`}
            >
              {item}
            </button>
          ))}
        </div>

        {/* ASYMMETRIC IMAGE GRID */}

        <motion.div
          layout
          className="grid auto-rows-[170px] grid-cols-2 gap-3 sm:auto-rows-[230px] md:gap-5 lg:auto-rows-[280px] lg:grid-cols-4"
        >
          <AnimatePresence mode="popLayout">
            {photos.map((photo, index) => (
              <motion.button
                layout
                type="button"
                key={photo.id}
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{
                  duration: 0.45,
                  delay: index * 0.05,
                }}
                onClick={() => setSelected(index)}
                aria-label={`Open ${photo.title}`}
                className={`group relative overflow-hidden bg-[#EDEAE4] text-left ${
                  index === 0 && photos.length >= 5
                    ? "col-span-2 row-span-2"
                    : photos.length <= 2
                      ? "col-span-2 row-span-2"
                      : "col-span-1 row-span-1"
                }`}
              >
                <img
                  src={photo.image}
                  alt={photo.alt}
                  loading="lazy"
                  className="absolute inset-0 h-full w-full object-cover transition-transform duration-[1200ms] ease-out group-hover:scale-110"
                />

                <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-transparent opacity-80 transition-opacity duration-500 group-hover:opacity-100" />

                <div className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full border border-white/70 bg-black/10 text-white backdrop-blur-sm transition-all duration-500 group-hover:bg-white group-hover:text-[#0B3553]">
                  <Expand size={17} strokeWidth={1.5} />
                </div>

                <div className="absolute inset-x-0 bottom-0 p-4 text-white md:p-7">
                  <span className="mb-2 hidden text-[10px] uppercase tracking-[3px] text-[#E4D2B2] sm:block">
                    {photo.category}
                  </span>

                  <span
                    className={`block font-medium leading-tight ${
                      index === 0 && photos.length >= 5
                        ? "text-3xl md:text-5xl"
                        : "text-xl md:text-3xl"
                    }`}
                    style={{
                      fontFamily: "Cormorant Garamond, serif",
                    }}
                  >
                    {photo.title}
                  </span>
                </div>
              </motion.button>
            ))}
          </AnimatePresence>
        </motion.div>

        {/* GALLERY FOOTER */}

        <div className="mt-8 flex flex-wrap items-center justify-between gap-5 border-t border-[#99886C]/25 pt-6">
          <span className="text-[11px] uppercase tracking-[2px] text-[#99886C]">
            {String(photos.length).padStart(2, "0")} {photos.length === 1 ? "Photo" : "Photos"}
          </span>

          <Link href="/gallery/" className="text-sm underline decoration-gold underline-offset-4 hover:text-[#796748]">
            View Full Gallery
          </Link>

          <button
            type="button"
            onClick={() => setSelected(0)}
            disabled={!photos.length}
            className="group flex items-center gap-4 text-xs font-medium uppercase tracking-[2px] text-[#0B3553] transition-colors hover:text-[#99886C]"
          >
            Open Gallery

            <ArrowRight
              size={18}
              className="transition-transform group-hover:translate-x-1"
            />
          </button>
        </div>
      </div>

      <PhotoViewer photos={photos} selected={selected} setSelected={setSelected} />
    </section>
  );
}
