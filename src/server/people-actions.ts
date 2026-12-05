"use server";

import bcrypt from "bcryptjs";
import type { Role } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireStaff } from "@/lib/session";
import { writeAudit } from "@/lib/audit";
import { dbError, go, parseRole, requireEmail, requirePassword, requireText, text } from "@/lib/form";

async function keepAnAdmin(userId: string, nextRole: Role | null) {
  const existing = await prisma.user.findUnique({ where: { id: userId } });
  if (!existing || existing.role !== "ADMIN") return;
  if (nextRole === "ADMIN") return;
  const others = await prisma.user.count({ where: { role: "ADMIN", NOT: { id: userId } } });
  if (others < 1) throw new Error("Keep at least one administrator.");
}

export async function createUser(formData: FormData) {
  const actor = await requireStaff();
  const name = requireText(text(formData.get("name")), "Name", 2, 80);
  const email = requireEmail(text(formData.get("email")));
  const password = requirePassword(text(formData.get("password")));
  const title = text(formData.get("title")).slice(0, 80);
  const requested = text(formData.get("role")) || "USER";
  if (!name.ok) go("/admin/users/new", "error", name.error);
  if (!email.ok) go("/admin/users/new", "error", email.error);
  if (!password.ok) go("/admin/users/new", "error", password.error);
  if (actor.role !== "ADMIN" && requested !== "USER") {
    go("/admin/users/new", "error", "Staff cannot edit roles.");
  }
  const role = actor.role === "ADMIN" ? parseRole(requested) : "USER";
  if (!role) go("/admin/users/new", "error", "Choose a valid role.");
  try {
    const user = await prisma.user.create({
      data: {
        name: name.value,
        email: email.value,
        passwordHash: await bcrypt.hash(password.value, 10),
        role,
        title,
      },
    });
    await writeAudit({
      userId: actor.id,
      action: "user.create",
      entityType: "User",
      entityId: user.id,
      meta: { role },
    });
  } catch (error) {
    go("/admin/users/new", "error", dbError(error, "Could not create that user."));
  }
  go("/admin/users", "notice", "User created.");
}

export async function updateUser(formData: FormData) {
  const actor = await requireStaff();
  const id = text(formData.get("id"));
  const back = `/admin/users/${id}`;
  const existing = await prisma.user.findUnique({ where: { id } });
  if (!existing) go("/admin/users", "error", "That user was not found.");
  const name = requireText(text(formData.get("name")), "Name", 2, 80);
  const email = requireEmail(text(formData.get("email")));
  const title = text(formData.get("title")).slice(0, 80);
  const password = text(formData.get("password"));
  if (!name.ok) go(back, "error", name.error);
  if (!email.ok) go(back, "error", email.error);
  const requested = text(formData.get("role"));
  let role = existing.role;
  if (requested && requested !== existing.role) {
    if (actor.role !== "ADMIN") go(back, "error", "Staff cannot edit roles.");
    const parsed = parseRole(requested);
    if (!parsed) go(back, "error", "Choose a valid role.");
    role = parsed;
  }
  let passwordHash = existing.passwordHash;
  if (password) {
    const next = requirePassword(password);
    if (!next.ok) go(back, "error", next.error);
    passwordHash = await bcrypt.hash(next.value, 10);
  }
  try {
    await keepAnAdmin(existing.id, role);
    await prisma.user.update({
      where: { id },
      data: { name: name.value, email: email.value, title, role, passwordHash },
    });
    await writeAudit({
      userId: actor.id,
      action: "user.update",
      entityType: "User",
      entityId: id,
      meta: { roleChanged: role !== existing.role },
    });
  } catch (error) {
    const message = error instanceof Error && error.message === "Keep at least one administrator."
      ? error.message
      : dbError(error, "Could not update that user.");
    go(back, "error", message);
  }
  go("/admin/users", "notice", "User updated.");
}

export async function deleteUser(formData: FormData) {
  const actor = await requireStaff();
  if (actor.role !== "ADMIN") go("/admin/users", "error", "Staff cannot delete users.");
  const id = text(formData.get("id"));
  if (text(formData.get("confirm")) !== "yes") {
    go(`/admin/users/${id}`, "error", "Confirm the delete before the account is removed.");
  }
  if (id === actor.id) go("/admin/users", "error", "You cannot delete your own account.");
  const existing = await prisma.user.findUnique({ where: { id } });
  if (!existing) go("/admin/users", "error", "That user was not found.");
  try {
    await keepAnAdmin(existing.id, null);
    await prisma.user.delete({ where: { id } });
    await writeAudit({
      userId: actor.id,
      action: "user.delete",
      entityType: "User",
      entityId: id,
      meta: { email: existing.email },
    });
  } catch (error) {
    const message = error instanceof Error && error.message === "Keep at least one administrator."
      ? error.message
      : dbError(error, "Could not delete that user.");
    go(`/admin/users/${id}`, "error", message);
  }
  go("/admin/users", "notice", "User deleted.");
}
