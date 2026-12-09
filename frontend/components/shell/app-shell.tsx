"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { SidebarContent } from "@/components/shell/sidebar-content";
import { Wordmark } from "@/components/shell/wordmark";

type Props = {
  userName: string;
  businesses: { id: number; name: string }[];
  activeId: number | null;
  children: React.ReactNode;
};

export function AppShell({ userName, businesses, activeId, children }: Props) {
  const [open, setOpen] = useState(false);

  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[16rem_1fr]">
      <aside className="hidden border-r border-line bg-card p-4 lg:sticky lg:top-0 lg:block lg:h-dvh lg:overflow-y-auto">
        <SidebarContent userName={userName} businesses={businesses} activeId={activeId} idPrefix="desktop" />
      </aside>

      <div className="min-w-0">
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-line bg-card px-4 py-2 lg:hidden">
          <Wordmark />
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button variant="outline" size="sm">
                Menu
              </Button>
            </DialogTrigger>
            <DialogContent
              title="Menu"
              className="top-0 left-0 h-dvh max-h-dvh w-72 max-w-[85vw] translate-x-0 translate-y-0 rounded-none"
            >
              <SidebarContent
                userName={userName}
                businesses={businesses}
                activeId={activeId}
                idPrefix="mobile"
                onNavigate={() => setOpen(false)}
              />
            </DialogContent>
          </Dialog>
        </header>
        <main className="mx-auto w-full max-w-6xl px-4 py-6 lg:px-8">{children}</main>
      </div>
    </div>
  );
}
