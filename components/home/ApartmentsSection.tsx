"use client";

import { useRef, useState } from "react";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  BedDouble,
  ChevronLeft,
  ChevronRight,
  Plus,
  Minus,
} from "lucide-react";

import { apartmentHref, apartmentSlug } from "@/lib/navigation";
import apartments from "@/content/apartments.json";

type Apartment = (typeof apartments)[number];

function ApartmentCard({
  apartment,
}: {
  apartment: Apartment;
}) {
  const [current, setCurrent] = useState(0);
  const [expanded, setExpanded] = useState(false);

  const previousImage = () => {
    setCurrent(
      (prev) =>
        (prev - 1 + apartment.images.length) %
        apartment.images.length
    );
  };

  const nextImage = () => {
    setCurrent(
      (prev) => (prev + 1) % apartment.images.length
    );
  };

  return (
    <article className="group flex h-full flex-col overflow-hidden border border-[#99886C]/15 bg-white transition-shadow duration-500 hover:shadow-xl">

      {/* APARTMENT IMAGE SLIDER */}

      <div className="relative aspect-[4/3] overflow-hidden bg-[#eeeeee]">

        {apartment.images.map((image, index) => (
          <div
            key={image}
            className={`absolute inset-0 transition-opacity duration-700 ${
              current === index
                ? "opacity-100"
                : "opacity-0"
            }`}
          >
            <img
              src={image}
              alt={`Sample interior for ${apartment.name}`}
              loading="lazy"
              className="h-full w-full object-cover transition-transform duration-[1200ms] group-hover:scale-105"
            />
          </div>
        ))}

        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-black/10" />

        {/* BEDROOM BADGE */}

        <div className="absolute left-5 top-5 flex items-center gap-2 bg-[#0B3553]/90 px-4 py-2.5 text-white backdrop-blur-sm">
          <BedDouble size={17} strokeWidth={1.5} />

          <span className="text-[11px] uppercase tracking-[1.5px]">
            {apartment.bedrooms}{" "}
            {apartment.bedrooms === 1
              ? "Bedroom"
              : "Bedrooms"}
          </span>
        </div>

        {/* IMAGE CONTROLS */}

        <button
          type="button"
          aria-label={`Previous image of ${apartment.name}`}
          onClick={previousImage}
          className="absolute left-4 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-[#0B3553] transition-all hover:bg-[#99886C] hover:text-white"
        >
          <ChevronLeft size={19} />
        </button>

        <button
          type="button"
          aria-label={`Next image of ${apartment.name}`}
          onClick={nextImage}
          className="absolute right-4 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-[#0B3553] transition-all hover:bg-[#99886C] hover:text-white"
        >
          <ChevronRight size={19} />
        </button>

        {/* IMAGE INDICATORS */}

        <div className="absolute bottom-5 left-1/2 flex -translate-x-1/2 items-center gap-2">
          {apartment.images.map((_, index) => (
            <button
              type="button"
              key={index}
              aria-label={`Show image ${index + 1}`}
              onClick={() => setCurrent(index)}
              className={`h-[3px] transition-all duration-300 ${
                current === index
                  ? "w-8 bg-white"
                  : "w-4 bg-white/50"
              }`}
            />
          ))}
        </div>

        <span className="absolute bottom-4 right-4 text-[10px] tracking-wider text-white">
          0{current + 1} / 0{apartment.images.length}
        </span>
      </div>

      {/* APARTMENT INFORMATION */}

      <div className="flex flex-1 flex-col p-6 lg:p-7">

        <div className="mb-4 flex items-center gap-3">
          <span className="h-px w-7 bg-[#99886C]" />

          <span className="text-[10px] font-medium uppercase tracking-[3px] text-[#99886C]">
            360 View Apartment
          </span>
        </div>

        <h3 className="mb-5 text-[31px] font-semibold leading-[1.15] text-[#0B3553]">
          <a href={apartmentHref(apartment.name)} className="underline-offset-4 hover:underline">{apartment.name}</a>
        </h3>

        <button
          type="button"
          aria-expanded={expanded}
          onClick={() => setExpanded(!expanded)}
          className="mb-5 flex w-full items-center justify-between border-y border-gray-200 py-4 text-left text-[12px] font-medium uppercase tracking-[1.5px] text-[#0B3553] transition-colors hover:text-[#99886C]"
        >
          {expanded ? "Hide Details" : "View Details"}

          {expanded ? (
            <Minus size={18} strokeWidth={1.5} />
          ) : (
            <Plus size={18} strokeWidth={1.5} />
          )}
        </button>

        <motion.div
          initial={false}
          animate={{
            height: expanded ? "auto" : 0,
            opacity: expanded ? 1 : 0,
          }}
          transition={{ duration: 0.35 }}
          className="overflow-hidden"
        >
          <p className="pb-6 text-[15px] font-light leading-7 text-[#606060]">
            {apartment.description}
            {expanded && <a href={apartmentHref(apartment.name)} className="mt-3 block text-primary underline underline-offset-4">Explore Apartment</a>}
          </p>
        </motion.div>

        <a
          href={`/contact/?apartment=${apartmentSlug(apartment.name)}#enquiry`}
          className="mt-auto flex items-center justify-between bg-[#0B3553] px-6 py-4 text-[11px] font-medium uppercase tracking-[2px] text-white transition-all duration-300 hover:bg-[#99886C]"
        >
          Reservation Information

          <ArrowUpRight size={18} strokeWidth={1.5} />
        </a>
      </div>
    </article>
  );
}

