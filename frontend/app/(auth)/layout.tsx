import { ThemeToggle } from "@/components/shell/theme-toggle";
import { Wordmark } from "@/components/shell/wordmark";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-dvh px-4 py-6">
      <header className="mx-auto flex max-w-md items-center justify-between">
        <Wordmark />
        <ThemeToggle />
      </header>
      <main className="mx-auto mt-8 max-w-md rounded-md border border-line bg-card p-6">{children}</main>
    </div>
  );
}
