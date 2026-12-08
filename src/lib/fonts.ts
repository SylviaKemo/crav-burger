import { Modak, Mouse_Memoirs } from "next/font/google";

/** Ultra-heavy bubble brand face: "CRAV" and every sticker (TOP CLASSIC, EXPERIENCE…). */
export const modak = Modak({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-brand",
});

/** Narrow hand-drawn face: headlines, buttons and body copy (single weight). */
export const mouseMemoirs = Mouse_Memoirs({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-mouse",
});

export const fontVariables = [modak, mouseMemoirs]
  .map((f) => f.variable)
  .join(" ");
