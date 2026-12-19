"use client";

import Link from "next/link";
import { ArrowDown } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";

type PageHeroProps = {
  title: string;
  subtitle: string;
  eyebrow: string;
  image: string;
  breadcrumbLabel: string;
  scrollTarget: string;
  parent?: { href: string; label: string };
};

export default function PageHero({
  title, subtitle, eyebrow, image, breadcrumbLabel, scrollTarget, parent,
}: PageHeroProps) {
  const reduced = useReducedMotion();

  return (
    <section className="relative isolate grid min-h-[54svh] place-items-center overflow-hidden bg-[#061F33] px-4 pt-24 pb-20 text-center text-white lg:min-h-[68svh] lg:pt-32 lg:pb-24">
      <motion.img
        src={image}
        alt=""
        fetchPriority="high"
        initial={false}
        animate={{ scale: reduced ? 1 : 1.045 }}
        transition={{ duration: reduced ? 0 : 12, ease: "easeOut" }}
        className="absolute inset-0 -z-10 size-full object-cover object-[center_55%] opacity-35"
      />
      <motion.div
        initial={{ opacity: 0.9, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: reduced ? 0 : 0.85 }}
        className="min-w-0 motion-reduce:transform-none! motion-reduce:opacity-100!"
      >
        <p className="flex items-center justify-center gap-2 text-[10px] max-[360px]:tracking-[.1em] sm:gap-3 font-medium uppercase tracking-[.2em] text-[#F1DCB6] before:h-px before:w-6 before:bg-current after:h-px after:w-6 after:bg-current sm:text-xs sm:tracking-[.32em] sm:before:w-14 sm:after:w-14">
          {eyebrow}
        </p>
        <h1 className="my-4 text-[clamp(2.25rem,7vw,7rem)] leading-none font-medium text-balance data-[short=true]:text-[clamp(3.75rem,8vw,8rem)]" data-short={title.length < 10}>{title}</h1>
        <p className="mx-auto max-w-lg text-base leading-relaxed text-balance sm:text-xl">{subtitle}</p>
        <nav aria-label="Breadcrumb" className="mt-5 flex flex-wrap justify-center gap-2 sm:gap-4 text-sm tracking-wide lg:mt-8">
          <Link href="/" className="underline-offset-4 hover:underline">Home</Link>
          <span aria-hidden="true">/</span>
          {parent && <>
            <Link href={parent.href} className="underline-offset-4 hover:underline">{parent.label}</Link>
            <span aria-hidden="true">/</span>
          </>}
          <span aria-current="page" className="text-[#F1DCB6]">{breadcrumbLabel}</span>
        </nav>
      </motion.div>
      <a href={scrollTarget} aria-label="Scroll to next section" className="absolute bottom-3 grid size-11 place-items-center rounded-full border border-white/50 transition-colors hover:bg-white/20 lg:bottom-6">
        <ArrowDown size={19} strokeWidth={1.4} />
      </a>
      <small className="absolute right-3 bottom-3 text-[10px]">Sample photography</small>
    </section>
  );
}
