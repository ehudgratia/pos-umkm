"use client";

import { Toaster } from "sonner";
import { useIsDark } from "@/components/shell/use-is-dark";

export function ThemedToaster() {
  const dark = useIsDark();
  return <Toaster theme={dark ? "dark" : "light"} position="top-center" />;
}
