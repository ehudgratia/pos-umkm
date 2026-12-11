"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Button } from "@/components/ui/button";
import { BusinessSwitcher } from "@/components/shell/business-switcher";
import { ThemeToggle } from "@/components/shell/theme-toggle";
import { Wordmark } from "@/components/shell/wordmark";
import { logoutAction } from "@/lib/authAction/actions";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/kasir", label: "Kasir" },
  { href: "/pesanan", label: "Pesanan" },
  { href: "/produk", label: "Produk" },
  { href: "/kategori", label: "Kategori" },
  { href: "/bisnis", label: "Bisnis" },
  { href: "/akun", label: "Akun" },
  { href: "/support", label: "Dukung Developer" },
];

export function SidebarContent({
  userName,
  businesses,
  activeId,
  idPrefix,
  onNavigate,
}: {
  userName: string;
  businesses: { id: number; name: string }[];
  activeId: number | null;
  idPrefix: string;
  onNavigate?: () => void;
}) {
  const pathname = usePathname();

  return (
    <div className="flex h-full flex-col gap-5">
      <Wordmark />
      {businesses.length > 1 && (
        <BusinessSwitcher businesses={businesses} activeId={activeId} id={`${idPrefix}-business`} />
      )}
      <nav aria-label="Menu utama" className="flex flex-col gap-1">
        {NAV.map((item) => {
          const current = pathname === item.href || pathname.startsWith(`${item.href}/`);
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onNavigate}
              aria-current={current ? "page" : undefined}
              className={cn(
                "flex h-11 items-center rounded-md px-3 text-sm hover:bg-tint md:h-10",
                current ? "bg-tint font-bold" : "font-medium",
              )}
            >
              {item.label}
            </Link>
          );
        })}
      </nav>
      <div className="mt-auto border-t-2 border-dashed border-line pt-4">
        <p className="truncate px-3 text-sm text-muted">Masuk sebagai</p>
        <p className="truncate px-3 pb-2 text-sm font-bold">{userName}</p>
        <ThemeToggle className="w-full justify-start" />
        <form action={logoutAction}>
          <Button type="submit" variant="ghost" size="sm" className="w-full justify-start">
            Keluar
          </Button>
        </form>
      </div>
    </div>
  );
}
