import type { Metadata } from "next";
import { ErrorState, PageHeader } from "@/components/ui/states";
import { getMe } from "@/lib/businessAction/active";
import { settle } from "@/lib/fetchUtils";
import { AccountForm } from "./account-form";

export const metadata: Metadata = { title: "Akun" };

export default async function AccountPage() {
  const res = await settle(getMe());
  if (res.error !== null) return <ErrorState message={res.error} />;
  const me = res.data;

  return (
    <>
      <PageHeader title="Akun" description="Data pemilik yang tampil di aplikasi ini." />
      <AccountForm name={me.name} email={me.email} phone={me.phone ?? ""} />
    </>
  );
}
