"use client";

import { AppShell } from "@/components/shell/AppShell";
import { ConfirmProvider } from "@/components/ui/ConfirmDialog";

export default function ConsoleLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ConfirmProvider>
      <AppShell>{children}</AppShell>
    </ConfirmProvider>
  );
}
