"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  ArrowDown,
  MapPin,
  Pause,
  Play,
} from "lucide-react";

const slides = [
  {
    image: "/images/hero/hero1.jpg",
    title: "360 View",
    subtitle: "Apartment",
  },
  {
    image: "/images/hero/hero2.jpg",
    title: "A Place to",
    subtitle: "Feel at Home",
  },
  {
    image: "/images/hero/hero3.jpg",
    title: "Your Stay",
    subtitle: "In Kigali",
  },
];

export default function HeroSection() {
  const [current, setCurrent] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setPaused(true);
    }
  }, []);

  useEffect(() => {
    if (paused) return;

    const timer = setInterval(() => {
      setCurrent((previous) => (previous + 1) % slides.length);
    }, 6000);

    return () => clearInterval(timer);
  }, [paused, current]);

  const nextSlide = () => {
    setCurrent((previous) => (previous + 1) % slides.length);
  };

  const previousSlide = () => {
    setCurrent(
      (previous) => (previous - 1 + slides.length) % slides.length
    );
  };

  return (
    <section
      id="home"
      className="relative isolate flex min-h-[100svh] items-center overflow-hidden bg-primary text-white"
    >
      <div className="absolute inset-0 -z-20">
        {slides.map((slide, index) => (
          <div
            key={slide.image}
            className="absolute inset-0 overflow-hidden transition-opacity duration-[1800ms]"
            style={{
              opacity: current === index ? 1 : 0,
            }}
          >
            <img
              src={slide.image}
              alt=""
              className="h-full w-full object-cover"
              style={{
                transform:
                  current === index && !paused
                    ? "scale(1.09)"
                    : "scale(1)",
                transition: "transform 8500ms ease-out",
              }}
            />
          </div>
        ))}
      </div>

      <div className="absolute inset-0 -z-10 bg-gradient-to-r from-black/65 via-black/35 to-black/15" />

      <div className="absolute inset-0 -z-10 bg-gradient-to-t from-black/60 via-transparent to-black/35" />

      <div className="mx-auto w-[86%] max-w-[1400px] pb-36 pt-40">

        <motion.div
          initial={{ opacity: 0, y: 25 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="mb-7 flex items-center gap-4"
        >
          <span className="h-px w-12 bg-[#d4c2a4]" />

          <MapPin size={15} className="text-[#d4c2a4]" />

          <span className="text-[10px] font-medium uppercase tracking-[3px] md:text-xs md:tracking-[5px]">
            Kabeza, Kigali, Rwanda
          </span>
        </motion.div>

        <AnimatePresence mode="wait">
          <motion.div
            key={current}
            initial={{ opacity: 0, y: 35 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.7 }}
          >
            <h1 className="text-[clamp(54px,8.5vw,142px)] font-medium leading-[0.95] tracking-[-2px]">
              {slides[current].title}

              <span className="mt-2 block italic text-[#e5d4b8]">
                {slides[current].subtitle}
              </span>
            </h1>
          </motion.div>
        </AnimatePresence>

        <p className="mt-8 max-w-[510px] text-base font-light leading-8 tracking-wide text-white/90 md:text-lg">
          Welcome to 360 View Apartment in Kabeza.
          Discover your next stay in Kigali.
        </p>

        <div className="mt-10 flex flex-wrap items-center gap-4">
          <a
            href="/apartments/"
            className="group flex items-center gap-5 bg-white px-7 py-4 text-xs font-medium uppercase tracking-[2px] text-primary transition-all duration-300 hover:bg-gold hover:text-white"
          >
            Explore Apartments

            <ArrowRight
              size={17}
              className="transition-transform duration-300 group-hover:translate-x-1"
            />
          </a>

          <a
            href="/contact/"
            className="flex items-center gap-4 border border-white/70 px-7 py-4 text-xs font-medium uppercase tracking-[2px] transition-all duration-300 hover:bg-white hover:text-primary"
          >
            Book Your Stay
          </a>
        </div>
      </div>

      <div className="absolute inset-x-0 bottom-8 mx-auto flex w-[86%] max-w-[1400px] items-center justify-between md:bottom-12">

        <div className="flex items-center gap-3">

          <button
            onClick={previousSlide}
            aria-label="Previous slide"
            className="flex h-11 w-11 items-center justify-center rounded-full border border-white/50 transition-all hover:bg-white hover:text-primary"
          >
            <ArrowLeft size={19} />
          </button>

          <button
            onClick={() => setPaused(!paused)}
            aria-label={paused ? "Play slideshow" : "Pause slideshow"}
            className="flex h-11 w-11 items-center justify-center rounded-full border border-white/50 transition-all hover:bg-white hover:text-primary"
          >
            {paused ? <Play size={15} /> : <Pause size={15} />}
          </button>

          <button
            onClick={nextSlide}
            aria-label="Next slide"
            className="flex h-11 w-11 items-center justify-center rounded-full border border-white/50 transition-all hover:bg-white hover:text-primary"
          >
            <ArrowRight size={19} />
          </button>

          <div className="ml-4 hidden items-center gap-4 sm:flex">
            <span className="text-sm">
              0{current + 1}
            </span>

            <div className="h-[1px] w-28 overflow-hidden bg-white/30">
              <div
                className="h-full bg-white transition-all duration-700"
                style={{
                  width: `${((current + 1) / slides.length) * 100}%`,
                }}
              />
            </div>

            <span className="text-sm text-white/60">
              0{slides.length}
            </span>
          </div>

        </div>

        <a
          href="#about"
          className="flex items-center gap-3 text-[10px] uppercase tracking-[3px]"
        >
          <span className="hidden md:block">Scroll Down</span>

          <ArrowDown size={20} className="animate-bounce" />
        </a>
      </div>

      <span className="absolute bottom-2 right-[7%] text-[10px] text-white/70">
        Sample photography
      </span>
    </section>
  );
}
