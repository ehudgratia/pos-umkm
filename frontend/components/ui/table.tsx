import * as React from "react";
import { cn } from "@/lib/utils";

// Tabel bergulir di dalam wadahnya sendiri agar halaman tidak melebar di HP.
export function Table({ className, ...props }: React.ComponentProps<"table">) {
  return (
    <div className="overflow-x-auto rounded-md border border-line bg-card">
      <table className={cn("w-full text-left text-sm", className)} {...props} />
    </div>
  );
}
export function Th({ className, ...props }: React.ComponentProps<"th">) {
  return <th scope="col" className={cn("border-b border-line px-3 py-2.5 font-semibold", className)} {...props} />;
}
export function Td({ className, ...props }: React.ComponentProps<"td">) {
  return <td className={cn("border-b border-dashed border-line px-3 py-2.5 align-middle", className)} {...props} />;
}
