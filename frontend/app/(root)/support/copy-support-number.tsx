"use client";

import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";

const SUPPORT_NUMBER = "082276217168";

export function CopySupportNumber() {
  const [copied, setCopied] = useState(false);
  const resetTimer = useRef<number | null>(null);

  useEffect(
    () => () => {
      if (resetTimer.current !== null) window.clearTimeout(resetTimer.current);
    },
    [],
  );

  async function copyNumber() {
    try {
      await navigator.clipboard.writeText(SUPPORT_NUMBER);
      setCopied(true);
      toast.success("Nomor dukungan berhasil disalin.");
      if (resetTimer.current !== null) window.clearTimeout(resetTimer.current);
      resetTimer.current = window.setTimeout(() => {
        setCopied(false);
        resetTimer.current = null;
      }, 2000);
    } catch {
      toast.error("Nomor tidak dapat disalin. Silakan salin secara manual.");
    }
  }

  return (
    <Button
      type="button"
      variant="outline"
      className="w-full sm:w-auto"
      onClick={copyNumber}
      aria-live="polite"
    >
      {copied ? (
        <>
          <svg
            aria-hidden="true"
            className="size-4"
            viewBox="0 0 16 16"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="m3 8 3.2 3.2L13 4.5" />
          </svg>
          Tersalin!
        </>
      ) : (
        "Salin Nomor"
      )}
    </Button>
  );
}
