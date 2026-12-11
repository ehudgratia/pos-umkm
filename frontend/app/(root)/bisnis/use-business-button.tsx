"use client";

import { useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { setActiveBusinessAction } from "@/lib/businessAction/actions";

export function UseBusinessButton({ id, name }: { id: number; name: string }) {
  const [pending, startTransition] = useTransition();
  return (
    <Button
      variant="outline"
      size="sm"
      disabled={pending}
      onClick={() =>
        startTransition(async () => {
          await setActiveBusinessAction(id);
          toast.success(`Sekarang memakai ${name}`);
        })
      }
    >
      Pakai di kasir
    </Button>
  );
}