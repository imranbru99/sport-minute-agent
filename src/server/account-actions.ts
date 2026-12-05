"use server";

import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";
import { writeAudit } from "@/lib/audit";
import { go, requirePassword, requireText, text } from "@/lib/form";

export async function updateAccount(formData: FormData) {
  const actor = await requireUser();
  const name = requireText(text(formData.get("name")), "Name", 2, 80);
  const title = text(formData.get("title")).slice(0, 80);
  const password = text(formData.get("password"));
  if (!name.ok) go("/desk/account", "error", name.error);
  let passwordHash: string | undefined;
  if (password) {
    const next = requirePassword(password);
    if (!next.ok) go("/desk/account", "error", next.error);
    passwordHash = await bcrypt.hash(next.value, 10);
  }
  await prisma.user.update({
    where: { id: actor.id },
    data: { name: name.value, title, ...(passwordHash ? { passwordHash } : {}) },
  });
  await writeAudit({
    userId: actor.id,
    action: "account.update",
    entityType: "User",
    entityId: actor.id,
    meta: { passwordChanged: Boolean(passwordHash) },
  });
  go("/desk/account", "notice", "Account saved.");
}
