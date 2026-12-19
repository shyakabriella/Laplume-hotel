"use client";

import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowRight, BedDouble } from "lucide-react";
import { apartmentHref } from "@/lib/navigation";
import apartments from "@/content/apartments.json";
import { Action, Reveal } from "./Motion";

export default function ApartmentCollection() {
  const [selected, setSelected] = useState(apartments[0]);
  const reduced = useReducedMotion();

  return (
    <section className="wrap">
      <Reveal>
        <p className="eyebrow">Our Collection</p>
        <h2>Find Your <em>Perfect Space</em></h2>
      </Reveal>
      <div className="mt-9 grid gap-6 lg:mt-14 lg:grid-cols-[36%_1fr] lg:gap-x-[6%]">
        <select
          aria-label="Apartment category"
          value={selected.id}
          onChange={(event) => setSelected(apartments[event.target.selectedIndex])}
          className="w-full min-w-0 border border-gold bg-white p-4 lg:hidden"
        >
          {apartments.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
        </select>
        <div role="group" aria-label="Apartment category" className="hidden border-t border-gold/40 lg:block">
          {apartments.map((item) => (
            <button
              key={item.id}
              type="button"
              aria-pressed={item.id === selected.id}
              onClick={() => setSelected(item)}
              className="group flex w-full items-center justify-between gap-3 border-b border-gold/40 py-5 text-left text-primary/75 transition-colors hover:text-primary aria-pressed:border-gold aria-pressed:text-[#796748]"
            >
              <span className="text-[clamp(1.25rem,1.8vw,1.875rem)] leading-tight group-aria-pressed:italic" style={{ fontFamily: '"Cormorant Garamond", Georgia, serif' }}>
                {item.name}
              </span>
              <ArrowRight className="shrink-0 opacity-0 transition-opacity group-hover:opacity-60 group-aria-pressed:opacity-100" strokeWidth={1.3} />
            </button>
          ))}
        </div>
        <div className="relative aspect-[4/3] overflow-hidden bg-[var(--paper)] sm:aspect-video lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:aspect-auto">
          <AnimatePresence initial={false}>
            <motion.img
              key={selected.id}
              src={selected.images[0]}
              alt={`Sample interior for the ${selected.name}`}
              loading="lazy"
              initial={{ opacity: 0, scale: reduced ? 1 : 1.025 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: reduced ? 0 : 0.5 }}
              className="absolute inset-0 size-full object-cover"
            />
          </AnimatePresence>
          <small className="absolute right-0 bottom-0 bg-[#061F33]/80 px-3 py-2 text-xs text-white">Sample photography</small>
        </div>
        <div>
          <div aria-live="polite" aria-atomic="true">
            <motion.div key={selected.id} initial={{ opacity: 0.8 }} animate={{ opacity: 1 }} transition={{ duration: reduced ? 0 : 0.4 }}>
              <p className="mb-3 flex items-center gap-3 text-sm font-medium">
                <BedDouble strokeWidth={1.4} />
                {selected.bedrooms} {selected.bedrooms === 1 ? "Bedroom" : "Bedrooms"}
              </p>
              <p className="copy min-h-[5.55em]">{selected.description}</p>
            </motion.div>
          </div>
          <div className="mt-5">
            <Action href={apartmentHref(selected.name)}>Explore Apartment</Action>
          </div>
        </div>
      </div>
    </section>
  );
}
