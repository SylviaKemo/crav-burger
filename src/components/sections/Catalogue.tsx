"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { CATALOGUE, type MenuItem } from "@/data/content";
import SplitChars from "@/components/ui/SplitChars";
import Sticker from "@/components/ui/Sticker";

/** Two rows of red/white squares (12 across) via a 2×2 conic-gradient tile. */
const CHECKER = {
  backgroundImage:
    "conic-gradient(var(--color-crav-red) 25%, transparent 0 50%, var(--color-crav-red) 0 75%, transparent 0)",
  backgroundSize: "calc(100% / 6) 100%",
};

/**
 * "OUR FINEST BURGER PICKS": menu catalogue. White cards with a checker band
 * behind each burger, a yellow + that adds to the floating cart, and a frosted
 * "quick details" panel that slides up on hover / focus.
 */
export default function Catalogue() {
  const root = useRef<HTMLElement>(null);
  const [count, setCount] = useState(0);

  const { contextSafe } = useGSAP(
    () => {
      gsap.from(".cat-sticker", {
        scale: 0,
        rotate: -30,
        duration: 0.8,
        ease: "back.out(2.5)",
        scrollTrigger: { trigger: ".cat-title", start: "top 90%" },
      });
      gsap.utils.toArray<HTMLElement>(".cat-line").forEach((line) => {
        gsap.from(line.querySelectorAll(".char"), {
          yPercent: 110,
          stagger: 0.03,
          duration: 0.9,
          ease: "back.out(1.6)",
          scrollTrigger: { trigger: line, start: "top 88%" },
        });
      });
      gsap.from(".cat-count", {
        x: 40,
        autoAlpha: 0,
        duration: 0.8,
        scrollTrigger: { trigger: ".cat-title", start: "center 85%" },
      });

      // Cards rise in row by row; each burger then drops onto its checker band.
      gsap.utils.toArray<HTMLElement>(".cat-card").forEach((card, i) => {
        const tl = gsap.timeline({ scrollTrigger: { trigger: card, start: "top 88%" }, delay: (i % 3) * 0.12 });
        tl.from(card, { y: 90, rotate: i % 2 ? 3 : -3, autoAlpha: 0, duration: 0.9, ease: "power3.out" })
          .from(card.querySelector(".cat-burger"), { yPercent: -40, scale: 0.6, autoAlpha: 0, duration: 0.9, ease: "bounce.out" }, 0.25)
          .from(card.querySelector(".cat-add"), { scale: 0, rotate: -180, duration: 0.6, ease: "back.out(2.5)" }, 0.45);
      });

      // Floating cart only shows while the catalogue is on screen.
      gsap.set(".cat-cart", { scale: 0, autoAlpha: 0 });
      gsap.to(".cat-cart", {
        scale: 1,
        autoAlpha: 1,
        duration: 0.5,
        ease: "back.out(2)",
        scrollTrigger: { trigger: ".cat-grid", start: "top 80%", end: "bottom 40%", toggleActions: "play reverse play reverse" },
      });
    },
    { scope: root },
  );

  const add = contextSafe((button: HTMLElement) => {
    setCount((c) => c + 1);
    gsap.fromTo(button, { scale: 0.7, rotate: 0 }, { scale: 1, rotate: 90, duration: 0.5, ease: "back.out(3)" });
    gsap.fromTo(".cat-cart", { rotate: -12 }, { rotate: 0, duration: 0.6, ease: "elastic.out(1.2, 0.4)" });
    gsap.fromTo(".cat-cart-badge", { scale: 1.8 }, { scale: 1, duration: 0.5, ease: "back.out(3)" });
  });

  return (
    <section ref={root} id="burgers" className="relative -mt-px bg-cream px-[4vw] pb-[8vh] pt-[2vh] md:px-[2.4vw] lg:pb-[14vh] lg:pt-[10vh]">
      {/* Heading */}
      <div className="relative mb-[4vh] flex items-end justify-between gap-6 lg:mb-[8vh]">
        <div>
          <div className="cat-sticker mb-[1vw] inline-block">
            <Sticker lines={CATALOGUE.sticker} rotate={-6} className="text-[clamp(1.6rem,2.8vw,3.4rem)]" />
          </div>
          <h2 className="cat-title font-display text-[17vw] leading-[0.82] text-crav-red text-outline md:text-[11.5vw]">
            {CATALOGUE.lines.map((line) => (
              <span key={line} className="cat-line block overflow-hidden pb-[0.05em]">
                <SplitChars text={line} />
              </span>
            ))}
          </h2>
        </div>
        <p className="cat-count shrink-0 pb-[1vw] font-display text-[clamp(1.4rem,2vw,2.4rem)] uppercase text-ink">
          {CATALOGUE.items.length} items
        </p>
      </div>

      {/* Cards */}
      <ul className="cat-grid grid gap-[2.2vw] max-md:gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {CATALOGUE.items.map((item) => (
          <MenuCard key={item.name} item={item} onAdd={add} />
        ))}
      </ul>

      {/* Floating cart */}
      <a
        href="#contact"
        aria-label={`Cart, ${count} item${count === 1 ? "" : "s"}`}
        className="cat-cart fixed bottom-[3vh] right-[2.4vw] z-40 grid size-[clamp(3.5rem,4.2vw,5rem)] place-items-center rounded-full bg-crav-red text-white shadow-[0_6px_18px_rgb(0_0_0/0.25)]"
      >
        <svg viewBox="0 0 24 24" className="w-[48%]" fill="currentColor" aria-hidden>
          <path d="M3 4h2.2l2.3 10.2a2 2 0 0 0 2 1.6h7.8a2 2 0 0 0 1.9-1.4L21 8H7.1" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="10" cy="19.5" r="1.6" />
          <circle cx="17" cy="19.5" r="1.6" />
        </svg>
        <span className="cat-cart-badge absolute -right-[6%] -top-[6%] grid size-[38%] place-items-center rounded-full bg-crav-yellow font-display text-[clamp(0.9rem,1vw,1.2rem)] leading-none text-ink">
          {count}
        </span>
      </a>
    </section>
  );
}

