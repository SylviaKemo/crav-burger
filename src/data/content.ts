/**
 * All copy, links and image sources for the site live here,
 * so content can be edited without touching components.
 */

/** Builds an Unsplash CDN URL (next/image appends width/quality). */
const unsplash = (id: string) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=1600&q=80`;

export const IMAGES = {
  /** Transparent cut-outs (public/images) */
  heroBurger: "/images/burger-hero.webp",
  /** Experience section: towering burger with cartoon gloves baked in. */
  handsBurger: "/images/burger-hands.webp",
  burgerMascot: "/images/mascot-burger.webp",
  friesMascot: "/images/mascot-fries.webp",
  /** Line-art burger taking a selfie (Intro section mascot). */
  selfieMascot: "/images/mascot-selfie.webp",

  /** Photography */
  introLeft: "/images/intro-diner.webp",
  introMiddle: unsplash("1594212699903-ec8a3eca50f5"),
  introRight: "/images/intro-hand.webp",
  fullBleed: "/images/full-bleed.webp",
  feelTheChange: "/images/feel-boy.webp",
  /** Red line-art kid eating a burger (Feel It section sticker). */
  feelSticker: "/images/feel-kid-sticker.webp",
} as const;

/** Transparent ingredient photos, in cursor-trail order (head first). */
export const INGREDIENT_IMAGES = [
  { name: "Lettuce", src: "/images/ingredients/lettuce.webp", width: 507, height: 388 },
  { name: "Tomato", src: "/images/ingredients/tomato.webp", width: 365, height: 322 },
  { name: "Cheese", src: "/images/ingredients/cheese.webp", width: 506, height: 245 },
  { name: "Patty", src: "/images/ingredients/patty.webp", width: 450, height: 257 },
] as const;

export type IngredientName = (typeof INGREDIENT_IMAGES)[number]["name"];

export type NavLink = { label: string; href: string };

export const NAV_LINKS: NavLink[] = [
  { label: "Home", href: "#home" },
  { label: "Burgers", href: "#burgers" },
  { label: "Our Story", href: "#story" },
  { label: "Locations", href: "#locations" },
  { label: "Contact", href: "#contact" },
];

export const FOOTER_LINKS: NavLink[] = [
  { label: "Home", href: "#home" },
  { label: "Burgers", href: "#burgers" },
  { label: "Spices", href: "#layers" },
  { label: "Contact", href: "#contact" },
];

export const HERO = {
  titleLeft: "THE",
  titleRight: "BURGER",
  stickerLeft: ["Smashed", "Fresh"],
  stickerRight: ["Bold", "Flavor"],
  copyLeft:
    "Smashed hot on the flat top, our prime patties lock in ultimate juiciness under a caramelized crust.",
  copyRight:
    "Topped with melted cheddar and our signature chili honey glaze crafted to satisfy your cravings since 1997.",
  brand: "CRAV",
  badge: "Top Classic",
};

export const INTRO = {
  lines: ["JUICY CHEESY", "FULLY LOADED"],
  copy: "CRAV is back and bolder than ever. Honoring our rich roots, we bring you the ultimate smashed experience fully loaded, hot, and crafted fresh.",
  cta: "Order Now",
};

export const EXPERIENCE = {
  sticker: "Experience",
  lines: ["FOOD THAT", "FEELS GOOD"],
  badge: ["Bold", "Flavour"],
  statsLeft: ["450 KCAL", "HIGH PROTEIN", "FRESH INGREDIENTS"],
  statsRight: ["100% ORGANIC", "ZERO GUILT", "TRUE TASTE"],
};

export const LAYERS = {
  sticker: "Pure Quality",
  lines: ["EVERY LAYER", "PACKED WITH", "SIGNATURE", "FLAVOR"],
};

export type MenuItem = {
  name: string;
  /** In Kenyan shillings (KSh). */
  price: number;
  /** Transparent cut-out (public/images/menu). */
  image: string;
  time: string;
  bun: string;
  patty: string;
  spice: string;
  calories: number;
  protein: string;
};

export const CATALOGUE = {
  sticker: "The Best",
  lines: ["OUR FINEST", "BURGER PICKS"],
  items: [
    { name: "Classic Burger", price: 1250, image: "/images/menu/classic.webp", time: "10–12 min", bun: "Brioche", patty: "Beef", spice: "Mild", calories: 720, protein: "32G" },
    { name: "Spicy Jalapeño Burger", price: 1450, image: "/images/menu/spicy-jalapeno.webp", time: "12–14 min", bun: "Brioche", patty: "Beef", spice: "Hot", calories: 810, protein: "34G" },
    { name: "Bacon Cheese Burger", price: 1650, image: "/images/menu/bacon-cheese.webp", time: "12–15 min", bun: "Seeded", patty: "Beef", spice: "Mild", calories: 940, protein: "41G" },
    { name: "Veggie Delight Burger", price: 1150, image: "/images/menu/veggie-delight.webp", time: "8–10 min", bun: "Brioche", patty: "Veggie", spice: "Mild", calories: 620, protein: "17G" },
    { name: "BBQ Ranch Burger", price: 1550, image: "/images/menu/bbq-ranch.webp", time: "12–14 min", bun: "Sesame", patty: "Beef", spice: "Medium", calories: 860, protein: "36G" },
    { name: "Mushroom Swiss Burger", price: 1600, image: "/images/menu/mushroom-swiss.webp", time: "11–13 min", bun: "Sesame", patty: "Beef", spice: "Mild", calories: 780, protein: "33G" },
  ] satisfies MenuItem[],
};

/**
 * Ordering. Checkout sends the order to the restaurant on WhatsApp and the
 * customer pays on delivery / at pickup.
 */
export const ORDER = {
  /** Restaurant WhatsApp number, international format, digits only. PLACEHOLDER: replace with the real one. */
  whatsapp: "254700000000",
  /** Flat delivery fee in KSh; pickup is free. */
  deliveryFee: 200,
  pickupAddress: "CRAV, Westlands, Nairobi",
  hours: "Open daily · 11am – late",
  payments: ["M-Pesa", "Cash"] as const,
};

export type PaymentMethod = (typeof ORDER.payments)[number];

export const FEEL = {
  sticker: "Feel It",
  lines: ["FEEL THE", "CHANGE"],
  copy: "Smashed for the bold, built for the hungry. Dive into a legendary craft experience where every crispy edge and juicy layer rules.",
  cta: "Order Now",
};

export const FOOTER = {
  tagline: "Smashed patties · Toasted buns · Est. 1997",
  copyright: "© 2026 CRAV — All rights reserved",
  brand: "CRAV",
};
