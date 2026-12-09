import type { Metadata } from "next";
import { RegisterForm } from "./register-form";

export const metadata: Metadata = { title: "Daftar" };

export default function RegisterPage() {
  return (
    <>
      <h1 className="font-display text-3xl font-bold">Daftar</h1>
      <p className="mt-1 mb-5 text-sm text-muted">Buat akun pemilik, lalu tambahkan usaha Anda.</p>
      <RegisterForm />
    </>
  );
}
