"use client";

import { useRef, type CSSProperties } from "react";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { FOOTER, FOOTER_LINKS } from "@/data/content";
import CheeseChunk from "@/components/illustrations/CheeseChunk";
import IngredientPhoto from "@/components/ui/IngredientPhoto";
import SplitChars from "@/components/ui/SplitChars";

/** Launch order: lettuce, tomato, cheese, then the patty. */
const DROPS = [
  // foot: share of the photo's height that is see-through below the food,
  // so it can sink that far and sit visibly on the letter.
  { name: "Lettuce", size: "11vw", foot: 0.03 },
  { name: "Tomato", size: "9.5vw", foot: 0.04 },
  { name: "Cheese", size: "11vw", foot: 0.02 }, // drawn chunk, not the slice photo
  { name: "Patty", size: "12vw", foot: 0.035 },
] as const;

/** Seconds between one ingredient being thrown and the next. */
const STAGGER = 0.7;
/** Each ingredient is thrown again once every round of all four. */
const PERIOD = DROPS.length * STAGGER;

export default function Footer() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    (_, contextSafe) => {
      // "top bottom" so it still fires when the page ends before the stage reaches 85%.
      const trigger = { trigger: ".footer-stage", start: "top bottom" };

      gsap.from(".footer-brand .char", {
        yPercent: 100,
        rotate: (i) => (i % 2 ? 8 : -8),
        scale: 0.6,
        duration: 1,
        stagger: 0.08,
        ease: "back.out(1.6)",
        scrollTrigger: trigger,
      });

      const stage = root.current!.querySelector<HTMLElement>(".footer-stage")!;
      const brand = stage.querySelector<HTMLElement>(".footer-brand")!;
      const baseline = stage.querySelector<HTMLElement>(".footer-baseline")!;
      const chars = gsap.utils.toArray<HTMLElement>(".footer-brand .char", stage);
      const drops = gsap.utils.toArray<HTMLElement>(".footer-drop");
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
      let loops: gsap.core.Timeline[] = [];
      let tops: number[] = [];
      let active = false;

      /**
       * Height of the logo's top edge (white outline included) in every pixel
       * column of the stage, found by drawing each letter on a scratch canvas.
       * Columns between letters are Infinity.
       */
      const measure = () => {
        const cs = getComputedStyle(brand);
        const fontSize = parseFloat(cs.fontSize);
        const stroke = parseFloat(cs.getPropertyValue("-webkit-text-stroke-width")) || fontSize * 0.07;
        const base = baseline.offsetTop; // the 0-height marker sits on the text baseline
        // Canvas and DOM text rendering differ by a hair; nudge down so the food touches.
        const sink = fontSize * 0.018;
        const tops = new Array<number>(Math.ceil(stage.offsetWidth)).fill(Infinity);
        const canvas = document.createElement("canvas");
        const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
        const pad = Math.ceil(stroke);
        const originY = Math.ceil(fontSize * 1.2);

        chars.forEach((c) => {
          const w = Math.ceil(c.offsetWidth);
          canvas.width = w + pad * 2;
          canvas.height = originY + pad;
          ctx.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
          ctx.lineWidth = stroke;
          ctx.lineJoin = "round";
          ctx.strokeText(c.textContent ?? "", pad, originY);
          ctx.fillText(c.textContent ?? "", pad, originY);
          const { data } = ctx.getImageData(0, 0, canvas.width, canvas.height);
          for (let col = 0; col < canvas.width; col++) {
            const x = Math.round(c.offsetLeft) - pad + col;
            if (x < 0 || x >= tops.length) continue;
            for (let row = 0; row < canvas.height; row++) {
              if (data[(row * canvas.width + col) * 4 + 3] > 128) {
                tops[x] = Math.min(tops[x], base - (originY - row) + sink);
                break;
              }
            }
          }
        });
        return tops;
      };

      /** A random spot above the letters for the peak of the throw. */
      const peak = (el: HTMLElement, foot: number) => {
        const w = el.offsetWidth;
        const span = Math.max(4, Math.round(w * 0.5)); // the middle of the food reaches the letter
        for (let t = 0; t < 40; t++) {
          const cx = gsap.utils.random(w / 2 + 30, tops.length - w / 2 - 30);
          const top = Math.min(...tops.slice(Math.round(cx - span / 2), Math.round(cx + span / 2)));
          // Peak well clear of the letters: a random 25-42% of the stage height above them.
          const lift = gsap.utils.random(0.25, 0.42) * stage.offsetHeight;
          const rest = top - el.offsetHeight * (1 - foot); // sitting on the letter
          if (Number.isFinite(top)) return { x: cx - w / 2, y: rest - lift, rest };
        }
        return { x: tops.length / 2 - w / 2, y: 0, rest: 0 };
      };

      /**
       * One throw, like tossing it in the air: launched from the bottom of the
       * page, it climbs and slows under gravity, reaches the top of a letter,
       * turns straight back and falls to wherever its sideways speed carries it,
       * spinning steadily the whole way. It only fades just before the bottom.
       * Every throw re-rolls its path, and each ingredient repeats once a round
       * so the order stays lettuce, tomato, cheese, patty.
       */
      const toss = contextSafe!((el: HTMLElement, i: number, delay: number): gsap.core.Timeline => {
        const width = stage.offsetWidth;
        const floor = stage.offsetHeight + 20; // just below the bottom of the page
        const top = peak(el, DROPS[i].foot);
        const tl = gsap.timeline({ delay, paused: !active, onComplete: () => void (loops[i] = toss(el, i, 0)) });

        if (reduced.matches) {
          // Reduced motion: no throw or spin, just a gentle fade in and out.
          tl.set(el, { x: top.x, y: top.rest, rotate: 0 })
            .to(el, { autoAlpha: 1, duration: 0.6, ease: "sine.inOut" })
            .to(el, { autoAlpha: 0, duration: 0.6, ease: "sine.inOut" }, "+=0.8");
        } else {
          const up = gsap.utils.random(0.95, 1.1); // seconds to the peak; the fall takes the same
          const half = el.offsetWidth / 2;
          // Thrown from anywhere along the bottom, corners included, at an angle.
          const fromX = gsap.utils.clamp(-0.08 * width - half, 1.08 * width - half, top.x + gsap.utils.random(-0.35, 0.35) * width);
          const toX = top.x * 2 - fromX; // constant sideways speed: lands as far past the peak as it started before it
          const dir = Math.random() < 0.5 ? -1 : 1;

          tl.set(el, { x: fromX, y: floor, rotate: gsap.utils.random(-40, 40), autoAlpha: 1 })
            .to(el, { x: toX, duration: up * 2, ease: "none" }, 0)
            .to(el, { y: top.y, duration: up, ease: "power1.out" }, 0) // power1 = quadratic, i.e. real gravity
            .to(el, { y: floor, duration: up, ease: "power1.in" }, up)
            .to(el, { rotate: `+=${dir * gsap.utils.random(110, 200)}`, duration: up * 2, ease: "none" }, 0)
            .to(el, { autoAlpha: 0, duration: up * 0.1, ease: "none" }, up * 1.9); // fade in the last stretch of the fall
        }
        // Pad to one round so the next throw of this ingredient keeps its turn.
        return tl.to({}, { duration: Math.max(0, PERIOD - tl.duration()) });
      });

      const build = contextSafe!(() => {
        loops.forEach((l) => l.kill());
        tops = measure();
        gsap.set(drops, { left: 0, top: 0, transformOrigin: "50% 50%", autoAlpha: 0 });
        loops = drops.map((el, i) => toss(el, i, i * STAGGER));
      });

      // Measuring the letters (a canvas per letter) is the costly part, so it
      // waits until the footer is getting close instead of running at page load.
      let built = false;
      const rebuild = () => built && build();
      gsap.set(drops, { autoAlpha: 0 });
      ScrollTrigger.create({
        trigger: stage,
        start: "top bottom+=60%",
        once: true,
        onEnter: () => {
          built = true;
          document.fonts.ready.then(build);
        },
      });
      ScrollTrigger.addEventListener("refresh", rebuild);
      reduced.addEventListener("change", rebuild);
      ScrollTrigger.create({
        trigger: stage,
        start: "top bottom",
        end: "bottom top",
        onToggle: (self) => {
          active = self.isActive;
          loops.forEach((l) => (active ? l.play() : l.pause()));
        },
      });

      gsap.from(".footer-row > *", {
        y: 30,
        autoAlpha: 0,
        stagger: 0.08,
        duration: 0.8,
        scrollTrigger: { trigger: root.current, start: "top 85%" },
      });

      return () => {
        ScrollTrigger.removeEventListener("refresh", rebuild);
        reduced.removeEventListener("change", rebuild);
        loops.forEach((l) => l.kill());
      };
    },
    { scope: root },
  );

  return (
    <footer ref={root} id="contact" className="relative overflow-hidden bg-cream px-[4vw] pt-[6vh] md:px-[2.4vw] md:pt-[12vh]">
      <div className="footer-row relative z-30 flex flex-wrap items-center justify-between gap-6 border-b border-ink/20 pb-5">
        <ul className="flex gap-[clamp(1rem,2vw,2.5rem)]">
          {FOOTER_LINKS.map((l) => (
            <li key={l.label}>
              <a href={l.href} className="font-display text-[clamp(1.4rem,2.1vw,2.6rem)] uppercase text-ink hover:text-crav-red">
                {l.label}
              </a>
            </li>
          ))}
        </ul>
        <p className="font-display text-[clamp(1.3rem,2vw,2.4rem)] uppercase text-ink">{FOOTER.copyright}</p>
      </div>
      <p className="footer-row relative z-30 mt-5 font-display text-[clamp(1.2rem,1.7vw,2rem)] uppercase text-ink/75">
        <span>{FOOTER.tagline}</span>
      </p>

      <div className="footer-stage relative mt-[14vw] pb-[1.5vw] md:mt-[5vw]">
        <h2 className="footer-brand whitespace-nowrap text-center font-logo text-[36.5vw] leading-[0.95] tracking-[0] text-crav-red outline-letters [--outline-w:0.07em]">
          <SplitChars text={FOOTER.brand} />
          <span aria-hidden className="footer-baseline inline-block h-0 w-0" />
        </h2>

        {DROPS.map(({ name, size }, i) => (
          <div key={i} className="footer-drop pointer-events-none invisible absolute z-20 w-[17vw] md:w-(--w)" style={{ "--w": size } as CSSProperties}>
            <div className="soft-shadow">
              {name === "Cheese" ? (
                <CheeseChunk className="h-auto w-full" />
              ) : (
                <IngredientPhoto name={name} sizes={`(max-width: 768px) 17vw, ${size}`} className="h-auto w-full" />
              )}
            </div>
          </div>
        ))}
      </div>
    </footer>
  );
}
