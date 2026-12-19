"use client";

import { useEffect, useRef, type Dispatch, type SetStateAction } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { ArrowLeft, ArrowRight, X } from "lucide-react";
import type gallery from "@/content/gallery.json";

type ViewerProps = {
  photos: typeof gallery;
  selected: number | null;
  setSelected: Dispatch<SetStateAction<number | null>>;
};

export default function PhotoViewer({ photos, selected, setSelected }: ViewerProps) {
  const reduced = useReducedMotion();
  const dialog = useRef<HTMLDialogElement>(null);
  const touchStart = useRef<number | null>(null);

  const count = photos.length;
  const isOpen = selected !== null;

  function nextImage() {
    setSelected((previous) =>
      previous === null ? null : (previous + 1) % count
    );
  }

  function previousImage() {
    setSelected((previous) =>
      previous === null
        ? null
        : (previous - 1 + count) % count
    );
  }

  useEffect(() => {
    if (!isOpen) return;

    const modal = dialog.current;
    const oldOverflow = document.body.style.overflow;

    modal?.showModal();
    document.body.style.overflow = "hidden";

    function handleKeyboard(event: KeyboardEvent) {
      if (event.key === "ArrowRight") {
        setSelected((value) =>
          value === null ? null : (value + 1) % count
        );
      }

      if (event.key === "ArrowLeft") {
        setSelected((value) =>
          value === null ? null : (value - 1 + count) % count
        );
      }
    }

    window.addEventListener("keydown", handleKeyboard);

    return () => {
      modal?.close();
      document.body.style.overflow = oldOverflow;
      window.removeEventListener("keydown", handleKeyboard);
    };
  }, [isOpen, count, setSelected]);

  useEffect(() => {
    if (selected !== null) {
      dialog.current?.querySelector('[aria-pressed="true"]')?.scrollIntoView({
        block: "nearest", inline: "nearest", behavior: "instant",
      });
    }
  }, [selected]);

  return (
    <dialog
      ref={dialog}
      aria-label="Apartment photo gallery"
      onCancel={(event) => {
        event.preventDefault();
        setSelected(null);
      }}
      className="fixed inset-0 m-0 h-[100dvh] max-h-none w-screen max-w-none overflow-hidden border-0 bg-[#031522] p-0 text-white backdrop:bg-black/95"
    >
      {selected !== null && photos[selected] && (
        <div className="flex h-full flex-col">

          {/* TOP BAR */}

          <div className="flex items-center justify-between px-5 py-3 md:px-12 md:py-5 [@media(max-height:500px)]:py-1">
            <div>
              <p className="text-[10px] uppercase tracking-[3px] text-[#D5BF98]">
                360 View Apartment
              </p>

              <p className="mt-1 text-xs text-white/60">
                Sample photography
              </p>
            </div>

            <button
              type="button"
              aria-label="Close gallery"
              onClick={() => setSelected(null)}
              className="flex h-12 w-12 items-center justify-center rounded-full border border-white/30 transition-all hover:bg-white hover:text-[#0B3553]"
            >
              <X size={25} strokeWidth={1.5} />
            </button>
          </div>

          {/* FULL IMAGE */}

          <div
            className="relative flex min-h-0 flex-1 touch-pan-y items-center justify-center px-3 md:px-24"
            onTouchStart={(event) => {
              touchStart.current =
                event.touches[0].clientX;
            }}
            onTouchEnd={(event) => {
              if (touchStart.current === null) return;

              const distance =
                touchStart.current -
                event.changedTouches[0].clientX;

              if (distance > 55) nextImage();
              if (distance < -55) previousImage();

              touchStart.current = null;
            }}
          >
            <AnimatePresence mode="wait">
              <motion.img
                key={photos[selected].id}
                src={photos[selected].image}
                alt={photos[selected].alt}
                initial={{ opacity: 0, scale: 0.97 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: reduced ? 0 : 0.3 }}
                className="h-full w-full object-contain"
              />
            </AnimatePresence>

            {count > 1 && (
              <>
                <button
                  type="button"
                  onClick={previousImage}
                  aria-label="Previous photo"
                  className="absolute left-4 flex h-11 w-11 items-center justify-center rounded-full border border-white/40 bg-black/30 transition-all hover:bg-white hover:text-[#0B3553] md:left-8 md:h-14 md:w-14"
                >
                  <ArrowLeft size={23} />
                </button>

                <button
                  type="button"
                  onClick={nextImage}
                  aria-label="Next photo"
                  className="absolute right-4 flex h-11 w-11 items-center justify-center rounded-full border border-white/40 bg-black/30 transition-all hover:bg-white hover:text-[#0B3553] md:right-8 md:h-14 md:w-14"
                >
                  <ArrowRight size={23} />
                </button>
              </>
            )}
          </div>

          {/* IMAGE INFORMATION */}

          <div className="flex items-center justify-between gap-3 px-4 py-4 md:px-12 [@media(max-height:500px)]:py-1">
            <div aria-live="polite">
              <p className="mb-1 text-[10px] uppercase tracking-[3px] text-[#D5BF98]">
                {photos[selected].category}
              </p>

              <h3 className="text-xl md:text-3xl">
                {photos[selected].title}
              </h3>
            </div>

            <div className="flex items-center gap-3">
              <span className="text-lg">
                {String(selected + 1).padStart(2, "0")}
              </span>

              <span className="h-px w-5 bg-[#99886C] md:w-20" />

              <span className="text-sm text-white/60">
                {String(count).padStart(2, "0")}
              </span>
            </div>
          </div>

          {/* THUMBNAIL NAVIGATION */}

          <div className="flex [@media(max-height:500px)]:hidden justify-center-safe gap-3 overflow-x-auto px-5 pb-7">
            {photos.map((photo, index) => (
              <button
                key={photo.id}
                type="button"
                aria-label={`Show ${photo.title}`}
                aria-pressed={selected === index}
                onClick={() => setSelected(index)}
                className={`h-12 w-16 shrink-0 overflow-hidden border-2 transition-all md:h-16 md:w-24 ${
                  selected === index
                    ? "border-[#D5BF98] opacity-100"
                    : "border-transparent opacity-40 hover:opacity-100"
                }`}
              >
                <img
                  src={photo.image}
                  alt=""
                  className="h-full w-full object-cover"
                />
              </button>
            ))}
          </div>
        </div>
      )}
    </dialog>
  );
}
