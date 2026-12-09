"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { Label, Select } from "@/components/ui/form";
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
      <Label htmlFor={id}>Bisnis aktif</Label>
      <Select
        id={id}
        value={activeId ?? ""}
        disabled={pending}
        onChange={(e) => {
          const next = Number(e.target.value);
          startTransition(async () => {
            await setActiveBusinessAction(next);
            router.refresh();
          });
        }}
      >
        {businesses.map((b) => (
          <option key={b.id} value={b.id}>
            {b.name}
          </option>
        ))}
      </Select>
    </div>
  );
}
