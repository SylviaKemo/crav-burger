"use client";

import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { cn } from "@/lib/cn";

/*
  Two deep wave shapes with identical command structure so GSAP can morph
  between them. They are kept roughly in phase (crests drift sideways rather
  than flipping), so the edge never flattens into a straight line mid-morph.
  The fill runs a few units past the bottom of the viewBox to hide any
  hairline seam against the section it joins.
*/
const WAVE_A =
  "M0 124 L0 52 C170 8 380 6 560 58 C740 110 910 116 1090 72 C1230 38 1340 18 1440 28 L1440 124 Z";
const WAVE_B =
  "M0 124 L0 34 C200 0 430 24 610 74 C790 120 950 104 1130 58 C1260 26 1360 28 1440 46 L1440 124 Z";

type Props = {
  /** Fill colour of the wave (usually the colour of the section it belongs to). */
  fill: string;
  /** Flip vertically, for waves hanging from the top of an element. */
  flip?: boolean;
  className?: string;
};

/** Organic section edge whose curve morphs as it scrolls through the viewport. */
export default function WaveDivider({ fill, flip, className }: Props) {
  const svg = useRef<SVGSVGElement>(null);

  useGSAP(
    () => {
      gsap.to(".wave-path", {
        attr: { d: WAVE_B },
        ease: "none",
        scrollTrigger: { trigger: svg.current, start: "top bottom", end: "bottom top", scrub: 1 },
      });
    },
    { scope: svg },
  );

  return (
    <svg
      ref={svg}
      viewBox="0 0 1440 120"
      preserveAspectRatio="none"
      aria-hidden
      className={cn("pointer-events-none block h-[10vw] min-h-16 w-full overflow-visible", flip && "-scale-y-100", className)}
    >
      <path className="wave-path" d={WAVE_A} fill={fill} />
    </svg>
  );
}
