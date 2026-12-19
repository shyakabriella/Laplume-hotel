"use client";

import { motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import type { ReactNode } from "react";

export function Reveal({ children, className, delay = 0 }: {
  children: ReactNode;
  className?: string;
  delay?: number;
}) {
  const reduced = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={{ y: 16 }}
      whileInView={{ y: 0 }}
      viewport={{ once: true, amount: 0.1 }}
      transition={{ duration: reduced ? 0 : 0.7, delay: reduced ? 0 : delay }}
    >
      {children}
    </motion.div>
  );
}

export function Action({ href, children, variant = "navy" }: {
  href: string;
  children: ReactNode;
  variant?: "navy" | "white" | "outline";
}) {
  const reduced = useReducedMotion();
  return (
    <motion.a
      href={href}
      className={`stay-action ${variant}`}
      whileHover={reduced ? undefined : { y: -2 }}
      whileTap={reduced ? undefined : { scale: 0.985 }}
    >
      {children}
      <ArrowUpRight size={18} strokeWidth={1.5} />
    </motion.a>
  );
}
