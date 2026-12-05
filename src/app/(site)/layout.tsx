import type { ReactNode } from "react";
import { SiteShell } from "@/components/shells";
import { getCurrentUser } from "@/lib/session";

export const dynamic = "force-dynamic";

export default async function SiteLayout({ children }: { children: ReactNode }) {
  const user = await getCurrentUser();
  return <SiteShell signedIn={Boolean(user)}>{children}</SiteShell>;
}
