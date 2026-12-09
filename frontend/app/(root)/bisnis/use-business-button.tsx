"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { setActiveBusinessAction } from "@/lib/businessAction/actions";

export function UseBusinessButton({ id, name }: { id: number; name: string }) {
  const router = useRouter();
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
          router.refresh();
        })
      }
    >
      Pakai di kasir
    </Button>
  );
}
