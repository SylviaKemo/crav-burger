"use client";

import { useEffect, useRef, useState } from "react";
import { useLenis } from "lenis/react";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { useLoader } from "@/providers/LoaderProvider";
import BurgerIcon from "@/components/illustrations/BurgerIcon";
import { PRELOADER_TEXT } from "@/data/content";

/**
 * Full-screen red intro: bouncing burger + progress bar, then two
 * curved curtains (red, then maroon) sweep up to reveal the page.
 */
export default function Preloader() {
  const root = useRef<HTMLDivElement>(null);
  const { isLoaded, markLoaded } = useLoader();
  const [done, setDone] = useState(false);
  const lenis = useLenis();

  // Freeze scrolling while the loader is on screen.
  useEffect(() => {
    if (!lenis) return;
    if (done) lenis.start();
    else lenis.stop();
  }, [lenis, done]);

  useGSAP(
    () => {
      if ("scrollRestoration" in history) history.scrollRestoration = "manual";
      window.scrollTo(0, 0);
      document.documentElement.classList.add("is-loading");

      const tl = gsap.timeline({
        defaults: { ease: "power3.out" },
        onComplete: () => {
          document.documentElement.classList.remove("is-loading");
          setDone(true);
          ScrollTrigger.refresh();
        },
      });

      tl.from(".pl-burger", { scale: 0, rotate: -40, duration: 0.9, ease: "back.out(2)" })
        .from(".pl-text", { yPercent: 120, autoAlpha: 0, duration: 0.6 }, "-=0.4")
        .to(".pl-bar", { scaleX: 1, duration: 2.2, ease: "power2.inOut" }, "<")
        .to(".pl-burger", { y: -26, duration: 0.28, repeat: 5, yoyo: true, ease: "sine.inOut" }, "<")
        .to(".pl-content", { autoAlpha: 0, y: -40, duration: 0.45, ease: "power2.in" })
        .add(markLoaded)
        .to(".pl-red", { yPercent: -120, duration: 1.1, ease: "power4.inOut" }, "<")
        .to(".pl-maroon", { yPercent: -120, duration: 1.1, ease: "power4.inOut" }, "<0.12");
    },
    { scope: root },
  );

  if (done && isLoaded) return null;

  return (
    <div ref={root} className="fixed inset-0 z-[100]" aria-live="polite" aria-busy={!done}>
      {/* back curtain */}
      <div className="pl-maroon absolute inset-0 bg-maroon">
        <div className="absolute left-[-25%] top-full h-[22vh] w-[150%] -translate-y-1/2 rounded-[50%] bg-maroon" />
      </div>

      {/* front curtain */}
      <div className="pl-red absolute inset-0 bg-crav-red">
        <div className="absolute left-[-25%] top-full h-[22vh] w-[150%] -translate-y-1/2 rounded-[50%] bg-crav-red" />

        <div className="pl-content flex h-full flex-col items-center justify-center gap-[8vh] px-6">
          <BurgerIcon className="pl-burger w-[clamp(110px,13vw,220px)]" />
          <p className="overflow-hidden text-center font-display text-[clamp(1.8rem,3.4vw,3.9rem)] uppercase text-cream">
            <span className="pl-text inline-block">{PRELOADER_TEXT}</span>
          </p>
        </div>

        <div className="absolute inset-x-0 bottom-0 h-2 bg-maroon/30">
          <div className="pl-bar h-full origin-left scale-x-0 bg-crav-yellow" />
        </div>
      </div>
    </div>
  );
}
