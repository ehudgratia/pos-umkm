"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { EmptyState, PageHeader } from "@/components/ui/states";

/** Tampilan halaman saat belum punya bisnis: bisa dijelajahi, tombol aksi memunculkan pop up. */
export function NeedBusiness({ title, actionLabel }: { title: string; actionLabel: string }) {
  const action = (
    <Dialog>
      <DialogTrigger asChild>
        <Button>{actionLabel}</Button>
      </DialogTrigger>
      <DialogContent title="Langkah pertama: buat bisnis" description="Buat bisnis dulu sebelum memakai fitur ini.">
        <Button asChild className="w-full">
          <Link href="/bisnis">Oke</Link>
        </Button>
      </DialogContent>
    </Dialog>
  );

  return (
    <>
      <PageHeader title={title} />
      <EmptyState title="Belum ada data" description="Data akan tampil setelah Anda punya bisnis." action={action} />
    </>
  );
}
