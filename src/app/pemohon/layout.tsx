import { redirect } from "next/navigation";
import type { ReactNode } from "react";
import AppShell from "@/components/AppShell";
import { getCurrentUser, roleHome } from "@/lib/auth";

export default async function LayoutPemohon({
  children,
}: {
  children: ReactNode;
}) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (user.role !== "PEMOHON") redirect(roleHome(user.role));
  return (
    <AppShell role={user.role} nama={user.namaLengkap} username={user.username}>
      {children}
    </AppShell>
  );
}
