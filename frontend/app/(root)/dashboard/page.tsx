import type { Metadata } from "next";
import { NeedBusiness } from "@/components/shell/need-business";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { settle } from "@/lib/fetchUtils";
import { resolveActiveBusiness } from "@/lib/businessAction/active";
import { getCategories } from "@/lib/categoryAction/queries";
import { getDashboardStats } from "@/lib/dashboardAction/queries";
import { getProducts } from "@/lib/productAction/queries";
import { formatRupiah, toPositiveInt } from "@/lib/utils";
import { DashboardFilters } from "./dashboard-filters";
import { SalesChart } from "./sales-chart";

export const metadata: Metadata = { title: "Dashboard" };

const FILTER_LIMIT = 100;

type DashboardSearchParams = {
  category_id?: string;
  product_id?: string;
};

function StatCard({ title, value, children }: { title: string; value: string | number; children?: React.ReactNode }) {
  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-medium text-muted">{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="font-bold tabular-nums text-xl">{value}</div>
        {children}
      </CardContent>
    </Card>
  );
}

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<DashboardSearchParams>;
}) {
  const sp = await searchParams;
  const categoryId = sp.category_id ? toPositiveInt(sp.category_id, 0) || undefined : undefined;
  const productId = sp.product_id ? toPositiveInt(sp.product_id, 0) || undefined : undefined;
  const { active } = await resolveActiveBusiness();
  if (!active) return <NeedBusiness title="Dashboard" actionLabel="Buka kasir" />;

  const [res, categoriesRes, productsRes] = await Promise.all([
    settle(getDashboardStats({ businessId: active.id, categoryId, productId })),
    settle(getCategories({ businessId: active.id, limit: FILTER_LIMIT })),
    settle(getProducts({ businessId: active.id, categoryId, limit: FILTER_LIMIT })),
  ]);
  const categories = categoriesRes.data?.items ?? [];
  const products = productsRes.data?.items ?? [];
  const filterError = categoriesRes.error ?? productsRes.error;
  const filters = (
    <DashboardFilters
      categories={categories}
      products={products}
      categoryId={categoryId}
      productId={productId}
    />
  );

  if (res.error !== null) {
    return (
      <main className="mx-auto max-w-6xl px-4 py-6">
        <div className="mb-6">
          <h1 className="text-2xl font-bold">Dashboard</h1>
          <p className="text-muted">Ringkasan penjualan {active.name}</p>
        </div>
        {filters}
        {filterError ? <p className="mb-4 text-sm text-destructive">Gagal memuat opsi filter: {filterError}</p> : null}
        <div className="rounded-lg border border-destructive/20 bg-destructive/5 p-4 text-destructive">
          Gagal memuat data dashboard: {res.error}
        </div>
      </main>
    );
  }

  const stats = res.data;
  const dailySales = stats.daily_sales.sort((a, b) => a.day_of_week - b.day_of_week);

  return (
    <main className="mx-auto max-w-6xl px-4 py-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold">Dashboard</h1>
        <p className="text-muted">Ringkasan penjualan {active.name}</p>
      </div>

      {filters}
      {filterError ? <p className="mb-4 text-sm text-destructive">Gagal memuat opsi filter: {filterError}</p> : null}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 mb-6">
        <StatCard title="Total Produk Terjual" value={stats.total_products_sold.toLocaleString()} />
        <StatCard
          title="Total Penjualan Minggu Ini"
          value={formatRupiah(dailySales.reduce((sum, d) => sum + Number(d.total), 0))}
        />
        <StatCard
          title="Total Pesanan Minggu Ini"
          value={dailySales.reduce((sum, d) => sum + d.order_count, 0).toLocaleString()}
        />
        <StatCard
          title="Rata-rata Harian"
          value={
            dailySales.length > 0
              ? formatRupiah(dailySales.reduce((sum, d) => sum + Number(d.total), 0) / dailySales.length)
              : "Rp0"
          }
        />
      </div>

      <SalesChart data={dailySales} />
    </main>
  );
}