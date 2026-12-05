import { prisma } from "./prisma";

export async function getSetting(key: string, fallback: string) {
  const row = await prisma.setting.findUnique({ where: { key } });
  return row?.value ?? fallback;
}

export async function sumEnabled() {
  return (await getSetting("sumEnabled", "true")) === "true";
}

export async function laneName() {
  return getSetting("laneName", "Riverside lane desk");
}
