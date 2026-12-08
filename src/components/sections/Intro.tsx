"use client";

import Image from "next/image";
import { useRef, type CSSProperties } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { IMAGES, INTRO } from "@/data/content";
import OrderButton from "@/components/ui/OrderButton";
import SplitChars from "@/components/ui/SplitChars";

/** Three tilted photo cards; they start stacked in the middle and fan out on scroll. */
const CARDS = [
  // left/top: from md up. leftSm/topSm: phones, where the cards fill the width under the mascot.
  { src: IMAGES.introLeft, alt: "Diner photographing his burger and fries on his phone", left: "17%", leftSm: "1%", rotate: -5, top: "4%", topSm: "30%", red: false },
  { src: IMAGES.introMiddle, alt: "Burger served on a board with fries", left: "38%", leftSm: "31%", rotate: -7, top: "0%", topSm: "27%", red: false },
  { src: IMAGES.introRight, alt: "Hand holding a wrapped burger against a red wall", left: "61%", leftSm: "61%", rotate: 6, top: "-2%", topSm: "25%", red: true },
];

export default function Intro() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      gsap.from(".intro-line .char", {
        yPercent: 110,
        rotate: 8,
        stagger: 0.025,
        duration: 1,
        ease: "back.out(1.6)",
        scrollTrigger: { trigger: ".intro-title", start: "top 80%" },
      });
      gsap.from(".intro-fade", {
        y: 40,
        autoAlpha: 0,
        stagger: 0.12,
        duration: 0.9,
        scrollTrigger: { trigger: ".intro-copy", start: "top 85%" },
      });

      // Fan the cards out from a central stack.
      const cards = gsap.utils.toArray<HTMLElement>(".intro-card");
      gsap.from(cards, {
        x: (i) => (1 - i) * window.innerWidth * (window.innerWidth < 768 ? 0.3 : 0.21),
        rotate: (i) => (i - 1) * 3,
        scale: 0.82,
        ease: "none",
        scrollTrigger: { trigger: ".intro-cards", start: "top 95%", end: "center 55%", scrub: 1, invalidateOnRefresh: true },
      });

      gsap.from(".intro-mascot", {
        rotate: -40,
        scale: 0,
        duration: 1,
        ease: "back.out(2)",
        scrollTrigger: { trigger: ".intro-cards", start: "top 85%" },
      });
      gsap.to(".intro-mascot-inner", { rotate: 8, duration: 1.4, repeat: -1, yoyo: true, ease: "sine.inOut" });
    },
    { scope: root },
  );

  return (
    <section ref={root} id="intro" className="relative bg-cream pb-[8vh] pt-[2vh] text-center md:pb-[16vh]">
      <h2 className="intro-title font-display text-[20vw] leading-[0.8] md:text-[15.3vw] text-crav-red text-outline">
        {INTRO.lines.map((line) => (
          <span key={line} className="intro-line block overflow-hidden pb-[0.06em]">
            <SplitChars text={line} />
          </span>
        ))}
      </h2>

      <div className="intro-copy mx-auto mt-[3vh] flex max-w-[46rem] flex-col items-center gap-[4vh] px-6">
        <p className="intro-fade font-body text-[clamp(1.3rem,2vw,2.5rem)] font-normal leading-[1.05] text-ink">
          {INTRO.copy}
        </p>
        <div className="intro-fade">
          <OrderButton>{INTRO.cta}</OrderButton>
        </div>
      </div>

      <div className="intro-cards relative mx-auto mt-[3vh] h-[82vw] w-full overflow-x-clip md:mt-[6vh] md:h-[34vw] md:min-h-[260px]">
        <div className="intro-mascot absolute left-[3%] top-0 z-30 w-[30vw] md:top-[-22%] md:w-[16vw] md:min-w-[110px]">
          <div className="intro-mascot-inner soft-shadow">
            <Image
              src={IMAGES.selfieMascot}
              alt="Cartoon burger taking a selfie and throwing a peace sign"
              width={971}
              height={974}
              sizes="(max-width: 768px) 30vw, 16vw"
              className="h-auto w-full"
            />
          </div>
        </div>

        {CARDS.map((card, i) => (
          <figure
            key={card.src}
            className="intro-card absolute left-(--l-sm) top-(--t-sm) aspect-[4/5] w-[38vw] overflow-hidden rounded-[2.4vw] shadow-[0_20px_40px_rgb(0_0_0/0.2)] md:left-(--l) md:top-(--t) md:w-[22vw] md:min-w-[160px] md:rounded-[1.2vw]"
            style={{ "--l": card.left, "--l-sm": card.leftSm, "--t": card.top, "--t-sm": card.topSm, rotate: `${card.rotate}deg`, zIndex: i + 1 } as CSSProperties}
          >
            <div className={card.red ? "h-full w-full bg-crav-red p-[2.4vw] md:p-[1.4vw]" : "h-full w-full"}>
              <div className="relative h-full w-full overflow-hidden rounded-[1.6vw] md:rounded-[0.8vw]">
                <Image src={card.src} alt={card.alt} fill sizes="(max-width: 768px) 40vw, 24vw" className="object-cover" />
              </div>
            </div>
          </figure>
        ))}
      </div>
    </section>
  );
}
