"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { useLenis } from "lenis/react";
import { gsap, useGSAP } from "@/lib/gsap";
import { cn } from "@/lib/cn";
import { ksh, useCart } from "@/lib/cart";
import { normalisePhone, placeOrder, type Fulfilment, type OrderDetails, type PlacedOrder } from "@/lib/order";
import { ORDER, type PaymentMethod } from "@/data/content";

type Step = "bag" | "details" | "sent";

const DETAILS_KEY = "crav-details";
const BLANK: OrderDetails = { name: "", phone: "", fulfilment: "delivery", address: "", notes: "", payment: "M-Pesa" };

/**
 * Slide-in order panel: the bag (quantities, totals) → your details
 * (delivery or pickup, pay on delivery with M-Pesa or cash) → the order is
 * opened in WhatsApp, addressed to the restaurant, ready to send.
 */
export default function CartDrawer() {
  const cart = useCart();
  const { open, closeCart } = cart;
  const root = useRef<HTMLDivElement>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);
  const returnFocus = useRef<HTMLElement | null>(null);
  const lenis = useLenis();
  const [step, setStep] = useState<Step>("bag");
  const [placed, setPlaced] = useState<PlacedOrder | null>(null);

  // Page scroll stays put while the panel is open; Escape closes it.
  useEffect(() => {
    if (!open) return;
    returnFocus.current = document.activeElement as HTMLElement | null;
    lenis?.stop();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && closeCart();
    window.addEventListener("keydown", onKey);
    return () => {
      lenis?.start();
      window.removeEventListener("keydown", onKey);
      returnFocus.current?.focus?.();
    };
  }, [open, closeCart, lenis]);

  useGSAP(
    () => {
      const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
      if (cart.open) {
        tl.set(root.current, { autoAlpha: 1 })
          .fromTo(".cart-backdrop", { opacity: 0 }, { opacity: 1, duration: 0.35 })
          .fromTo(".cart-panel", { xPercent: 105 }, { xPercent: 0, duration: 0.6, ease: "expo.out" }, "<")
          .add(() => closeBtn.current?.focus(), 0.2);
      } else {
        tl.to(".cart-panel", { xPercent: 105, duration: 0.4, ease: "power2.in" })
          .to(".cart-backdrop", { opacity: 0, duration: 0.3 }, "<")
          .set(root.current, { autoAlpha: 0 });
      }
    },
    { scope: root, dependencies: [cart.open] },
  );

  const close = () => {
    cart.closeCart();
    // Start fresh next time, unless they were part-way through checkout.
    if (step === "sent") window.setTimeout(() => setStep("bag"), 450);
  };

  const title = step === "bag" ? "Your order" : step === "details" ? "Your details" : "Almost done";

  return (
    <div ref={root} className="invisible fixed inset-0 z-[90] opacity-0" aria-hidden={!cart.open}>
      <div className="cart-backdrop absolute inset-0 bg-crav-red/35 backdrop-blur-md" onClick={close} />

      <aside
        role="dialog"
        aria-modal="true"
        aria-labelledby="cart-title"
        className="cart-panel absolute inset-y-0 right-0 flex w-full max-w-[480px] flex-col bg-cream shadow-[-20px_0_60px_rgb(0_0_0/0.25)] sm:rounded-l-[2rem]"
      >
        <header className="flex items-center justify-between gap-4 border-b border-ink/10 px-6 pb-4 pt-6">
          <div className="flex items-baseline gap-3">
            {step === "details" && (
              <button
                type="button"
                onClick={() => setStep("bag")}
                className="font-display text-[1.4rem] uppercase text-ink/60 hover:text-crav-red"
                aria-label="Back to your order"
              >
                ←
              </button>
            )}
            <h2 id="cart-title" className="font-display text-[2.6rem] uppercase leading-none text-crav-red">
              {title}
            </h2>
          </div>
          <button
            ref={closeBtn}
            type="button"
            onClick={close}
            aria-label="Close"
            className="grid size-11 shrink-0 place-items-center rounded-full bg-ink/5 text-ink transition-colors hover:bg-crav-red hover:text-white"
          >
            <svg viewBox="0 0 24 24" className="w-5" aria-hidden>
              <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
            </svg>
          </button>
        </header>

        {step === "bag" && <Bag onCheckout={() => setStep("details")} onBrowse={close} />}
        {step === "details" && (
          <Details
            onPlaced={(order) => {
              setPlaced(order);
              setStep("sent");
            }}
          />
        )}
        {step === "sent" && placed && <Sent order={placed} onDone={close} />}
      </aside>
    </div>
  );
}

