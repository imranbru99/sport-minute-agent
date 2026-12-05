import { redirect } from "next/navigation";

export function text(value: FormDataEntryValue | null): string {
  return typeof value === "string" ? value.trim() : "";
}

export function go(path: string, key: "notice" | "error", message: string): never {
  const [pathname, existing] = path.split("?");
  const params = new URLSearchParams(existing || "");
  params.set(key, message);
  redirect(`${pathname}?${params.toString()}`);
}

export function safeNext(value: string, fallback: string) {
  if (!value.startsWith("/") || value.startsWith("//") || value.includes("\\") || value.includes("://")) {
    return fallback;
  }
  return value;
}

export function requireText(value: string, label: string, min: number, max: number) {
  if (value.length < min || value.length > max) {
    return { ok: false as const, error: `${label} needs ${min} to ${max} characters.` };
  }
  return { ok: true as const, value };
}

export function requireEmail(value: string) {
  const email = value.toLowerCase();
  if (email.length < 6 || email.length > 120 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { ok: false as const, error: "Enter a valid email address." };
  }
  return { ok: true as const, value: email };
}

export function requirePassword(value: string) {
  if (value.length < 8 || value.length > 72) {
    return { ok: false as const, error: "Password needs 8 to 72 characters." };
  }
  return { ok: true as const, value };
}

export function slugify(value: string) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 80);
}

export function parseRole(value: string): "ADMIN" | "STAFF" | "USER" | null {
  if (value === "ADMIN" || value === "STAFF" || value === "USER") return value;
  return null;
}

export function dbError(error: unknown, fallback: string) {
  if (error && typeof error === "object" && "code" in error && error.code === "P2002") {
    return "That value is already in use.";
  }
  return fallback;
}