export default function ApartmentsSection() {
  const sliderRef = useRef<HTMLDivElement>(null);

  const scrollCards = (direction: number) => {
    const slider = sliderRef.current;

    if (!slider) return;

    const card = slider.querySelector<HTMLElement>(
      "[data-apartment-card]"
    );

    if (!card) return;

    const distance = card.offsetWidth + 24;

    slider.scrollBy({
      left: distance * direction,
      behavior: "smooth",
    });
  };

  return (
    <section
      id="apartments"
      className="relative overflow-hidden bg-white py-20 lg:py-32"
    >
      <div className="mx-auto w-[90%] max-w-[1450px]">

        {/* SECTION HEADER */}

        <motion.div
          initial={{ opacity: 0, y: 35 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.8 }}
          className="mb-12 flex flex-col justify-between gap-8 lg:flex-row lg:items-end"
        >
          <div>
            <div className="mb-5 flex items-center gap-4">
              <span className="h-px w-12 bg-[#99886C]" />

              <span className="text-[11px] font-medium uppercase tracking-[4px] text-[#99886C]">
                Accommodation
              </span>
            </div>

            <h2 className="text-[46px] font-medium leading-[1.05] text-[#0B3553] md:text-6xl lg:text-[76px]">
              Discover Our{" "}
              <span className="italic text-[#99886C]">
                Apartments
              </span>
            </h2>

            <p className="mt-6 max-w-[650px] text-[17px] font-light leading-8 text-[#606060]">
              From one-bedroom apartments to five-bedroom
              homes, find the space that suits your stay
              in Kabeza, Kigali.
            </p>
          </div>

          {/* CAROUSEL CONTROLS */}

          <div className="flex items-center gap-4">
            <button
              type="button"
              aria-label="Previous apartments"
              onClick={() => scrollCards(-1)}
              className="flex h-14 w-14 items-center justify-center rounded-full border border-[#99886C] text-[#0B3553] transition-all duration-300 hover:border-[#0B3553] hover:bg-[#0B3553] hover:text-white"
            >
              <ArrowLeft size={22} strokeWidth={1.5} />
            </button>

            <button
              type="button"
              aria-label="Next apartments"
              onClick={() => scrollCards(1)}
              className="flex h-14 w-14 items-center justify-center rounded-full border border-[#99886C] text-[#0B3553] transition-all duration-300 hover:border-[#0B3553] hover:bg-[#0B3553] hover:text-white"
            >
              <ArrowRight size={22} strokeWidth={1.5} />
            </button>
          </div>
        </motion.div>

        {/* APARTMENT CAROUSEL */}

        <div
          ref={sliderRef}
          className="flex snap-x snap-mandatory gap-6 overflow-x-auto pb-8 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {apartments.map((apartment, index) => (
            <motion.div
              key={apartment.id}
              id={`apartment-${apartment.id}`}
              style={{ scrollMarginTop: "120px" }}
              data-apartment-card
              initial={{ opacity: 0, y: 35 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{
                duration: 0.65,
                delay: (index % 3) * 0.1,
              }}
              className="w-full shrink-0 snap-start md:w-[calc(50%-12px)] lg:w-[calc(33.333333%-16px)]"
            >
              <ApartmentCard apartment={apartment} />
            </motion.div>
          ))}
        </div>

        {/* SECTION FOOTER */}

        <div className="mt-3 flex flex-wrap items-center justify-between gap-4 border-t border-[#99886C]/20 pt-6">
          <p className="text-[11px] uppercase tracking-[2px] text-[#99886C]">
            05 Apartment Categories
          </p>

          <p className="text-xs text-gray-500">
            Sample photography
          </p>

          <div className="flex items-center gap-3 text-xs text-[#0B3553]">
            <ArrowLeft size={15} />
            Swipe to explore
            <ArrowRight size={15} />
          </div>
        </div>
      </div>
    </section>
  );
}
