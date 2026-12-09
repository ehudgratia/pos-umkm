"use client";

import { useActionState, useEffect, useRef } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Field, FormMessage, Input } from "@/components/ui/form";
import { updateMeAction } from "@/lib/userAction/actions";
import { initialFormState, type FormState } from "@/types/api";

export function AccountForm({ name, email, phone }: { name: string; email: string; phone: string }) {
  const [state, formAction, pending] = useActionState(updateMeAction, initialFormState);
  const handled = useRef<FormState | null>(null);

  useEffect(() => {
    if (state.status === "success" && handled.current !== state) {
      handled.current = state;
      toast.success(state.message);
    }
  }, [state]);

  return (
    <form action={formAction} className="max-w-md space-y-4">
      <Field label="Email" htmlFor="email" hint="Email tidak bisa diubah.">
        <Input id="email" value={email} readOnly />
      </Field>
      <Field label="Nama" htmlFor="name">
        <Input id="name" name="name" required maxLength={255} defaultValue={state.values?.name ?? name} />
      </Field>
      <Field label="Nomor telepon (opsional)" htmlFor="phone">
        <Input id="phone" name="phone" type="tel" maxLength={50} defaultValue={state.values?.phone ?? phone} />
      </Field>
      <FormMessage message={state.status === "error" ? state.message : ""} />
      <Button type="submit" disabled={pending}>
        {pending ? "Menyimpan..." : "Simpan profil"}
      </Button>
    </form>
  );
}
