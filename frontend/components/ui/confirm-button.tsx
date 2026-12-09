"use client";

import * as React from "react";
import * as AlertDialog from "@radix-ui/react-alert-dialog";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import type { ActionResult } from "@/types/api";

type Props = {
  triggerLabel: string;
  title: string;
  description: string;
  confirmLabel: string;
  successMessage: string;
  action: () => Promise<ActionResult<unknown>>;
  onDone?: () => void;
  triggerSize?: "default" | "sm";
};

/** Tombol aksi berisiko: selalu minta konfirmasi, tutup dengan Escape, tampilkan hasil lewat toast. */
export function ConfirmButton({
  triggerLabel,
  title,
  description,
  confirmLabel,
  successMessage,
  action,
  onDone,
  triggerSize = "sm",
}: Props) {
  const [open, setOpen] = React.useState(false);
  const [pending, startTransition] = React.useTransition();
  const router = useRouter();

  function confirm(e: React.MouseEvent) {
    e.preventDefault();
    startTransition(async () => {
      const res = await action();
      if (res.ok) {
        toast.success(successMessage);
        setOpen(false);
        onDone?.();
        router.refresh();
      } else {
        toast.error(res.message);
      }
    });
  }

  return (
    <AlertDialog.Root open={open} onOpenChange={setOpen}>
      <AlertDialog.Trigger asChild>
        <Button variant="outline" size={triggerSize}>
          {triggerLabel}
        </Button>
      </AlertDialog.Trigger>
      <AlertDialog.Portal>
        <AlertDialog.Overlay className="fixed inset-0 z-40 bg-ink/60" />
        <AlertDialog.Content className="fixed top-1/2 left-1/2 z-50 w-[calc(100%-1.5rem)] max-w-md -translate-x-1/2 -translate-y-1/2 rounded-md border border-line bg-card p-5 text-ink shadow-xl">
          <AlertDialog.Title className="font-display text-xl font-bold">{title}</AlertDialog.Title>
          <AlertDialog.Description className="mt-2 text-sm text-muted">{description}</AlertDialog.Description>
          <div className="mt-5 flex justify-end gap-2">
            <AlertDialog.Cancel asChild>
              <Button variant="outline" disabled={pending}>
                Batal
              </Button>
            </AlertDialog.Cancel>
            <Button onClick={confirm} disabled={pending}>
              {pending ? "Memproses..." : confirmLabel}
            </Button>
          </div>
        </AlertDialog.Content>
      </AlertDialog.Portal>
    </AlertDialog.Root>
  );
}
