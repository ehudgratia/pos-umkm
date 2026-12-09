"use client";

import Link from "next/link";
import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { Field, FormMessage, Input } from "@/components/ui/form";
import { loginAction } from "@/lib/authAction/actions";
import { initialFormState } from "@/types/api";

export function LoginForm() {
  const [state, formAction, pending] = useActionState(loginAction, initialFormState);

  return (
    <form action={formAction} className="space-y-4">
      <Field label="Email" htmlFor="email">
        <Input id="email" name="email" type="email" autoComplete="email" required defaultValue={state.values?.email} />
      </Field>
      <Field label="Kata sandi" htmlFor="password">
        <Input id="password" name="password" type="password" autoComplete="current-password" required />
      </Field>
      <FormMessage message={state.status === "error" ? state.message : ""} />
      <Button type="submit" className="w-full" disabled={pending}>
        {pending ? "Memeriksa..." : "Masuk ke kasir"}
      </Button>
      <p className="text-center text-sm text-muted">
        Belum punya akun?{" "}
        <Link href="/register" className="font-medium text-accent underline underline-offset-2">
          Daftar usaha Anda
        </Link>
      </p>
    </form>
  );
}
