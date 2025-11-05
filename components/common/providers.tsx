"use client";

import { ReactNode, useEffect, useState } from "react";
import { AuraStateProvider } from "../../hooks/useAuraState";

export function Providers({ children }: { children: ReactNode }) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return null;
  }

  return <AuraStateProvider>{children}</AuraStateProvider>;
}
