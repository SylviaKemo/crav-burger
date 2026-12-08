"use client";

import Image from "next/image";
import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { useLoader } from "@/providers/LoaderProvider";
import { HERO, IMAGES } from "@/data/content";
import SplitChars from "@/components/ui/SplitChars";
import Sticker from "@/components/ui/Sticker";

/**
 * Three layouts:
 * - Mobile (<768px): "THE BURGER" centred on one line, burger below it,
 *   yellow CRAV over the bottom of the burger, copy centred at the bottom.
 * - Tablet (768–1023px): title spans the full width, a big burger just under
 *   it, CRAV over its base, copy straight below (left / right), no full-height gap.
 * - Desktop (≥1024px): burger sits on top of a full-width title, and the
 *   top of CRAV peeks up between the two paragraphs at the bottom of the
 *   first screen (the rest of it sits just below the fold).
 * - Tall desktop (≥1024px but portrait-ish, see the `tall` variant): same
 *   layout with a bigger, lower burger and a first screen sized to the
 *   content instead of the full height, so no empty band opens up.
 */
export default function Hero() {
  const root = useRef<HTMLElement>(null);
  const { isLoaded } = useLoader();

  // Hidden start state + scroll-linked motion (runs once on mount).
  useGSAP(
    () => {
      gsap.set(".hero-title .char", { yPercent: 115, rotate: 6 });
      gsap.set(".hero-burger-inner", { scale: 0.4, rotate: -25, autoAlpha: 0 });
      gsap.set(".hero-sticker", { scale: 0, autoAlpha: 0 });
      gsap.set(".hero-copy", { y: 40, autoAlpha: 0 });

      const scroll = { trigger: root.current, start: "top top", end: "bottom top", scrub: true };
      gsap.to(".hero-burger", { yPercent: 8, rotate: 6, ease: "none", scrollTrigger: scroll });
      gsap.to(".hero-title-left", { xPercent: -18, ease: "none", scrollTrigger: scroll });
      gsap.to(".hero-title-right", { xPercent: 12, ease: "none", scrollTrigger: scroll });
      gsap.to(".hero-sticker-l", { yPercent: -120, rotate: -25, ease: "none", scrollTrigger: scroll });
      gsap.to(".hero-sticker-r", { yPercent: 80, rotate: 25, ease: "none", scrollTrigger: scroll });

      gsap.from(".hero-badge", {
        scale: 0,
        rotate: -40,
        ease: "back.out(2)",
        duration: 0.8,
        scrollTrigger: { trigger: ".hero-badge", start: "top 92%" },
      });

      // CRAV rises out of its clip as part of the intro.
      gsap.set(".hero-brand .char", { yPercent: 130 });
    },
    { scope: root },
  );

  // Intro once the preloader lifts.
  useGSAP(
    () => {
      if (!isLoaded) return;
      gsap
        .timeline({ delay: 0.35 })
        .to(".hero-title .char", { yPercent: 0, rotate: 0, duration: 1.1, stagger: 0.045, ease: "back.out(1.5)" })
        .to(".hero-burger-inner", { scale: 1, rotate: 0, autoAlpha: 1, duration: 1.3, ease: "elastic.out(1, 0.6)" }, 0.25)
        .to(".hero-sticker", { scale: 1, autoAlpha: 1, duration: 0.7, stagger: 0.15, ease: "back.out(3)" }, 0.9)
        .to(".hero-copy", { y: 0, autoAlpha: 1, duration: 0.9, stagger: 0.1 }, 0.9)
        .to(".hero-brand .char", { yPercent: 0, duration: 0.9, stagger: 0.07, ease: "back.out(1.8)" }, 0.8);
    },
    { scope: root, dependencies: [isLoaded] },
  );

  return (
    <section ref={root} id="home" className="relative overflow-hidden bg-cream">
      {/* First screen */}
      <div className="relative flex min-h-svh flex-col pb-[5vh] pt-[17vh] md:min-h-0 md:pt-[11vh] lg:min-h-svh lg:pb-[4vh] lg:pt-[19vh] tall:min-h-[calc(28.5vh+48.5vw)] tall:pt-[16vh]">
        {/* THE BURGER */}
        <h1 className="hero-title relative flex justify-center gap-[0.22em] overflow-hidden px-[1.2vw] pb-[1vw] font-display text-[25vw] leading-[0.84] text-crav-red text-outline-hero md:justify-between md:gap-0 md:text-[27vw] lg:text-[30vw]">
          <SplitChars text={HERO.titleLeft} className="hero-title-left" />
          <SplitChars text={HERO.titleRight} className="hero-title-right" />
        </h1>

        {/*
          Burger + CRAV. Below lg they flow together under the title;
          at lg the wrapper dissolves (display: contents) and both are
          positioned against the first screen instead.
        */}
        <div className="relative z-10 mx-auto mt-[5vh] w-[90vw] md:mt-[1vw] md:w-[66vw] lg:contents">
          <div className="hero-burger relative lg:absolute lg:left-[calc(50%-min(19vw,41vh))] lg:top-[19vh] lg:z-10 lg:w-[min(38vw,82vh)] tall:left-[23vw] tall:top-[calc(16vh+6vw)] tall:w-[54vw]">
            <div className="hero-burger-inner relative">
              <Image
                src={IMAGES.heroBurger}
                alt="Smashed cheeseburger with cartoon eyes"
                width={1080}
                height={856}
                priority
                sizes="(min-width: 1024px) 54vw, (min-width: 768px) 64vw, 90vw"
                className="soft-shadow h-auto w-full"
              />
            </div>
          </div>

          <div className="absolute inset-x-0 bottom-[-30%] z-20 text-center md:bottom-[-26%] lg:bottom-auto lg:top-[calc(100%-12.5vh-3.7vw)] lg:z-0">
            {/* py gives each letter's outline room inside the clip used for the rise-in. */}
            <h2 className="hero-brand overflow-hidden py-[0.12em] font-logo text-[22vw] leading-[1.1] tracking-[0.03em] text-crav-yellow outline-letters md:text-[21vw] lg:text-[15.4vw] lg:tracking-[-0.03em] lg:[--outline-w:0.09em]">
              <SplitChars text={HERO.brand} />
            </h2>
          </div>
        </div>

        {/* Stickers */}
        <div className="hero-sticker hero-sticker-l absolute left-[7%] top-[15vh] z-20 md:left-[12%] md:top-[9vh] lg:left-[11%] lg:top-[17vh] tall:top-[13vh]">
          <Sticker lines={HERO.stickerLeft} rotate={18} className="text-[5vw] md:text-[3.4vw] lg:text-[2.9vw]" />
        </div>
        <div className="hero-sticker hero-sticker-r absolute left-[70%] top-[22vh] z-20 md:left-[78%] md:top-[30vh] lg:top-[50vh] tall:left-[74%] tall:top-[calc(16vh+30vw)]">
          <Sticker lines={HERO.stickerRight} rotate={-14} className="text-[5vw] md:text-[3.4vw] lg:text-[2.9vw]" />
        </div>

        {/* Supporting copy */}
        <div className="relative z-20 mt-auto flex flex-col items-center gap-3 px-5 pt-[14vh] md:pt-[19vw] lg:pt-[5vh] text-center md:flex-row md:items-end md:justify-between md:gap-8 md:px-[2.4vw] md:text-left">
          <p className="hero-copy max-w-[40ch] font-body text-[clamp(1.35rem,1.8vw,2.5rem)] font-normal leading-[1.05] text-ink md:max-w-[30vw] lg:max-w-[22vw]">
            {HERO.copyLeft}
          </p>
          <p className="hero-copy max-w-[40ch] font-body text-[clamp(1.35rem,1.8vw,2.5rem)] font-normal leading-[1.05] text-ink md:max-w-[30vw] md:text-right lg:max-w-[20vw]">
            {HERO.copyRight}
          </p>
        </div>
      </div>

      {/* TOP CLASSIC badge: under the copy on small screens, under CRAV on desktop */}
      <div className="hero-badge relative z-20 flex justify-center pb-[5vh] pt-[2vh] lg:pb-[3vh] lg:pt-[calc(12.2vw-12.5vh)]">
        <Sticker lines={HERO.badge} tone="red" rotate={-5} className="text-[clamp(1.6rem,3.3vw,4rem)]" />
      </div>
    </section>
  );
}
