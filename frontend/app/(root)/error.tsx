"use client";

import { Button } from "@/components/ui/button";

export default function RootError({ reset }: { error: Error; reset: () => void }) {
  return (
    <div role="alert" className="rounded-md border border-accent px-4 py-6">
      <h1 className="font-display text-2xl font-bold text-accent">Halaman gagal dimuat</h1>
      <p className="mt-1 text-sm">Terjadi kesalahan saat menyiapkan halaman ini. Data Anda tidak berubah.</p>
      <Button className="mt-4" onClick={reset}>
        Coba lagi
      </Button>
    </div>
  );
}
