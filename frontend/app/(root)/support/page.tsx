import type { Metadata } from "next";
import { Card, CardContent } from "@/components/ui/card";
import { PageHeader } from "@/components/ui/states";
import { CopySupportNumber } from "./copy-support-number";

export const metadata: Metadata = { title: "Dukung Developer" };

const wallets = [
  {
    name: "OVO",
    className: "border-violet-200 bg-violet-100 text-violet-900 dark:border-violet-800 dark:bg-violet-950 dark:text-violet-200",
  },
  {
    name: "ShopeePay",
    className: "border-orange-200 bg-orange-100 text-orange-900 dark:border-orange-800 dark:bg-orange-950 dark:text-orange-200",
  },
  {
    name: "GoPay",
    className: "border-cyan-200 bg-cyan-100 text-cyan-900 dark:border-cyan-800 dark:bg-cyan-950 dark:text-cyan-200",
  },
];

export default function SupportPage() {
  return (
    <>
      <PageHeader
        title="Dukung Pengembangan POS UMKM"
        description="Aplikasi ini dikembangkan secara mandiri untuk membantu operasional pelaku UMKM. Jika aplikasi ini bermanfaat bagi usaha kamu, kamu dapat memberikan dukungan sukarela melalui dompet digital di bawah ini."
      />

      <Card className="mx-auto max-w-2xl">
        <CardContent className="space-y-6 p-5 sm:p-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm font-medium text-muted">Nomor tujuan</p>
              <p className="mt-1 text-2xl font-bold tabular-nums tracking-wide sm:text-3xl">082276217168</p>
              <p className="mt-1 text-sm text-muted">Atas nama Ehud Gratia Manullang</p>
            </div>
            <CopySupportNumber />
          </div>

          <div>
            <h2 className="text-sm font-semibold">Dompet digital yang didukung</h2>
            <ul className="mt-3 flex flex-wrap gap-2" aria-label="Metode dompet digital">
              {wallets.map((wallet) => (
                <li
                  key={wallet.name}
                  className={`rounded-md border px-3 py-1.5 text-sm font-semibold ${wallet.className}`}
                >
                  {wallet.name}
                </li>
              ))}
            </ul>
          </div>

          <p className="rounded-md border border-line bg-paper px-3 py-2 text-sm text-muted">
            Pastikan nama penerima sesuai sebelum melakukan transfer.
          </p>

          <p className="border-t border-line pt-4 text-center text-sm text-muted">
            Terima kasih atas dukungan dan kepercayaan kamu. Dukungan ini sepenuhnya sukarela dan sangat berarti.
          </p>
        </CardContent>
      </Card>
    </>
  );
}
