"use client";

import { useEffect, useRef, useState } from "react";
import { useLenis } from "lenis/react";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { useLoader } from "@/providers/LoaderProvider";
import { cn } from "@/lib/cn";
import Logo from "./Logo";
import MenuDropdown from "./MenuDropdown";

/**
 * Fixed header: hides while scrolling down, returns on scroll up.
 * The MENU pill toggles a dropdown with a blurred red backdrop.
 */
export default function Header() {
  const header = useRef<HTMLElement>(null);
  const [open, setOpen] = useState(false);
  const { isLoaded } = useLoader();
  const lenis = useLenis();

  // Lock page scroll while the menu is open.
  useEffect(() => {
    if (!lenis || !isLoaded) return;
    if (open) lenis.stop();
    else lenis.start();
  }, [open, lenis, isLoaded]);

  // Close on Escape.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useGSAP(
    () => {
      gsap.set(header.current, { yPercent: -150 });
      ScrollTrigger.create({
        start: 0,
        end: "max",
        onUpdate: (self) => {
          const hide = self.direction === 1 && self.scroll() > 160;
          gsap.to(header.current, { yPercent: hide ? -150 : 0, duration: 0.5, overwrite: "auto" });
        },
      });
    },
    { scope: header },
  );

  // Drop the header in once the preloader lifts.
  useGSAP(
    () => {
      if (isLoaded) gsap.to(header.current, { yPercent: 0, duration: 0.9, delay: 0.8, ease: "back.out(1.4)" });
    },
    { dependencies: [isLoaded] },
  );

  const goTo = (href: string) => {
    setOpen(false);
    lenis?.start();
    lenis?.scrollTo(href, { duration: 1.6 });
  };

  return (
    <>
      <MenuDropdown open={open} onClose={() => setOpen(false)} onNavigate={goTo} />

      <header
        ref={header}
        className="fixed inset-x-0 top-0 z-[80] flex items-center justify-between px-[clamp(1rem,2.4vw,3rem)] py-[clamp(0.8rem,1.6vw,1.6rem)]"
      >
        <Logo />

        <nav className="flex items-center gap-2 md:gap-3">
          <button
            onClick={() => goTo("#burgers")}
            className="rounded-full bg-crav-red px-[clamp(1rem,1.6vw,2rem)] py-[clamp(0.35rem,0.65vw,0.85rem)] font-display text-[clamp(1.15rem,1.45vw,1.9rem)] leading-none uppercase text-white transition-transform hover:scale-105"
          >
            Burgers
          </button>
          <button
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            aria-controls="site-menu"
            className={cn(
              "flex items-center gap-2 rounded-full px-[clamp(1rem,1.6vw,2rem)] py-[clamp(0.35rem,0.65vw,0.85rem)] gap-[0.5em] font-display text-[clamp(1.15rem,1.45vw,1.9rem)] leading-none uppercase transition-colors",
              open
                ? "bg-crav-red text-white ring-2 ring-white"
                : "bg-cream/70 text-ink ring-1 ring-ink/25 backdrop-blur hover:bg-white",
            )}
          >
            {open ? "Close" : "Menu"}
            <span className="relative block h-[0.6em] w-[0.85em]">
              <span
                className={cn(
                  "absolute left-0 h-0.5 w-full bg-current transition-all duration-300",
                  open ? "top-1/2 rotate-45" : "top-0",
                )}
              />
              <span
                className={cn(
                  "absolute left-0 top-1/2 h-0.5 w-full bg-current transition-opacity duration-200",
                  open && "opacity-0",
                )}
              />
              <span
                className={cn(
                  "absolute left-0 h-0.5 w-full bg-current transition-all duration-300",
                  open ? "top-1/2 -rotate-45" : "top-full",
                )}
              />
            </span>
          </button>
        </nav>
      </header>
    </>
  );
}
