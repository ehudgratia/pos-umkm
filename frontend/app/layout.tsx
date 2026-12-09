import type { Metadata } from "next";
import NextTopLoader from "nextjs-toploader";
import { ThemedToaster } from "@/components/shell/themed-toaster";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "POS UMKM", template: "%s | POS UMKM" },
  description: "Kasir, stok, dan riwayat pesanan untuk usaha kecil.",
};

// Terapkan tema tersimpan sebelum paint agar tidak berkedip.
const themeScript = `try{var t=localStorage.getItem("theme");if(t==="dark"||(!t&&matchMedia("(prefers-color-scheme: dark)").matches)){document.documentElement.classList.add("dark")}}catch(e){}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <NextTopLoader color="#b4451f" showSpinner={false} height={3} />
        {children}
        <ThemedToaster />
      </body>
    </html>
  );
}
