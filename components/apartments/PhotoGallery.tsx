"use client";

import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";

export default function PhotoGallery({ images, name }: { images: string[]; name: string }) {
  const [current, setCurrent] = useState(0);
  const reduced = useReducedMotion();
  const change = (step: number) => setCurrent(i => (i + step + images.length) % images.length);

  return (
    <figure aria-label={name} className="min-w-0">
      <div className="relative aspect-[4/3] overflow-hidden bg-primary">
        <motion.img
          key={images[current]}
          src={images[current]}
          alt={`Sample interior for the ${name}, view ${current + 1}`}
          initial={{ opacity: 0.85 }}
          animate={{ opacity: 1 }}
          transition={{ duration: reduced ? 0 : 0.4 }}
          className="size-full object-cover"
        />
        <div className="absolute inset-x-3 top-1/2 flex -translate-y-1/2 justify-between">
          <button type="button" aria-label="Previous photograph" onClick={() => change(-1)} className="grid size-11 place-items-center bg-white/90 hover:bg-white"><ChevronLeft /></button>
          <button type="button" aria-label="Next photograph" onClick={() => change(1)} className="grid size-11 place-items-center bg-white/90 hover:bg-white"><ChevronRight /></button>
        </div>
      </div>
      <figcaption className="mt-3 flex justify-between text-sm text-slate-600">
        Sample photography
        <span aria-live="polite">{current + 1} / {images.length}</span>
      </figcaption>
      <div className="mt-4 flex gap-3">
        {images.map((src, index) => (
          <button type="button" key={src} aria-label={`Show photograph ${index + 1}`}
            aria-pressed={current === index} onClick={() => setCurrent(index)}
            className="aspect-[4/3] w-1/4 max-w-32 opacity-70 hover:opacity-100 aria-pressed:opacity-100 aria-pressed:ring-2 aria-pressed:ring-gold aria-pressed:ring-offset-2">
            <img src={src} alt="" className="size-full object-cover" />
          </button>
        ))}
      </div>
    </figure>
  );
}
