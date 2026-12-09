# CRAV — Sizzling Smashed Burgers

A playful, animation-heavy burger landing page built with **Next.js (App Router) · React · TypeScript · Tailwind CSS v4 · GSAP · Lenis**.

## Getting started

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # production build
```

## Project structure

```
src/
├── app/
│   ├── layout.tsx           # <html>, fonts, global providers
│   ├── page.tsx             # composes the page from sections
│   └── globals.css          # design tokens (@theme) + utilities
│
├── components/
│   ├── cart/                # ordering
│   │   ├── CartButton.tsx   #   floating cart with item count
│   │   └── CartDrawer.tsx   #   bag → details → send order on WhatsApp
│   ├── effects/             # site-wide effects
│   │   └── CustomCursor.tsx #   ingredient-trail cursor
│   ├── layout/              # chrome around the content
│   │   ├── Header.tsx       #   hide-on-scroll header
│   │   ├── MenuDropdown.tsx #   blurred menu overlay
│   │   ├── Logo.tsx
│   │   └── Footer.tsx       #   giant CRAV + jumping ingredients
│   ├── sections/            # one file per page section, top to bottom
│   │   ├── Hero.tsx         #   "THE BURGER"
│   │   ├── Intro.tsx        #   "JUICY CHEESY FULLY LOADED" + photo fan
│   │   ├── Experience.tsx   #   red "FOOD THAT FEELS GOOD" + googly burger
│   │   ├── FullBleed.tsx    #   full-width zooming photo
│   │   ├── Layers.tsx       #   "EVERY LAYER…" + parallax ingredients
│   │   ├── Catalogue.tsx    #   "OUR FINEST BURGER PICKS" menu cards (+ adds to the order)
│   │   └── FeelTheChange.tsx
│   ├── illustrations/       # hand-built SVG art and overlays
│   │   ├── GooglyEyes.tsx   #   blinking eyes over a photo that follow the pointer
│   │   └── CheeseChunk.tsx  #   drawn cheese wedge (footer toss)
│   └── ui/                  # small reusable building blocks
│       ├── Sticker.tsx      #   die-cut text stickers
│       ├── OrderButton.tsx
│       ├── IngredientPhoto.tsx # lettuce / tomato / cheese / patty photos
│       ├── SplitChars.tsx   #   splits text into animatable .char spans
│       └── WaveDivider.tsx  #   morphing wave section edges
│
├── data/
│   └── content.ts           # ALL copy, links, cities & image URLs
│
├── lib/
│   ├── gsap.ts              # registers GSAP plugins once, re-exports them
│   ├── cart.ts              # shared cart store (saved in localStorage), useCart()
│   ├── order.ts             # phone check + builds the WhatsApp order message
│   ├── fonts.ts             # next/font definitions
│   └── cn.ts                # className helper
│
└── providers/
    ├── index.tsx            # wraps the app in its providers
    └── SmoothScrollProvider.tsx  # Lenis driven by GSAP's ticker
```

## How the animation stack fits together

- **Lenis** handles smooth scrolling. It is driven by `gsap.ticker` (see `SmoothScrollProvider.tsx`) and calls `ScrollTrigger.update()` on every scroll, so GSAP and Lenis stay in sync on the same frame.
- **GSAP** is always imported from `@/lib/gsap` so plugins (`ScrollTrigger`, `useGSAP`) are registered once.
- Every component animates inside `useGSAP(() => …, { scope })`, which scopes selectors to the component and cleans up automatically on unmount.
- There is no loading screen. The first-screen intro (header drop, hero letters, burger pop, stickers, copy, CRAV) is plain CSS in `globals.css`, so it plays from the very first paint without waiting for JavaScript. GSAP then only adds scroll-linked motion, and never on the same element as a CSS intro animation.
- The footer only measures its letters (for the ingredient toss) once you scroll near it.

## Ordering

1. The yellow **+** on a burger card adds it to the bag; the floating red cart shows the count and opens the order panel.
2. **Your order**: change quantities or remove items, see the subtotal.
3. **Your details**: name, Kenyan mobile number, delivery (address) or pickup, pay with M-Pesa or cash on delivery / pickup, optional notes. Name, phone and address are remembered on that device for next time.
4. **Send order on WhatsApp** opens WhatsApp with the full order (items, totals, customer details, order number like `CRV-7K2QF`) addressed to the restaurant. The customer just hits send.

Settings live in `ORDER` in `src/data/content.ts`: the restaurant's WhatsApp number (**currently a placeholder, `254700000000`: replace it**), the delivery fee, the pickup address and opening hours. Prices are the `price` values in `CATALOGUE`.

## Editing content

- Text, links, city cards and photo URLs: `src/data/content.ts`.
- Colours and fonts: the `@theme` block in `src/app/globals.css` and `src/lib/fonts.ts`.
- Images: the burger cut-outs live in `public/images/` and the ingredient photos in `public/images/ingredients/` (listed in `INGREDIENT_IMAGES`). Photos come from Unsplash (allowed in `next.config.ts`); swap in your own brand photography by changing the URLs in `content.ts`.
