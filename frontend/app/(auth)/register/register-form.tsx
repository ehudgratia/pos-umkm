"use client";

import Link from "next/link";
import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { Field, FormMessage, Input } from "@/components/ui/form";
import { registerAction } from "@/lib/authAction/actions";
import { initialFormState } from "@/types/api";

export function RegisterForm() {
  const [state, formAction, pending] = useActionState(registerAction, initialFormState);
  const v = state.values;

  return (
    <form action={formAction} className="space-y-4">
      <Field label="Nama" htmlFor="name">
        <Input id="name" name="name" autoComplete="name" required defaultValue={v?.name} />
      </Field>
      <Field label="Email" htmlFor="email">
        <Input id="email" name="email" type="email" autoComplete="email" required defaultValue={v?.email} />
      </Field>
      <Field label="Nomor telepon (opsional)" htmlFor="phone">
        <Input id="phone" name="phone" type="tel" autoComplete="tel" defaultValue={v?.phone} />
      </Field>
      <Field
        label="Kata sandi"
        htmlFor="password"
        hint="Minimal 8 karakter, ada huruf besar, huruf kecil, angka, dan salah satu simbol: ! @ # $ & * ~"
      >
        <Input id="password" name="password" type="password" autoComplete="new-password" required minLength={8} />
      </Field>
      <FormMessage message={state.status === "error" ? state.message : ""} />
      <Button type="submit" className="w-full" disabled={pending}>
        {pending ? "Membuat akun..." : "Buat akun"}
      </Button>
      <p className="text-center text-sm text-muted">
        Sudah punya akun?{" "}
        <Link href="/login" className="font-medium text-accent underline underline-offset-2">
          Masuk
        </Link>
      </p>
    </form>
  );
}
