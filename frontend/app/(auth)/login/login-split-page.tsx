"use client";

import Link from "next/link";
import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { Field, FormMessage, Input, PasswordInput } from "@/components/ui/form";
import { loginAction } from "@/lib/authAction/actions";
import { initialFormState } from "@/types/api";
import { Wordmark } from "@/components/shell/wordmark";
import { ThemeToggle } from "@/components/shell/theme-toggle";

export function LoginSplitPage({ expired, registered }: { expired?: string; registered?: string }) {
  const [state, formAction, pending] = useActionState(loginAction, initialFormState);

  return (
    <div className="min-h-dvh flex items-center justify-center px-4 py-10">
      {/* Main split-screen container */}
      <div className="w-full max-w-6xl rounded-3xl overflow-hidden bg-card shadow-2xl md:grid md:grid-cols-12">
        {/* Left Panel - Visual/Branding */}
        <div className="relative hidden md:block md:col-span-7 min-h-[520px] overflow-hidden">
          {/* Background gradient with curved separator */}
          <div className="absolute inset-0 bg-gradient-to-br from-accent/20 via-card to-paper" />
          <div className="absolute inset-0 bg-gradient-to-b from-accent/10 to-transparent" />

          {/* Organic curved separator on the right edge - blends into right panel */}
          <div className="absolute right-0 top-0 h-full w-16 bg-gradient-to-r from-transparent via-accent/5 to-card" />

          {/* Organic blob accents bottom-left */}
          <div className="absolute bottom-0 left-0 w-96 h-96 bg-accent/5 rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2" />
          <div className="absolute bottom-10 left-10 w-72 h-72 bg-accent/10 rounded-full blur-3xl" />

          {/* Content */}
          <div className="relative z-10 flex h-full flex-col items-center justify-center p-10 text-center">
            {/* Isometric POS/UMKM illustration */}
            <div className="mb-8 flex items-center justify-center">
              <svg
                viewBox="0 0 400 320"
                className="w-full max-w-xs"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <defs>
                  <linearGradient id="tableGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stopColor="var(--accent)" stopOpacity="0.15" />
                    <stop offset="100%" stopColor="var(--accent)" stopOpacity="0.05" />
                  </linearGradient>
                </defs>

                {/* Table/Counter base */}
                <path d="M40,220 L360,220 L340,260 L60,260 Z" stroke="var(--accent)" strokeWidth="2" fill="url(#tableGrad)" />
                <path d="M60,260 L60,290 L340,290 L340,260" stroke="var(--accent)" strokeWidth="2" fill="var(--accent)" fillOpacity="0.05" />

                {/* POS Terminal */}
                <rect x="140" y="140" width="120" height="70" rx="8" stroke="var(--ink)" strokeOpacity="0.6" fill="var(--card)" />
                <rect x="148" y="148" width="104" height="40" rx="4" fill="var(--ink)" fillOpacity="0.1" />
                <rect x="155" y="155" width="40" height="8" rx="2" fill="var(--accent)" fillOpacity="0.8" />
                <rect x="155" y="168" width="60" height="6" rx="2" fill="var(--muted)" fillOpacity="0.5" />

                {/* Receipt printer */}
                <rect x="155" y="100" width="30" height="45" rx="3" stroke="var(--ink)" strokeOpacity="0.4" fill="var(--card)" />
                <rect x="160" y="105" width="20" height="30" fill="var(--paper)" />
                <path d="M160,135 L160,140" stroke="var(--accent)" strokeWidth="2" />

                {/* Scanner */}
                <rect x="215" y="110" width="25" height="35" rx="3" stroke="var(--ink)" strokeOpacity="0.4" fill="var(--card)" />
                <line x1="220" y1="120" x2="232" y2="120" stroke="var(--accent)" strokeWidth="1.5" />
                <line x1="220" y1="125" x2="232" y2="125" stroke="var(--accent)" strokeWidth="1.5" />
                <line x1="220" y1="130" x2="232" y2="130" stroke="var(--accent)" strokeWidth="1.5" />

                {/* Products on shelf */}
                <rect x="50" y="170" width="22" height="40" rx="3" fill="var(--accent)" fillOpacity="0.7" />
                <rect x="55" y="175" width="12" height="6" rx="1" fill="var(--on-accent)" fillOpacity="0.9" />

                <rect x="80" y="165" width="20" height="50" rx="3" fill="var(--muted)" fillOpacity="0.7" />
                <rect x="85" y="170" width="10" height="8" rx="1" fill="var(--paper)" />

                <rect x="300" y="168" width="24" height="42" rx="3" fill="var(--ink)" fillOpacity="0.6" />
                <rect x="306" y="173" width="12" height="8" rx="1" fill="var(--paper)" />

                <rect x="330" y="172" width="18" height="35" rx="3" fill="var(--accent)" fillOpacity="0.8" />
                <rect x="335" y="178" width="8" height="6" rx="1" fill="var(--on-accent)" fillOpacity="0.9" />

                {/* Money/coins */}
                <circle cx="370" cy="195" r="10" stroke="var(--accent)" strokeWidth="1.5" fill="var(--accent)" fillOpacity="0.2" />
                <circle cx="370" cy="195" r="5" fill="var(--accent)" fillOpacity="0.6" />

                {/* Analytics chart bars */}
                <path d="M370,220 L370,180" stroke="var(--accent)" strokeWidth="3" strokeLinecap="round" />
                <path d="M380,220 L380,195" stroke="var(--muted)" strokeWidth="3" strokeLinecap="round" strokeOpacity="0.5" />
                <path d="M390,220 L390,170" stroke="var(--accent)" strokeWidth="3" strokeLinecap="round" />

                {/* Floating particles */}
                <circle cx="80" cy="80" r="2" fill="var(--accent)" fillOpacity="0.5" />
                <circle cx="320" cy="60" r="1.5" fill="var(--muted)" fillOpacity="0.5" />
                <circle cx="120" cy="50" r="1" fill="var(--accent)" fillOpacity="0.4" />
                <circle cx="280" cy="40" r="2" fill="var(--ink)" fillOpacity="0.3" />
              </svg>
            </div>

            {/* Description text */}
            <div className="max-w-sm text-center">
              <p className="text-base text-muted leading-relaxed">
                POS UMKM — Kelola transaksi kasir, pantau stok barang,
                dan analisis laporan penjualan usaha dalam satu platform terintegrasi.
              </p>
            </div>
          </div>
        </div>

        {/* Right Panel - Login Form */}
        <div className="relative flex md:col-span-5 flex-col min-h-[520px] p-6 md:p-12">
          {/* Top bar: Wordmark + Theme Toggle */}
          <div className="mb-8 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <svg
                className="h-7 w-7 text-accent"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M4 4h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z" />
                <path d="M4 10h16" />
                <path d="M8 14h8" />
                <path d="M8 18h5" />
              </svg>
              <Wordmark />
            </div>
            <ThemeToggle className="hidden md:inline-flex" />
          </div>

          {/* Inner card wrapping the form */}
          <div className="flex-1 w-full max-w-md mx-auto rounded-2xl border border-line bg-card/50 p-6 md:p-8 backdrop-blur-sm">
            <div className="mb-6 text-center">
              <h1 className="font-display text-2xl font-bold">Masuk</h1>
              <p className="mt-1.5 text-sm text-muted">Gunakan email dan kata sandi akun Anda.</p>
            </div>

            {/* Status messages */}
            {registered && (
              <div role="status" className="mb-4 rounded-md border border-line px-3 py-2 text-sm font-medium bg-tint/50">
                Akun berhasil dibuat. Silakan masuk.
              </div>
            )}
            {expired && (
              <div role="status" className="mb-4 rounded-md border border-line px-3 py-2 text-sm font-medium bg-tint/50">
                Sesi Anda berakhir. Masuk lagi untuk melanjutkan.
              </div>
            )}

            {/* Login Form */}
            <form action={formAction} className="space-y-4">
              <Field label="Email" htmlFor="email">
                <Input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  defaultValue={state.values?.email}
                  className="rounded-lg"
                />
              </Field>
              <Field label="Kata sandi" htmlFor="password">
                <PasswordInput
                  id="password"
                  name="password"
                  autoComplete="current-password"
                  required
                  className="rounded-lg"
                />
              </Field>
              <FormMessage message={state.status === "error" ? state.message : ""} />
              <Button type="submit" className="w-full rounded-lg" disabled={pending}>
                {pending ? "Memeriksa..." : "Masuk ke kasir"}
              </Button>
              <p className="text-center text-sm text-muted">
                Belum punya akun?{" "}
                <Link href="/register" className="font-medium text-accent underline underline-offset-2">
                  Daftar usaha Anda
                </Link>
              </p>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}