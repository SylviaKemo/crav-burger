"use client";

import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { NAV_LINKS } from "@/data/content";

type Props = {
  open: boolean;
  onClose: () => void;
  onNavigate: (href: string) => void;
};

/** Blurred backdrop + dropdown card anchored under the MENU pill. */
export default function MenuDropdown({ open, onClose, onNavigate }: Props) {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
      if (open) {
        tl.set(root.current, { autoAlpha: 1 })
          .fromTo(".menu-backdrop", { opacity: 0 }, { opacity: 1, duration: 0.4 })
          .fromTo(
            ".menu-card",
            { clipPath: "inset(0% 0% 100% 0% round 24px)", y: -10 },
            { clipPath: "inset(0% 0% 0% 0% round 24px)", y: 0, duration: 0.55 },
            "<",
          )
          .fromTo(".menu-link", { yPercent: 110, rotate: 4 }, { yPercent: 0, rotate: 0, stagger: 0.05, duration: 0.5 }, "<0.1");
      } else {
        tl.to(".menu-card", { clipPath: "inset(0% 0% 100% 0% round 24px)", duration: 0.35, ease: "power2.in" })
          .to(".menu-backdrop", { opacity: 0, duration: 0.3 }, "<")
          .set(root.current, { autoAlpha: 0 });
      }
    },
    { scope: root, dependencies: [open] },
  );

  return (
    <div ref={root} id="site-menu" className="invisible fixed inset-0 z-[79] opacity-0" aria-hidden={!open}>
      <div className="menu-backdrop absolute inset-0 bg-crav-red/35 backdrop-blur-xl" onClick={onClose} />

      <div className="menu-card absolute right-[clamp(1rem,2.4vw,3rem)] top-[clamp(4.5rem,7vw,6.5rem)] w-[min(86vw,340px)] rounded-3xl bg-cream p-7 shadow-2xl">
        <ul className="space-y-1">
          {NAV_LINKS.map((link, i) => (
            <li key={link.href} className="overflow-hidden">
              <a
                href={link.href}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(link.href);
                }}
                className="menu-link group flex items-baseline gap-3 font-display text-5xl uppercase text-crav-red"
                tabIndex={open ? 0 : -1}
              >
                <span className="font-body text-lg text-ink/50">0{i + 1}</span>
                <span className="transition-transform duration-300 group-hover:translate-x-2">{link.label}</span>
              </a>
            </li>
          ))}
        </ul>
        <p className="mt-6 border-t border-ink/15 pt-4 font-body text-lg font-normal uppercase text-ink/60">
          Open daily · 11am – late
        </p>
      </div>
    </div>
  );
}
