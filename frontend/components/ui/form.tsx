import * as React from "react";
import { cn } from "@/lib/utils";

const control =
  "w-full rounded-md border border-ink/40 bg-card px-3 text-base text-ink placeholder:text-muted disabled:opacity-60 md:text-sm";

export function Label({ className, ...props }: React.ComponentProps<"label">) {
  return <label className={cn("mb-1.5 block text-sm font-medium", className)} {...props} />;
}

export function Input({ className, ...props }: React.ComponentProps<"input">) {
  return <input className={cn(control, "h-11 md:h-10", className)} {...props} />;
}

export function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return <textarea className={cn(control, "min-h-24 py-2", className)} {...props} />;
}

// select native: daftar pilihan bawaan perangkat paling mudah dipakai di HP.
export function Select({ className, ...props }: React.ComponentProps<"select">) {
  return <select className={cn(control, "h-11 md:h-10", className)} {...props} />;
}

export function Field({
  label,
  htmlFor,
  hint,
  children,
}: {
  label: string;
  htmlFor: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <Label htmlFor={htmlFor}>{label}</Label>
      {children}
      {hint ? <p className="mt-1 text-sm text-muted">{hint}</p> : null}
    </div>
  );
}

export function FormMessage({ message }: { message: string }) {
  if (!message) return null;
  return (
    <p role="alert" className="rounded-md border border-accent px-3 py-2 text-sm font-medium text-accent">
      {message}
    </p>
  );
}