/* ---------- Step 1: the bag ---------- */

function Bag({ onCheckout, onBrowse }: { onCheckout: () => void; onBrowse: () => void }) {
  const cart = useCart();
  const lenis = useLenis();

  if (cart.items.length === 0) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-5 px-8 text-center">
        <p className="font-display text-[2.2rem] uppercase leading-none text-ink">Your bag is empty</p>
        <p className="font-body text-[1.3rem] leading-tight text-ink/70">Pick a burger or two and they’ll show up here.</p>
        <button
          type="button"
          onClick={() => {
            onBrowse();
            lenis?.scrollTo("#burgers", { duration: 1.4, offset: -40 });
          }}
          className="rounded-full bg-crav-red px-7 py-3 font-display text-[1.4rem] uppercase text-white transition-transform hover:scale-105"
        >
          Browse burgers
        </button>
      </div>
    );
  }

  return (
    <>
      <ul className="flex-1 space-y-3 overflow-y-auto overscroll-contain px-6 py-5" data-lenis-prevent>
        {cart.items.map((item) => (
          <li key={item.name} className="flex items-center gap-4 rounded-2xl bg-white p-3 shadow-[0_4px_14px_rgb(0_0_0/0.06)]">
            <div className="relative size-20 shrink-0">
              <Image src={item.image} alt="" fill sizes="80px" className="object-contain" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate font-display text-[1.45rem] leading-none text-crav-red">{item.name}</p>
              <p className="mt-1 font-body text-[1.1rem] text-ink/60">{ksh(item.price)} each</p>
              <div className="mt-2 flex items-center justify-between gap-2">
                <Stepper
                  qty={item.qty}
                  label={item.name}
                  onChange={(q) => cart.setQty(item.name, q)}
                />
                <p className="font-display text-[1.35rem] leading-none text-ink">{ksh(item.total)}</p>
              </div>
            </div>
          </li>
        ))}
      </ul>

      <footer className="space-y-3 border-t border-ink/10 px-6 pb-6 pt-4">
        <Row label="Subtotal" value={ksh(cart.subtotal)} strong />
        <p className="font-body text-[1.05rem] leading-tight text-ink/60">
          Delivery {ksh(ORDER.deliveryFee)} · pickup free. You pay on delivery or at pickup.
        </p>
        <button
          type="button"
          onClick={onCheckout}
          className="w-full rounded-full bg-crav-red py-4 font-display text-[1.6rem] uppercase text-white shadow-[0_5px_0_#b80f0c] transition-transform hover:scale-[1.02] active:translate-y-1 active:shadow-[0_2px_0_#b80f0c]"
        >
          Checkout · {ksh(cart.subtotal)}
        </button>
      </footer>
    </>
  );
}

