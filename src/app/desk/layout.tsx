import type { ReactNode } from "react";
import { DeskShell } from "@/components/shells";
import { ROLE_LABEL } from "@/lib/constants";
import { canManage } from "@/lib/access";
import { requireUser } from "@/lib/session";

export const dynamic = "force-dynamic";

export default async function DeskLayout({ children }: { children: ReactNode }) {
  const user = await requireUser();
  return (
    <DeskShell name={user.name} role={ROLE_LABEL[user.role]} showAdmin={canManage(user.role)}>
      {children}
    </DeskShell>
  );
}
