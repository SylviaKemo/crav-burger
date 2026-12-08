"use client";

import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { cn } from "@/lib/cn";

type Props = {
  /** Left edge of each eye, as a % of the parent's width. */
  lefts: number[];
  /** Top edge of the eyes, as a % of the parent's height. */
  top: number;
  /** Width of one eye, as a % of the parent's width. */
  width: number;
  className?: string;
};

/**
 * Tall white cartoon eyes with arched brows, laid over a photo.
 * The pupils follow the pointer and the eyes blink every few seconds.
 * The parent must be `position: relative`.
 */
export default function GooglyEyes({ lefts, top, width, className }: Props) {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const eyes = gsap.utils.toArray<HTMLElement>(".googly-eye", root.current);
      const pupils = gsap.utils.toArray<HTMLElement>(".googly-pupil", root.current);
      const brows = gsap.utils.toArray<SVGSVGElement>(".googly-brow", root.current);

      // Blink: the eye squashes shut while the brows pop up.
      gsap
        .timeline({ repeat: -1, repeatDelay: 2.8, delay: 1 })
        .to(eyes, { scaleY: 0.08, duration: 0.09, ease: "power2.in" })
        .to(brows, { yPercent: -30, duration: 0.09, ease: "power2.in" }, "<")
        .to(eyes, { scaleY: 1, duration: 0.16, ease: "power2.out" })
        .to(brows, { yPercent: 0, duration: 0.25, ease: "back.out(3)" }, "<");

      // Pupils look toward the pointer, staying inside the white.
      const xTo = pupils.map((p) => gsap.quickTo(p, "x", { duration: 0.35, ease: "power3.out" }));
      const yTo = pupils.map((p) => gsap.quickTo(p, "y", { duration: 0.35, ease: "power3.out" }));

      const onMove = (e: PointerEvent) => {
        eyes.forEach((eye, i) => {
          const box = eye.getBoundingClientRect();
          const dx = e.clientX - (box.left + box.width / 2);
          const dy = e.clientY - (box.top + box.height / 2);
          const angle = Math.atan2(dy, dx);
          const reach = Math.min(1, Math.hypot(dx, dy) / 300);
          xTo[i](Math.cos(angle) * eye.offsetWidth * 0.24 * reach);
          yTo[i](Math.sin(angle) * eye.offsetHeight * 0.28 * reach);
        });
      };
      window.addEventListener("pointermove", onMove);
      return () => window.removeEventListener("pointermove", onMove);
    },
    { scope: root },
  );

  return (
    <div ref={root} aria-hidden className={cn("pointer-events-none absolute inset-0", className)}>
      {lefts.map((left) => (
        <div key={left} className="absolute" style={{ left: `${left}%`, top: `${top}%`, width: `${width}%` }}>
          <svg viewBox="0 0 100 44" className="googly-brow absolute left-[-8%] top-[-44%] w-[116%] overflow-visible">
            <path d="M6 40 Q50 -6 94 40" fill="none" stroke="#fff" strokeWidth="10" strokeLinecap="round" />
          </svg>
          <div className="googly-eye relative aspect-[75/115] w-full rounded-[50%] bg-white">
            <span className="googly-pupil absolute left-[28.5%] top-[43%] h-[30%] w-[43%] rounded-[50%] bg-ink" />
          </div>
        </div>
      ))}
    </div>
  );
}
