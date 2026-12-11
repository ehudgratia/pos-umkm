import type { Metadata } from "next";
import { RegisterSplitPage } from "./register-split-page";

export const metadata: Metadata = { title: "Daftar" };

export default function RegisterPage() {
  return <RegisterSplitPage />;
}
