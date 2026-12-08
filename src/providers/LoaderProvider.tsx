"use client";

import { createContext, useCallback, useContext, useMemo, useState } from "react";

type LoaderState = {
  /** True once the preloader curtain has started lifting. */
  isLoaded: boolean;
  markLoaded: () => void;
};

const LoaderContext = createContext<LoaderState>({
  isLoaded: false,
  markLoaded: () => {},
});

export function LoaderProvider({ children }: { children: React.ReactNode }) {
  const [isLoaded, setIsLoaded] = useState(false);
  const markLoaded = useCallback(() => setIsLoaded(true), []);
  const value = useMemo(() => ({ isLoaded, markLoaded }), [isLoaded, markLoaded]);

  return <LoaderContext value={value}>{children}</LoaderContext>;
}

export const useLoader = () => useContext(LoaderContext);