function Stepper({ qty, label, onChange }: { qty: number; label: string; onChange: (q: number) => void }) {
  const btn =
    "grid size-9 place-items-center rounded-full bg-crav-yellow font-display text-[1.4rem] leading-none text-ink transition-colors hover:bg-crav-red hover:text-white";
  return (
    <div className="flex items-center gap-2">
      <button type="button" className={btn} onClick={() => onChange(qty - 1)} aria-label={qty === 1 ? `Remove ${label}` : `One less ${label}`}>
        {qty === 1 ? (
          <svg viewBox="0 0 24 24" className="w-4" aria-hidden>
            <path d="M5 7h14M10 7V5h4v2M7 7l1 12h8l1-12" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinejoin="round" />
          </svg>
        ) : (
          <svg viewBox="0 0 24 24" className="w-4" aria-hidden>
            <path d="M5 12h14" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
          </svg>
        )}
      </button>
      <span className="w-6 text-center font-display text-[1.4rem] leading-none" aria-live="polite" aria-label={`${qty} ${label}`}>
        {qty}
      </span>
      <button type="button" className={btn} onClick={() => onChange(qty + 1)} aria-label={`One more ${label}`}>
        <svg viewBox="0 0 24 24" className="w-4" aria-hidden>
          <path d="M12 5v14M5 12h14" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
        </svg>
      </button>
    </div>
  );
}

