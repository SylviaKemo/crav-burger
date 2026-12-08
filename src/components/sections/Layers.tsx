"use client";

import { useRef, type CSSProperties } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { LAYERS } from "@/data/content";
import IngredientPhoto from "@/components/ui/IngredientPhoto";
import SplitChars from "@/components/ui/SplitChars";
import Sticker from "@/components/ui/Sticker";

/**
 * Floating ingredients. `speed` controls parallax depth
 * (negative = drifts up faster than the page). left/top/size apply from lg
 * up; the *Sm values place them around the title on phones.
 */
const FLOATERS = [
  { name: "Lettuce", left: "12%", top: "18%", size: "18vw", leftSm: "5%", topSm: "5%", sizeSm: "27vw", speed: -40, spin: -20 },
  { name: "Tomato", left: "58%", top: "30%", size: "15vw", leftSm: "68%", topSm: "9%", sizeSm: "23vw", speed: -70, spin: 30 },
  { name: "Cheese", left: "16%", top: "58%", size: "22vw", leftSm: "3%", topSm: "77%", sizeSm: "32vw", speed: -55, spin: 12 },
  { name: "Patty", left: "66%", top: "62%", size: "19vw", leftSm: "63%", topSm: "79%", sizeSm: "29vw", speed: -35, spin: -15 },
] as const;

export default function Layers() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      gsap.utils.toArray<HTMLElement>(".layer-line").forEach((line) => {
        gsap.from(line.querySelectorAll(".char"), {
          yPercent: 100,
          rotate: 6,
          stagger: 0.03,
          duration: 0.9,
          ease: "back.out(1.6)",
          scrollTrigger: { trigger: line, start: "top 85%" },
        });
      });

      gsap.from(".layer-sticker", {
        scale: 0,
        rotate: 30,
        duration: 0.8,
        ease: "back.out(2.5)",
        scrollTrigger: { trigger: ".layer-sticker", start: "top 85%" },
      });

      // Gentler drift on phones so the ingredients stay clear of the title.
      const drift = window.innerWidth < 1024 ? 0.6 : 1.5;
      gsap.utils.toArray<HTMLElement>(".layer-floater").forEach((el) => {
        const speed = Number(el.dataset.speed);
        const spin = Number(el.dataset.spin);
        gsap.fromTo(
          el,
          { yPercent: -speed * drift, rotate: -spin },
          {
            yPercent: speed * drift,
            rotate: spin,
            ease: "none",
            scrollTrigger: { trigger: root.current, start: "top bottom", end: "bottom top", scrub: true },
          },
        );
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} id="layers" className="relative -mt-[2px] overflow-hidden bg-cream pb-[26vw] pt-[30vw] text-center lg:py-[16vh]">
      <div className="layer-sticker relative z-20 mb-[1vh] inline-block">
        <Sticker lines={LAYERS.sticker} tone="red" rotate={-6} className="text-[clamp(1.6rem,3vw,3.5rem)]" />
      </div>

      <h2 className="relative z-10 font-display text-[17vw] leading-[0.82] text-crav-red text-outline lg:text-[15vw]">
        {LAYERS.lines.map((line) => (
          <span key={line} className="layer-line block overflow-hidden pb-[0.04em]">
            <SplitChars text={line} />
          </span>
        ))}
      </h2>

      {FLOATERS.map(({ name, left, top, size, leftSm, topSm, sizeSm, speed, spin }, i) => (
        <div
          key={i}
          className="layer-floater pointer-events-none absolute left-(--l-sm) top-(--t-sm) z-[15] w-(--w-sm) soft-shadow lg:left-(--l) lg:top-(--t) lg:w-(--w)"
          style={{ "--l": left, "--t": top, "--w": size, "--l-sm": leftSm, "--t-sm": topSm, "--w-sm": sizeSm } as CSSProperties}
          data-speed={speed}
          data-spin={spin}
        >
          <IngredientPhoto name={name} sizes={`(max-width: 1023px) ${sizeSm}, ${size}`} className="h-auto w-full" />
        </div>
      ))}
    </section>
  );
}
