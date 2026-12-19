"use client";

import { useEffect, useState } from "react";
import { ArrowUp, MessageCircle } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import contact from "@/content/contact.json";

export default function FloatingActions() {
  const [visible, setVisible] = useState(false);

  const whatsapp = contact.whatsapp.replace(/\D/g, "");

  const message = encodeURIComponent(
    "Hello 360 View Apartment, I would like to know more about your apartments, availability and prices."
  );

  useEffect(() => {
    const handleScroll = () => {
      setVisible(window.scrollY > 500);
    };

    handleScroll();

    window.addEventListener("scroll", handleScroll, {
      passive: true,
    });

    return () =>
      window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <div className="fixed bottom-6 right-5 z-30 flex flex-col items-center gap-4 md:bottom-8 md:right-8">

      <AnimatePresence>
        {visible && (
          <motion.button
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            type="button"
            aria-label="Back to top"
            onClick={() =>
              window.scrollTo({
                top: 0,
                behavior: window.matchMedia(
                  "(prefers-reduced-motion: reduce)"
                ).matches
                  ? "instant"
                  : "smooth",
              })
            }
            className="flex h-12 w-12 items-center justify-center rounded-full border border-white/30 bg-[#0B3553] text-white shadow-lg transition-colors hover:bg-[#99886C]"
          >
            <ArrowUp size={21} strokeWidth={1.7} />
          </motion.button>
        )}
      </AnimatePresence>

      {whatsapp && (
        <motion.a
          initial={{ opacity: 0, scale: 0.6 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
          whileHover={{ scale: 1.08 }}
          href={`https://wa.me/${whatsapp}?text=${message}`}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Chat with us on WhatsApp"
          className="group relative flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-xl md:h-16 md:w-16"
        >
          <span className="absolute inset-0 animate-ping rounded-full bg-[#25D366]/25 motion-reduce:animate-none" />

          <MessageCircle
            size={31}
            strokeWidth={1.8}
            className="relative"
          />

          <span className="pointer-events-none absolute right-[125%] hidden whitespace-nowrap rounded-md bg-white px-5 py-3 text-sm text-[#0B3553] opacity-0 shadow-lg transition-opacity group-hover:opacity-100 md:block">
            Chat with us
          </span>
        </motion.a>
      )}
    </div>
  );
}
