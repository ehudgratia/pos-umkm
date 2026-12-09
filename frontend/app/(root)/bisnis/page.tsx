import type { Metadata } from "next";
import { ConfirmButton } from "@/components/ui/confirm-button";
import { EmptyState, ErrorState, PageHeader } from "@/components/ui/states";
import { resolveActiveBusiness } from "@/lib/businessAction/active";
import { deleteBusinessAction } from "@/lib/businessAction/actions";
import { settle } from "@/lib/fetchUtils";
import { formatDateTime } from "@/lib/utils";
import { BusinessFormDialog } from "./business-form";
import { UseBusinessButton } from "./use-business-button";

export const metadata: Metadata = { title: "Bisnis" };

export default async function BusinessPage() {
  const res = await settle(resolveActiveBusiness());
  if (res.error !== null) return <ErrorState message={res.error} />;
  const { businesses, active } = res.data;

  return (
    <>
      <PageHeader
        title="Bisnis"
        description="Setiap bisnis punya produk, kategori, dan pesanan sendiri. Kasir bekerja pada satu bisnis aktif."
        actions={<BusinessFormDialog />}
      />

      {businesses.length === 0 ? (
        <EmptyState
          title="Belum ada bisnis"
          description="Buat bisnis pertama Anda dulu. Produk, kategori, dan kasir baru bisa dipakai setelah itu."
          action={<BusinessFormDialog />}
        />
      ) : (
        <ul className="divide-y-2 divide-dashed divide-line rounded-md border border-line bg-card">
          {businesses.map((b) => (
            <li key={b.id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-4">
              <div className="min-w-0">
                <h2 className="font-display text-xl font-bold">{b.name}</h2>
                {b.description ? <p className="mt-0.5 max-w-prose text-sm text-muted">{b.description}</p> : null}
                <p className="mt-1 text-sm text-muted">Dibuat {formatDateTime(b.created_at)}</p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {/* status nyata: bisnis yang sedang dipakai kasir */}
                {b.id === active?.id ? (
                  <span className="px-2 text-sm font-bold">Sedang dipakai</span>
                ) : (
                  <UseBusinessButton id={b.id} name={b.name} />
                )}
                <BusinessFormDialog business={b} />
                <ConfirmButton
                  triggerLabel="Hapus"
                  title={`Hapus ${b.name}?`}
                  description="Bisnis ini tidak bisa dipakai lagi di kasir. Tindakan ini tidak bisa dibatalkan dari aplikasi."
                  confirmLabel="Hapus bisnis"
                  successMessage="Bisnis dihapus"
                  action={deleteBusinessAction.bind(null, b.id)}
                />
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
