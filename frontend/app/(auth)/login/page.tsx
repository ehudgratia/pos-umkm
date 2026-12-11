import type { Metadata } from "next";
import { LoginSplitPage } from "./login-split-page";

export const metadata: Metadata = { title: "Masuk" };

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ expired?: string; registered?: string }>;
}) {
  const { expired, registered } = await searchParams;

  return <LoginSplitPage expired={expired} registered={registered} />;
}
