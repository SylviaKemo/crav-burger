"use client";

import Image from "next/image";
import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { IMAGES } from "@/data/content";
import WaveDivider from "@/components/ui/WaveDivider";

/** Full-width photo that slowly zooms out while it scrolls past, framed by waves. */
export default function FullBleed() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      gsap.fromTo(
        ".fb-image",
        { scale: window.innerWidth < 1024 ? 1.15 : 1.35, yPercent: window.innerWidth < 1024 ? -4 : -8 },
        {
          scale: 1,
          yPercent: window.innerWidth < 1024 ? 4 : 8,
          ease: "none",
          scrollTrigger: { trigger: root.current, start: "top bottom", end: "bottom top", scrub: true },
        },
      );
    },
    { scope: root },
  );

  return (
    <section ref={root} className="relative -mt-px h-[105vw] overflow-hidden bg-ink md:h-[88vw] lg:h-[110vh]" aria-label="Burger close-up">
      <div className="fb-image absolute inset-0">
        <Image src={IMAGES.fullBleed} alt="Woman peeking over a bacon cheeseburger held up in both hands" fill sizes="100vw" className="object-cover object-[50%_30%]" />
      </div>
      <WaveDivider fill="var(--color-crav-red)" flip className="absolute left-0 top-[-1px] z-10" />
      <WaveDivider fill="var(--color-cream)" className="absolute bottom-[-1px] left-0 z-10" />
    </section>
  );
}
