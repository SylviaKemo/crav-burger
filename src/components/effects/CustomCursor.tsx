"use client";

import Image from "next/image";
import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { INGREDIENT_IMAGES } from "@/data/content";

/** Diameter of each trailing bubble, head first. */
const SIZES = [34, 28, 24, 22];
/** How quickly each bubble catches up with the one in front (0–1). */
const FOLLOW = [0.32, 0.2, 0.18, 0.16];

/**
 * A chain of ingredient bubbles (lettuce → tomato → cheese → patty)
 * that trails the pointer, linked by a thin white thread.
 * Disabled on touch devices.
 */
export default function CustomCursor() {
  const root = useRef<HTMLDivElement>(null);
  const line = useRef<SVGPolylineElement>(null);

  useGSAP(
    () => {
      if (window.matchMedia("(pointer: coarse)").matches) return;

      const dots = gsap.utils.toArray<HTMLElement>(".cursor-dot", root.current);
      const target = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
      const points = dots.map(() => ({ ...target }));
      gsap.set(dots, { xPercent: -50, yPercent: -50 });

      let visible = false;
      const onMove = (e: PointerEvent) => {
        target.x = e.clientX;
        target.y = e.clientY;
        if (!visible) {
          visible = true;
          points.forEach((p) => Object.assign(p, target));
          gsap.to(root.current, { autoAlpha: 1, duration: 0.3 });
        }
      };
      const onLeave = () => {
        visible = false;
        gsap.to(root.current, { autoAlpha: 0, duration: 0.3 });
      };

      // Grow the head bubble over links & buttons.
      const onOver = (e: PointerEvent) => {
        const interactive = (e.target as HTMLElement).closest("a, button");
        gsap.to(dots[0], { scale: interactive ? 1.8 : 1, duration: 0.3, ease: "back.out(3)" });
      };

      const tick = () => {
        if (!visible) return; // nothing to draw until the pointer is on the page
        const ratio = gsap.ticker.deltaRatio();
        points.forEach((p, i) => {
          const lead = i === 0 ? target : points[i - 1];
          const k = 1 - Math.pow(1 - FOLLOW[i], ratio);
          p.x += (lead.x - p.x) * k;
          p.y += (lead.y - p.y) * k;
          gsap.set(dots[i], { x: p.x, y: p.y });
        });
        line.current?.setAttribute("points", points.map((p) => `${p.x},${p.y}`).join(" "));
      };

      gsap.ticker.add(tick);
      window.addEventListener("pointermove", onMove);
      window.addEventListener("pointerover", onOver);
      document.documentElement.addEventListener("pointerleave", onLeave);
      return () => {
        gsap.ticker.remove(tick);
        window.removeEventListener("pointermove", onMove);
        window.removeEventListener("pointerover", onOver);
        document.documentElement.removeEventListener("pointerleave", onLeave);
      };
    },
    { scope: root },
  );

  return (
    <div ref={root} aria-hidden className="pointer-events-none invisible fixed inset-0 z-[90] opacity-0">
      <svg className="absolute inset-0 h-full w-full">
        <polyline ref={line} fill="none" stroke="#fff" strokeWidth="1.5" strokeOpacity="0.9" />
      </svg>
      {INGREDIENT_IMAGES.map((img, i) => (
        <div
          key={img.name}
          className="cursor-dot absolute left-0 top-0 grid place-items-center rounded-full bg-white shadow-[0_2px_6px_rgb(0_0_0/0.25)]"
          style={{ width: SIZES[i], height: SIZES[i], zIndex: INGREDIENT_IMAGES.length - i }}
        >
          <Image
            src={img.src}
            alt=""
            width={img.width}
            height={img.height}
            sizes="48px"
            className="h-[78%] w-[78%] object-contain"
          />
        </div>
      ))}
    </div>
  );
}
