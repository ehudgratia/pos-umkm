"use client";

import { Button } from "@/components/ui/button";
import { useIsDark } from "@/components/shell/use-is-dark";

export function ThemeToggle({ className }: { className?: string }) {
  const dark = useIsDark();

  function toggle() {
    const next = !dark;
    document.documentElement.classList.toggle("dark", next);
    try {
      localStorage.setItem("theme", next ? "dark" : "light");
    } catch {
      // penyimpanan diblokir: tema tetap berganti untuk sesi ini
    }
  }

  return (
    <Button variant="ghost" size="sm" className={className} onClick={toggle} aria-pressed={dark}>
      {dark ? "Mode terang" : "Mode gelap"}
    </Button>
  );
}
