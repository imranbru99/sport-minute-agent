import type { Role } from "@prisma/client";

export function canManage(role: Role) {
  return role === "ADMIN" || role === "STAFF";
}

export function canTouchNote(user: { id: string; role: Role }, ownerId: string) {
  return canManage(user.role) || user.id === ownerId;
}

export function noteScope(user: { id: string; role: Role }) {
  if (user.role === "USER") return { ownerId: user.id };
  return {};
}
