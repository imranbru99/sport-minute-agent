"use server";

import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { setSession, clearSession, getCurrentUser } from "@/lib/session";
import { writeAudit } from "@/lib/audit";
import { go, requireEmail, requirePassword, requireText, safeNext, text } from "@/lib/form";

export async function login(formData: FormData) {
  const email = requireEmail(text(formData.get("email")));
  const password = text(formData.get("password"));
  const next = safeNext(text(formData.get("next")), "/desk");
  if (!email.ok) go(`/login?next=${encodeURIComponent(next)}`, "error", email.error);
  const user = await prisma.user.findUnique({ where: { email: email.value } });
  const match = user ? await bcrypt.compare(password, user.passwordHash) : false;
  if (!user || !match) go(`/login?next=${encodeURIComponent(next)}`, "error", "That email and password did not match.");
  await setSession(user);
  await writeAudit({ userId: user.id, action: "auth.login", entityType: "User", entityId: user.id });
  redirect(next);
}

export async function register(formData: FormData) {
  const name = requireText(text(formData.get("name")), "Name", 2, 80);
  const email = requireEmail(text(formData.get("email")));
  const password = requirePassword(text(formData.get("password")));
  if (!name.ok) go("/register", "error", name.error);
  if (!email.ok) go("/register", "error", email.error);
  if (!password.ok) go("/register", "error", password.error);
  const existing = await prisma.user.findUnique({ where: { email: email.value } });
  if (existing) go("/register", "error", "An account with that email already exists.");
  const user = await prisma.user.create({
    data: {
      name: name.value,
      email: email.value,
      passwordHash: await bcrypt.hash(password.value, 10),
      role: "USER",
      title: "Lane member",
    },
  });
  await setSession(user);
  await writeAudit({ userId: user.id, action: "auth.register", entityType: "User", entityId: user.id });
  redirect("/desk");
}

export async function logout() {
  const user = await getCurrentUser();
  if (user) {
    await writeAudit({ userId: user.id, action: "auth.logout", entityType: "User", entityId: user.id });
  }
  await clearSession();
  redirect("/");
}
