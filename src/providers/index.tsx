"use client";

import { LoaderProvider } from "./LoaderProvider";
import SmoothScrollProvider from "./SmoothScrollProvider";

export default function Providers({ children }: { children: React.ReactNode }) {
  return (
    <LoaderProvider>
      <SmoothScrollProvider>{children}</SmoothScrollProvider>
    </LoaderProvider>
  );
}
