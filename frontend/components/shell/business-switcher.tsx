"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { Dropdown } from "@/components/ui/dropdown";
import { Label } from "@/components/ui/form";
import { setActiveBusinessAction } from "@/lib/businessAction/actions";
import type { Business } from "@/types/models";

export function BusinessSwitcher({
  businesses,
  activeId,
  id,
}: {
  businesses: Pick<Business, "id" | "name">[];
  activeId: number | null;
  id: string;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  if (businesses.length === 0) return null;

  return (
    <div>
      <Label id={`${id}-label`} htmlFor={id}>
        Bisnis aktif
      </Label>
      <Dropdown
        id={id}
        value={activeId === null ? "" : String(activeId)}
        labelledBy={`${id}-label`}
        options={businesses.map((business) => ({ value: String(business.id), label: business.name }))}
        disabled={pending}
        onValueChange={(value) => {
          const next = Number(value);
          startTransition(async () => {
            await setActiveBusinessAction(next);
            router.refresh();
          });
        }}
      />
    </div>
  );
}