function MenuCard({ item, onAdd }: { item: MenuItem; onAdd: (el: HTMLElement) => void }) {
  return (
    <li
      tabIndex={0}
      className="cat-card group relative flex aspect-[412/482] flex-col overflow-hidden rounded-[2rem] bg-white outline-none focus-visible:ring-4 focus-visible:ring-crav-yellow"
    >
      <button
        type="button"
        aria-label={`Add ${item.name} to cart`}
        onClick={(e) => onAdd(e.currentTarget)}
        className="cat-add absolute right-[7%] top-[6%] z-20 grid size-[10%] place-items-center rounded-full bg-crav-yellow text-white transition-colors hover:bg-crav-red"
      >
        <svg viewBox="0 0 24 24" className="w-[55%]" aria-hidden>
          <path d="M12 4v16M4 12h16" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
        </svg>
      </button>

      {/* Checker band + burger */}
      <div className="relative flex-1">
        <div className="absolute inset-x-0 top-[42%] aspect-[6/1]" style={CHECKER} />
        <div className="cat-burger absolute inset-x-[12%] inset-y-[8%]">
          <div className="relative size-full transition-transform duration-500 ease-out group-hover:-translate-y-[4%] group-hover:scale-[1.06]">
            <Image
              src={item.image}
              alt={item.name}
              fill
              sizes="(min-width: 1024px) 26vw, (min-width: 640px) 38vw, 80vw"
              className="object-contain drop-shadow-[0_14px_14px_rgb(0_0_0/0.18)]"
            />
          </div>
        </div>
      </div>

      {/* Name + price */}
      <div className="flex items-baseline justify-between gap-3 px-[7%] pb-[7%]">
        <h3 className="font-display text-[clamp(1.6rem,2.3vw,2.8rem)] leading-none text-crav-red">{item.name}</h3>
        <p className="shrink-0 font-display text-[clamp(1.6rem,2.3vw,2.8rem)] leading-none text-ink">
          <span className="text-[0.6em]">KSh</span> {item.price.toLocaleString("en-KE")}
        </p>
      </div>

      {/* Quick details: slides up over the lower card */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-[7%] bottom-[5%] z-10 translate-y-[115%] rounded-[1.4rem] border border-white/70 bg-white/55 p-[5%] font-display uppercase text-ink/80 opacity-0 shadow-[0_10px_30px_rgb(0_0_0/0.12)] backdrop-blur-md transition-[translate,opacity] duration-500 ease-[cubic-bezier(.2,.9,.25,1.15)] group-hover:translate-y-0 group-hover:opacity-100 group-focus-within:translate-y-0 group-focus-within:opacity-100 group-focus:translate-y-0 group-focus:opacity-100"
      >
        <div className="mb-[4%] flex items-baseline justify-between text-[clamp(1.05rem,1.5vw,1.8rem)] leading-none">
          <span className="tracking-[0.25em]">Quick details</span>
          <span>{item.time}</span>
        </div>
        <dl className="grid grid-cols-3 gap-[3%] text-[clamp(1rem,1.4vw,1.7rem)] leading-[1.1]">
          {(
            [
              ["Bun", item.bun],
              ["Patty", item.patty],
              ["Spice", item.spice],
            ] as const
          ).map(([label, value]) => (
            <div key={label} className="rounded-xl border border-ink/10 bg-white/50 px-[10%] py-[12%]">
              <dt className="opacity-70">{label}</dt>
              <dd className="mt-[0.3em]">{value}</dd>
            </div>
          ))}
        </dl>
        <div className="mt-[4%] flex flex-wrap gap-[3%] text-[clamp(1rem,1.3vw,1.6rem)] leading-none">
          <span className="rounded-full border border-ink/10 bg-[#f0dcc4] px-[0.8em] py-[0.5em]">Calories: {item.calories}</span>
          <span className="rounded-full border border-ink/10 bg-[#f0dcc4] px-[0.8em] py-[0.5em]">Protein: {item.protein}</span>
        </div>
      </div>
    </li>
  );
}
