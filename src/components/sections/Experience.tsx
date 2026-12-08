"use client";

import Image from "next/image";
import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { EXPERIENCE, IMAGES } from "@/data/content";
import GooglyEyes from "@/components/illustrations/GooglyEyes";
import SplitChars from "@/components/ui/SplitChars";
import Sticker from "@/components/ui/Sticker";
import WaveDivider from "@/components/ui/WaveDivider";

const RED = "var(--color-crav-red)";

/**
 * "FOOD THAT FEELS GOOD": red section with two sticker mascots beside the
 * title, then a giant burger (cartoon gloves baked into the photo) with
 * googly eyes that follow the pointer, a BOLD FLAVOUR sticker and stats.
 */
export default function Experience() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      // Title: each line's letters rise out of a clip.
      gsap.from(".exp-line .char", {
        yPercent: 110,
        stagger: 0.03,
        duration: 1,
        ease: "back.out(1.6)",
        scrollTrigger: { trigger: ".exp-title", start: "top 85%" },
      });
      gsap.from(".exp-sticker", {
        scale: 0,
        rotate: -30,
        duration: 0.8,
        ease: "back.out(2.5)",
        scrollTrigger: { trigger: ".exp-title", start: "top 90%" },
      });

      // Mascot stickers pop in beside the title, drift on scroll, then wobble.
      gsap.from(".exp-fries-pop", {
        scale: 0,
        rotate: -45,
        duration: 0.9,
        ease: "back.out(2)",
        scrollTrigger: { trigger: ".exp-title", start: "top 80%" },
      });
      gsap.from(".exp-mascot-pop", {
        scale: 0,
        rotate: 45,
        duration: 0.9,
        ease: "back.out(2)",
        scrollTrigger: { trigger: ".exp-title", start: "center 75%" },
      });
      const drift = { trigger: ".exp-head", start: "top bottom", end: "bottom top", scrub: true };
      gsap.fromTo(".exp-fries", { yPercent: 35 }, { yPercent: -35, ease: "none", scrollTrigger: drift });
      gsap.fromTo(".exp-mascot", { yPercent: 45 }, { yPercent: -25, ease: "none", scrollTrigger: drift });
      gsap.to(".exp-fries-img", { rotate: "+=6", duration: 1.6, repeat: -1, yoyo: true, ease: "sine.inOut" });
      gsap.to(".exp-mascot-img", { rotate: "-=6", duration: 1.8, repeat: -1, yoyo: true, ease: "sine.inOut" });

      // The big burger rises up and settles as it scrolls in.
      gsap.from(".exp-burger", {
        yPercent: 28,
        scale: 0.86,
        ease: "none",
        scrollTrigger: { trigger: ".exp-stage", start: "top bottom", end: "top 30%", scrub: 1 },
      });
      gsap.from(".exp-badge", {
        scale: 0,
        rotate: 60,
        duration: 0.8,
        ease: "back.out(2.5)",
        scrollTrigger: { trigger: ".exp-stage", start: "center 80%" },
      });
      gsap.from(".exp-stat", {
        x: (i) => (i < 3 ? -40 : 40),
        autoAlpha: 0,
        stagger: 0.08,
        duration: 0.8,
        scrollTrigger: { trigger: ".exp-stage", start: "center 75%" },
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} id="story" className="relative bg-crav-red pb-[6vw] pt-[8vh] text-cream">
      <WaveDivider fill={RED} className="absolute bottom-[calc(100%-1px)] left-0" />

      {/* Title + mascots */}
      <div className="exp-head relative text-center">
        <div className="exp-sticker relative z-10 mb-[1.5vw] inline-block">
          <Sticker lines={EXPERIENCE.sticker} tone="red" rotate={-6} className="text-[clamp(1.6rem,3vw,3.5rem)]" />
        </div>

        <h2 className="exp-title font-display text-[17vw] leading-[0.82] text-cream md:text-[14.5vw]">
          {EXPERIENCE.lines.map((line) => (
            <span key={line} className="exp-line block overflow-hidden">
              <SplitChars text={line} />
            </span>
          ))}
        </h2>

        <div className="exp-fries absolute left-[2%] top-[-6%] z-10 w-[19vw] md:left-[8%] md:top-[2%] md:w-[14vw]">
          <div className="exp-fries-pop">
            <Image
              src={IMAGES.friesMascot}
              alt=""
              width={244}
              height={288}
              sizes="(min-width: 768px) 14vw, 19vw"
              className="exp-fries-img h-auto w-full -rotate-[8deg]"
            />
          </div>
        </div>
        <div className="exp-mascot absolute right-[2%] top-[58%] z-10 w-[19vw] md:right-[6%] md:top-[50%] md:w-[13vw]">
          <div className="exp-mascot-pop">
            <Image
              src={IMAGES.burgerMascot}
              alt=""
              width={265}
              height={247}
              sizes="(min-width: 768px) 13vw, 19vw"
              className="exp-mascot-img h-auto w-full rotate-[6deg]"
            />
          </div>
        </div>
      </div>

      {/* Giant burger with googly eyes */}
      <div className="exp-stage relative mx-auto mt-[8vw] w-[96vw] md:mt-[6vw] md:w-[71.5vw]">
        <div className="exp-burger relative">
          <Image
            src={IMAGES.handsBurger}
            alt="Towering double cheeseburger with cartoon gloves and googly eyes"
            width={996}
            height={622}
            sizes="(min-width: 768px) 72vw, 94vw"
            className="h-auto w-full"
          />
          <GooglyEyes lefts={[32.8, 59.9]} top={12} width={7} />

          <div className="exp-badge absolute left-[72%] top-[70%] z-10 md:left-[75%] md:top-[72%]">
            <Sticker lines={EXPERIENCE.badge} rotate={18} className="text-[clamp(1.2rem,2.8vw,3.2rem)]" />
          </div>
        </div>
      </div>

      {/* Stats: under the burger on phones and tablets, pinned to its bottom corners from lg */}
      <div className="exp-stats mt-[4vh] flex justify-between px-[5vw] font-display text-[clamp(1.35rem,1.95vw,2.5rem)] uppercase leading-[1] lg:absolute lg:inset-x-0 lg:bottom-[6vw] lg:mt-0 lg:px-[2.4vw]">
        <ul>
          {EXPERIENCE.statsLeft.map((s) => (
            <li key={s} className="exp-stat">
              {s}
            </li>
          ))}
        </ul>
        <ul className="text-right">
          {EXPERIENCE.statsRight.map((s) => (
            <li key={s} className="exp-stat">
              {s}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
