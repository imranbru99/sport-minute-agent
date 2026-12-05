import type { ReactNode } from "react";
import { AdminShell } from "@/components/shells";
import { requireStaff } from "@/lib/session";

export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: { children: ReactNode }) {
  const user = await requireStaff();
  return <AdminShell name={user.name}>{children}</AdminShell>;
}
