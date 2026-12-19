"use client";

import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Expand } from "lucide-react";
import gallery from "@/content/gallery.json";
import PhotoViewer from "./PhotoViewer";

const all = "All Photos";
const categories = [all, ...new Set(gallery.map(photo => photo.category))];

export default function PhotoCollection() {
  const [category, setCategory] = useState(all);
  const [selected, setSelected] = useState<number | null>(null);
  const reduced = useReducedMotion();
  const photos = category === all ? gallery : gallery.filter(photo => photo.category === category);

  return (
    <>
      <div className="my-10 flex flex-wrap items-center justify-between gap-4 border-y border-gold/40 py-3">
        <div role="group" aria-label="Filter photos" className="grid w-full grid-cols-2 gap-x-3 gap-y-1 sm:flex sm:w-auto sm:gap-7">
          {categories.map(label => (
            <button
              key={label}
              type="button"
              aria-pressed={category === label}
              onClick={() => setCategory(label)}
              className="min-h-11 border-b-2 border-transparent text-sm tracking-wide transition-colors hover:border-gold/50 aria-pressed:border-gold aria-pressed:font-medium aria-pressed:text-[#796748] sm:text-base"
            >
              {label}
            </button>
          ))}
        </div>
        <span role="status" className="text-xs uppercase tracking-[.15em] text-[#796748]">
          {photos.length} {photos.length === 1 ? "photo" : "photos"}
        </span>
      </div>
      <div className="grid gap-x-6 gap-y-10 md:grid-cols-6 lg:gap-y-14">
        {photos.map((photo, index) => {
          const wide = index < 2;
          const span = photos.length === 1
            ? "md:col-span-4 md:col-start-2"
            : wide ? "md:col-span-3" : "md:col-span-2";
          return (
            <motion.button
              key={photo.id}
              type="button"
              aria-label={`Enlarge ${photo.title}`}
              aria-haspopup="dialog"
              initial={false}
              animate={{ opacity: reduced ? 1 : [0.85, 1] }}
              transition={{ duration: reduced ? 0 : 0.4 }}
              onClick={() => setSelected(index)}
              className={`group min-w-0 text-left ${span}`}
            >
              <span className={`relative block overflow-hidden bg-[#EDEAE4] ${wide ? "aspect-[4/3]" : "aspect-square"}`}>
                <img src={photo.image} alt={photo.alt} loading="lazy"
                  className="size-full object-cover transition-transform duration-1000 motion-safe:group-hover:scale-105" />
                <span className="absolute right-4 bottom-4 grid size-11 place-items-center bg-[#061F33]/75 text-white transition-colors group-hover:bg-white group-hover:text-primary">
                  <Expand size={19} strokeWidth={1.5} />
                </span>
              </span>
              <span className="mt-5 flex items-center gap-3 text-[10px] font-medium uppercase tracking-[.2em] text-[#796748] before:h-px before:w-9 before:bg-gold">
                {photo.category}
              </span>
              <span className="mt-2 block text-[clamp(1.6rem,2.4vw,2.5rem)] leading-tight font-medium [font-family:'Cormorant_Garamond',Georgia,serif]">
                {photo.title}
              </span>
            </motion.button>
          );
        })}
      </div>
      <PhotoViewer photos={photos} selected={selected} setSelected={setSelected} />
    </>
  );
}
