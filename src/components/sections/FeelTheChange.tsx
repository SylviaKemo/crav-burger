"use client";

import Image from "next/image";
import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { FEEL, IMAGES } from "@/data/content";
import OrderButton from "@/components/ui/OrderButton";
import SplitChars from "@/components/ui/SplitChars";
import Sticker from "@/components/ui/Sticker";
import WaveDivider from "@/components/ui/WaveDivider";

export default function FeelTheChange() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const enter = { trigger: root.current, start: "top 65%" };

      gsap
        .timeline({ scrollTrigger: enter })
        .from(".feel-photo", { clipPath: "inset(0% 0% 0% 100% round 0px)", duration: 1.3, ease: "power4.inOut" })
        .from(".feel-sticker", { scale: 0, rotate: -30, duration: 0.7, ease: "back.out(2.5)" }, 0.2)
        .from(".feel-line .char", { yPercent: 105, stagger: 0.03, duration: 0.9, ease: "back.out(1.6)" }, 0.3)
        .from(".feel-fade", { y: 30, autoAlpha: 0, stagger: 0.1, duration: 0.8 }, 0.7);

      // Sticker peel: the crease (--fold, % down the tilted frame) slides up as
      // you scroll until the folded-over flap lies flat.
      gsap.fromTo(
        ".feel-mascot",
        { "--fold": 74 },
        {
          "--fold": 4,
          ease: "none",
          scrollTrigger: { trigger: ".feel-mascot", start: "top bottom", end: "center 50%", scrub: 0.6 },
        },
      );

      gsap.fromTo(".feel-photo-img", { yPercent: -6 }, {
        yPercent: 6,
        ease: "none",
        scrollTrigger: { trigger: root.current, start: "top bottom", end: "bottom top", scrub: true },
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} className="relative -mt-px bg-cream lg:min-h-screen">
      <WaveDivider fill="var(--color-cream)" className="absolute bottom-[calc(100%-1px)] left-0" />

      <div className="relative grid grid-cols-1 overflow-clip lg:min-h-screen lg:grid-cols-[55%_45%]">
        {/* copy column */}
        <div className="relative z-20 flex flex-col items-center justify-center gap-[3vh] px-6 pb-[6vh] pt-[5vh] text-center lg:items-stretch lg:px-[2.4vw] lg:py-[12vh] lg:text-left">
          <div className="feel-sticker lg:self-start">
            <Sticker lines={FEEL.sticker} tone="red" rotate={-6} className="text-[clamp(1.6rem,2.8vw,3.4rem)]" />
          </div>
          <h2 className="font-display text-[19vw] leading-[0.82] text-crav-red text-outline md:text-[15vw] lg:text-[11.5vw]">
            {FEEL.lines.map((line) => (
              <span key={line} className="feel-line block overflow-hidden pb-[0.04em]">
                <SplitChars text={line} />
              </span>
            ))}
          </h2>
          <p className="feel-fade max-w-[34ch] font-body text-[clamp(1.4rem,2vw,2.5rem)] font-normal leading-[1.05] text-ink">
            {FEEL.copy}
          </p>
          <div className="feel-fade">
            <OrderButton>{FEEL.cta}</OrderButton>
          </div>
        </div>

        {/* photo column. On phones it also anchors the sticker (top-left of the
            photo); from md it goes static so the sticker straddles both columns. */}
        <div className="relative lg:static">
          <div className="feel-photo relative h-full min-h-[60vh] overflow-hidden md:min-h-[70vh]">
            <div className="feel-photo-img absolute inset-[-10%_0]">
              <Image src={IMAGES.feelTheChange} alt="Boy taking a big bite of a burger" fill sizes="(max-width: 1023px) 100vw, 45vw" className="object-cover object-[50%_30%]" />
            </div>
          </div>

          <PeelSticker className="feel-mascot pointer-events-none absolute left-[1%] top-[2%] z-30 w-[48vw] md:w-[38vw] lg:bottom-[3%] lg:left-[36%] lg:top-auto lg:w-[34vw] lg:min-w-[180px]" />
        </div>
      </div>
    </section>
  );
}

/** Tilt of the crease, in degrees (negative = rises to the right). */
const CREASE = -25;

/**
 * The kid sticker drawn twice inside an oversized frame tilted to the crease
 * angle: the base copy shows only what lies below the crease, and the flap copy
 * takes what lies above it and mirrors it down across the crease, like the
 * top of a sticker folded back over itself. Driven by the --fold variable.
 */
function PeelSticker({ className }: { className?: string }) {
  const art = (
    <div className="absolute left-1/6 top-1/6 size-2/3" style={{ transform: `rotate(${-CREASE}deg)` }}>
      <Image src={IMAGES.feelSticker} alt="" fill sizes="(max-width: 1023px) 62vw, 34vw" className="object-contain" />
    </div>
  );

  return (
    <div aria-hidden className={className} style={{ aspectRatio: "929 / 996", ["--fold" as string]: 4 }}>
      <div
        className="absolute -inset-1/4"
        style={{ transform: `rotate(${CREASE}deg)`, clipPath: "inset(calc(var(--fold) * 1%) 0 0 0)" }}
      >
        {art}
      </div>
      <div
        className="absolute -inset-1/4 brightness-[0.94]"
        style={{
          transform: `rotate(${CREASE}deg) translateY(calc((var(--fold) * 2 - 100) * 1%)) scaleY(-1)`,
          clipPath: "inset(0 0 calc((100 - var(--fold)) * 1%) 0)",
        }}
      >
        {art}
      </div>
    </div>
  );
}
