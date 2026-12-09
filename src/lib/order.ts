import { ORDER, type PaymentMethod } from "@/data/content";
import { ksh, type CartItem } from "./cart";

export type Fulfilment = "delivery" | "pickup";

export type OrderDetails = {
  name: string;
  phone: string;
  fulfilment: Fulfilment;
  address: string;
  notes: string;
  payment: PaymentMethod;
};

export type PlacedOrder = {
  id: string;
  items: CartItem[];
  subtotal: number;
  deliveryFee: number;
  total: number;
  details: OrderDetails;
  whatsappUrl: string;
};

/** Kenyan mobile number: 07xx / 01xx, optionally as +254 / 254. Returns +2547… or null. */
export function normalisePhone(raw: string) {
  const digits = raw.replace(/[\s()-]/g, "");
  const m = digits.match(/^(?:\+?254|0)?([71]\d{8})$/);
  return m ? `+254${m[1]}` : null;
}

/** Short, readable reference the restaurant can quote back, e.g. CRV-7K2QF. */
const orderId = () => `CRV-${Date.now().toString(36).slice(-5).toUpperCase()}`;

export function placeOrder(items: CartItem[], subtotal: number, details: OrderDetails): PlacedOrder {
  const id = orderId();
  const deliveryFee = details.fulfilment === "delivery" ? ORDER.deliveryFee : 0;
  const total = subtotal + deliveryFee;
  const phone = normalisePhone(details.phone) ?? details.phone;

  const lines = [
    `*New CRAV order ${id}*`,
    "",
    ...items.map((i) => `${i.qty} × ${i.name} — ${ksh(i.total)}`),
    "",
    `Subtotal: ${ksh(subtotal)}`,
    details.fulfilment === "delivery" ? `Delivery: ${ksh(deliveryFee)}` : "Pickup: free",
    `*Total: ${ksh(total)}*`,
    "",
    `Name: ${details.name.trim()}`,
    `Phone: ${phone}`,
    details.fulfilment === "delivery"
      ? `Deliver to: ${details.address.trim()}`
      : `Pickup at: ${ORDER.pickupAddress}`,
    ...(details.notes.trim() ? [`Notes: ${details.notes.trim()}`] : []),
    `Payment: ${details.payment} on ${details.fulfilment === "delivery" ? "delivery" : "pickup"}`,
  ];

  return {
    id,
    items,
    subtotal,
    deliveryFee,
    total,
    details,
    whatsappUrl: `https://wa.me/${ORDER.whatsapp}?text=${encodeURIComponent(lines.join("\n"))}`,
  };
}
