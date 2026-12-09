import type { Metadata } from "next";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Masuk" };

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ expired?: string; registered?: string }>;
}) {
  const { expired, registered } = await searchParams;

  return (
    <>
      <h1 className="font-display text-3xl font-bold">Masuk</h1>
      <p className="mt-1 mb-5 text-sm text-muted">Gunakan email dan kata sandi akun Anda.</p>
      {registered ? (
        <p role="status" className="mb-4 rounded-md border border-line px-3 py-2 text-sm font-medium">
          Akun berhasil dibuat. Silakan masuk.
        </p>
      ) : null}
      {expired ? (
        <p role="status" className="mb-4 rounded-md border border-line px-3 py-2 text-sm font-medium">
          Sesi Anda berakhir. Masuk lagi untuk melanjutkan.
        </p>
      ) : null}
      <LoginForm />
    </>
  );
}
