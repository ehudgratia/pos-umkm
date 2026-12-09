import { AppShell } from "@/components/shell/app-shell";
import { ErrorState } from "@/components/ui/states";
import { resolveActiveBusiness } from "@/lib/businessAction/active";
import { settle } from "@/lib/fetchUtils";

export default async function RootGroupLayout({ children }: { children: React.ReactNode }) {
  const ctx = await settle(resolveActiveBusiness());

  if (ctx.error !== null) {
    return (
      <main className="mx-auto max-w-xl px-4 py-16">
        <ErrorState message={ctx.error} />
      </main>
    );
  }

  const { me, businesses, active } = ctx.data;
  return (
    <AppShell
      userName={me.name}
      businesses={businesses.map((b) => ({ id: b.id, name: b.name }))}
      activeId={active?.id ?? null}
    >
      {children}
    </AppShell>
  );
}
