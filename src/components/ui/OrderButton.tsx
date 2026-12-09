"use client";

import { useLenis } from "lenis/react";
import { cn } from "@/lib/cn";

type Props = {
  children: React.ReactNode;
  /** Section to scroll to; defaults to the burger menu. */
  href?: string;
  className?: string;
};

/** Squashed red oval call-to-action, like a ketchup blob. Glides to the menu to start an order. */
export default function OrderButton({ children, href = "#burgers", className }: Props) {
  const lenis = useLenis();
  return (
    <a
      href={href}
      onClick={(e) => {
        if (!lenis) return;
        e.preventDefault();
        lenis.scrollTo(href, { duration: 1.4, offset: -40 });
      }}
      className={cn(
        "group relative inline-flex items-center justify-center rounded-[50%] bg-crav-red px-[2.4em] py-[0.9em]",
        "font-display text-[clamp(1.3rem,2vw,2.2rem)] uppercase text-white",
        "-rotate-2 shadow-[0_6px_0_#b80f0c] transition-transform duration-300 ease-out",
        "hover:-rotate-4 hover:scale-105 active:translate-y-1 active:shadow-[0_2px_0_#b80f0c]",
        className,
      )}
    >
      <span className="inline-block transition-transform duration-300 group-hover:scale-110">{children}</span>
    </a>
  );
}
