import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main className="mx-auto max-w-md px-4 py-20 text-center">
      <h1 className="font-display text-3xl font-bold">Halaman tidak ditemukan</h1>
      <p className="mt-2 text-sm text-muted">Alamat yang Anda buka tidak ada, atau data itu bukan milik akun ini.</p>
      <Button asChild className="mt-5">
        <Link href="/">Kembali ke kasir</Link>
      </Button>
    </main>
  );
}
