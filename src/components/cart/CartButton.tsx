"use client";

import { useEffect, useRef, useState } from "react";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { useCart } from "@/lib/cart";

/**
 * Floating red cart. Shows while the burger list is on screen, and
 * everywhere once the bag has something in it. Wobbles when an item is
 * added; opens the order drawer.
 */
export default function CartButton() {
  const cart = useCart();
  const btn = useRef<HTMLButtonElement>(null);
  const [nearMenu, setNearMenu] = useState(false);
  const shown = nearMenu || cart.count > 0;
  const last = useRef(cart.count);

  useGSAP(() => {
    gsap.set(btn.current, { scale: 0, autoAlpha: 0 });
    ScrollTrigger.create({
      trigger: "#burgers .cat-grid",
      start: "top 80%",
      end: "bottom 40%",
      onToggle: (self) => setNearMenu(self.isActive),
    });
  });

  useGSAP(
    () => {
      gsap.to(btn.current, { scale: shown ? 1 : 0, autoAlpha: shown ? 1 : 0, duration: 0.5, ease: shown ? "back.out(2)" : "power2.in" });
    },
    { dependencies: [shown] },
  );

  // Little celebration each time something goes in the bag.
  useEffect(() => {
    if (cart.count > last.current) {
      gsap.fromTo(btn.current, { rotate: -14 }, { rotate: 0, duration: 0.6, ease: "elastic.out(1.2, 0.4)" });
      gsap.fromTo(".cart-badge", { scale: 1.8 }, { scale: 1, duration: 0.5, ease: "back.out(3)" });
    }
    last.current = cart.count;
  }, [cart.count]);

  return (
    <button
      ref={btn}
      type="button"
      onClick={cart.openCart}
      aria-label={`Open your order, ${cart.count} item${cart.count === 1 ? "" : "s"}`}
      aria-haspopup="dialog"
      className="invisible fixed bottom-[3vh] right-[2.4vw] z-40 grid size-[clamp(3.5rem,4.2vw,5rem)] place-items-center rounded-full bg-crav-red text-white shadow-[0_6px_18px_rgb(0_0_0/0.25)] max-md:right-4"
    >
      <svg viewBox="0 0 24 24" className="w-[48%]" fill="currentColor" aria-hidden>
        <path d="M3 4h2.2l2.3 10.2a2 2 0 0 0 2 1.6h7.8a2 2 0 0 0 1.9-1.4L21 8H7.1" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="10" cy="19.5" r="1.6" />
        <circle cx="17" cy="19.5" r="1.6" />
      </svg>
      <span className="cart-badge absolute -right-[6%] -top-[6%] grid size-[38%] min-w-5 place-items-center rounded-full bg-crav-yellow font-display text-[clamp(0.9rem,1vw,1.2rem)] leading-none text-ink">
        {cart.count}
      </span>
    </button>
  );
}
