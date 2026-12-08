import type { Metadata } from "next";
import "lenis/dist/lenis.css";
import "./globals.css";
import { fontVariables } from "@/lib/fonts";
import Providers from "@/providers";

export const metadata: Metadata = {
  title: "CRAV | Sizzling Smashed Burgers",
  description:
    "Smashed hot on the flat top, topped with melted cheddar and our signature chili honey glaze. Crafted fresh since 1997.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${fontVariables} antialiased`}>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