function Row({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return (
    <div className={cn("flex items-baseline justify-between font-display uppercase", strong ? "text-[1.6rem] text-ink" : "text-[1.3rem] text-ink/70")}>
      <span>{label}</span>
      <span>{value}</span>
    </div>
  );
}

/* ---------- Step 2: details ---------- */

function loadDetails(): OrderDetails {
  try {
    return { ...BLANK, ...(JSON.parse(localStorage.getItem(DETAILS_KEY) ?? "{}") as Partial<OrderDetails>), notes: "" };
  } catch {
    return BLANK;
  }
}

function Details({ onPlaced }: { onPlaced: (order: PlacedOrder) => void }) {
  const cart = useCart();
  // Only mounted on the client (inside the open drawer), so reading storage here is safe.
  const [d, setD] = useState<OrderDetails>(loadDetails);
  const [errors, setErrors] = useState<Partial<Record<keyof OrderDetails, string>>>({});
  const set = <K extends keyof OrderDetails>(key: K, value: OrderDetails[K]) => {
    setD((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => ({ ...prev, [key]: undefined }));
  };

  const fee = d.fulfilment === "delivery" ? ORDER.deliveryFee : 0;

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const next: typeof errors = {};
    if (d.name.trim().length < 2) next.name = "Please enter your name.";
    if (!normalisePhone(d.phone)) next.phone = "Enter a Kenyan mobile number, e.g. 0712 345 678.";
    if (d.fulfilment === "delivery" && d.address.trim().length < 4) next.address = "Where should we deliver?";
    setErrors(next);
    if (Object.keys(next).length) {
      document.getElementById(`order-${Object.keys(next)[0]}`)?.focus();
      return;
    }

    const order = placeOrder(cart.items, cart.subtotal, d);
    // Opened straight from the click so pop-up blockers allow it.
    window.open(order.whatsappUrl, "_blank", "noopener");
    try {
      const { name, phone, fulfilment, address, payment } = d;
      localStorage.setItem(DETAILS_KEY, JSON.stringify({ name, phone, fulfilment, address, payment }));
    } catch {
      // Not remembering details is fine.
    }
    cart.clear();
    onPlaced(order);
  };

  return (
    <form onSubmit={submit} noValidate className="flex min-h-0 flex-1 flex-col">
      <div className="flex-1 space-y-5 overflow-y-auto overscroll-contain px-6 py-5" data-lenis-prevent>
        <Field id="order-name" label="Name" error={errors.name}>
          <input
            id="order-name"
            value={d.name}
            onChange={(e) => set("name", e.target.value)}
            autoComplete="name"
            className={input(errors.name)}
            aria-invalid={!!errors.name}
            aria-describedby={errors.name ? "order-name-error" : undefined}
          />
        </Field>

        <Field id="order-phone" label="Phone (M-Pesa)" error={errors.phone}>
          <input
            id="order-phone"
            type="tel"
            inputMode="tel"
            value={d.phone}
            onChange={(e) => set("phone", e.target.value)}
            autoComplete="tel"
            placeholder="0712 345 678"
            className={input(errors.phone)}
            aria-invalid={!!errors.phone}
            aria-describedby={errors.phone ? "order-phone-error" : undefined}
          />
        </Field>

        <Choice<Fulfilment>
          legend="How do you want it?"
          value={d.fulfilment}
          onChange={(v) => set("fulfilment", v)}
          options={[
            { value: "delivery", label: "Delivery", hint: ksh(ORDER.deliveryFee) },
            { value: "pickup", label: "Pickup", hint: "Free" },
          ]}
        />

        {d.fulfilment === "delivery" ? (
          <Field id="order-address" label="Delivery address" error={errors.address}>
            <textarea
              id="order-address"
              rows={2}
              value={d.address}
              onChange={(e) => set("address", e.target.value)}
              autoComplete="street-address"
              placeholder="Estate / building, street, area"
              className={cn(input(errors.address), "resize-none")}
              aria-invalid={!!errors.address}
              aria-describedby={errors.address ? "order-address-error" : undefined}
            />
          </Field>
        ) : (
          <p className="rounded-2xl bg-white px-4 py-3 font-body text-[1.15rem] leading-tight text-ink/80">
            Pick up at <strong className="font-normal text-ink">{ORDER.pickupAddress}</strong>. {ORDER.hours}.
          </p>
        )}

        <Choice<PaymentMethod>
          legend={`Pay on ${d.fulfilment === "delivery" ? "delivery" : "pickup"} with`}
          value={d.payment}
          onChange={(v) => set("payment", v)}
          options={ORDER.payments.map((p) => ({ value: p, label: p }))}
        />

        <Field id="order-notes" label="Notes (optional)">
          <input
            id="order-notes"
            value={d.notes}
            onChange={(e) => set("notes", e.target.value)}
            placeholder="No onions, extra sauce, gate code…"
            className={input()}
          />
        </Field>
      </div>

      <footer className="space-y-2 border-t border-ink/10 px-6 pb-6 pt-4">
        <Row label={`Items (${cart.count})`} value={ksh(cart.subtotal)} />
        <Row label={d.fulfilment === "delivery" ? "Delivery" : "Pickup"} value={fee ? ksh(fee) : "Free"} />
        <Row label="Total" value={ksh(cart.subtotal + fee)} strong />
        <button
          type="submit"
          disabled={cart.items.length === 0}
          className="mt-2 flex w-full items-center justify-center gap-3 rounded-full bg-[#1fa855] py-4 font-display text-[1.5rem] uppercase text-white shadow-[0_5px_0_#147a3c] transition-transform hover:scale-[1.02] active:translate-y-1 active:shadow-[0_2px_0_#147a3c] disabled:opacity-50"
        >
          <WhatsAppIcon className="w-6" />
          Send order on WhatsApp
        </button>
        <p className="text-center font-body text-[1rem] leading-tight text-ink/55">
          Opens WhatsApp with your order filled in. Just hit send.
        </p>
      </footer>
    </form>
  );
}

const input = (error?: string) =>
  cn(
    "w-full rounded-2xl border-2 bg-white px-4 py-3 font-body text-[1.25rem] text-ink outline-none transition-colors placeholder:text-ink/35 focus:border-crav-red",
    error ? "border-crav-red" : "border-transparent",
  );

function Field({ id, label, error, children }: { id: string; label: string; error?: string; children: React.ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block font-display text-[1.25rem] uppercase text-ink/75">
        {label}
      </label>
      {children}
      {error && (
        <p id={`${id}-error`} className="mt-1 font-body text-[1.05rem] text-crav-red">
          {error}
        </p>
      )}
    </div>
  );
}

function Choice<T extends string>({
  legend,
  value,
  onChange,
  options,
}: {
  legend: string;
  value: T;
  onChange: (v: T) => void;
  options: { value: T; label: string; hint?: string }[];
}) {
  return (
    <fieldset>
      <legend className="mb-1.5 font-display text-[1.25rem] uppercase text-ink/75">{legend}</legend>
      <div className="grid grid-cols-2 gap-3">
        {options.map((o) => (
          <label
            key={o.value}
            className={cn(
              "flex cursor-pointer items-baseline justify-between gap-2 rounded-2xl border-2 bg-white px-4 py-3 transition-colors has-[:focus-visible]:ring-4 has-[:focus-visible]:ring-crav-yellow",
              value === o.value ? "border-crav-red" : "border-transparent hover:border-ink/15",
            )}
          >
            <input type="radio" name={legend} value={o.value} checked={value === o.value} onChange={() => onChange(o.value)} className="sr-only" />
            <span className="font-display text-[1.4rem] uppercase leading-none text-ink">{o.label}</span>
            {o.hint && <span className="font-body text-[1.05rem] text-ink/60">{o.hint}</span>}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

/* ---------- Step 3: sent ---------- */

function Sent({ order, onDone }: { order: PlacedOrder; onDone: () => void }) {
  const delivery = order.details.fulfilment === "delivery";
  return (
    <div className="flex flex-1 flex-col overflow-y-auto px-6 py-6" data-lenis-prevent>
      <div className="mx-auto grid size-20 place-items-center rounded-full bg-[#1fa855] text-white">
        <svg viewBox="0 0 24 24" className="w-10" aria-hidden>
          <path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>
      <p className="mt-4 text-center font-display text-[1.3rem] uppercase tracking-widest text-ink/60">Order {order.id}</p>
      <p className="mt-1 text-center font-display text-[2.1rem] uppercase leading-none text-ink">Send it on WhatsApp</p>
      <p className="mx-auto mt-3 max-w-[32ch] text-center font-body text-[1.2rem] leading-tight text-ink/75">
        We opened WhatsApp with your order filled in. Hit send there and we’ll confirm it in a few minutes. You pay{" "}
        {order.details.payment === "M-Pesa" ? "by M-Pesa" : "in cash"} on {delivery ? "delivery" : "pickup"}.
      </p>

      <ul className="mt-6 space-y-1 rounded-2xl bg-white px-4 py-3 font-body text-[1.15rem] text-ink/80">
        {order.items.map((i) => (
          <li key={i.name} className="flex justify-between gap-3">
            <span>
              {i.qty} × {i.name}
            </span>
            <span>{ksh(i.total)}</span>
          </li>
        ))}
        <li className="flex justify-between gap-3 border-t border-ink/10 pt-1">
          <span>{delivery ? "Delivery" : "Pickup"}</span>
          <span>{order.deliveryFee ? ksh(order.deliveryFee) : "Free"}</span>
        </li>
        <li className="flex justify-between gap-3 font-display text-[1.4rem] uppercase text-ink">
          <span>Total</span>
          <span>{ksh(order.total)}</span>
        </li>
      </ul>

      <div className="mt-auto space-y-3 pt-6">
        <a
          href={order.whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex w-full items-center justify-center gap-3 rounded-full bg-[#1fa855] py-4 font-display text-[1.4rem] uppercase text-white transition-transform hover:scale-[1.02]"
        >
          <WhatsAppIcon className="w-6" />
          WhatsApp didn’t open? Tap here
        </a>
        <button
          type="button"
          onClick={onDone}
          className="w-full rounded-full py-3 font-display text-[1.4rem] uppercase text-ink/70 ring-1 ring-ink/20 transition-colors hover:bg-white"
        >
          Done
        </button>
      </div>
    </div>
  );
}

function WhatsAppIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden>
      <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.3-.4.8-1.2.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.8 12 12 0 0 0 4.6 4.1c1.7.7 2.4.8 3.2.7a2.8 2.8 0 0 0 1.8-1.3 2.3 2.3 0 0 0 .2-1.3c-.1-.1-.3-.2-.5-.3Z" />
    </svg>
  );
}
