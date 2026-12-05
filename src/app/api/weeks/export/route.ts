import { NextResponse } from "next/server";
import { noteScope } from "@/lib/access";
import { toCsv } from "@/lib/csv";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/session";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  const rows = await prisma.weekSum.findMany({
    where: noteScope(user),
    include: { owner: { select: { name: true, email: true } } },
    orderBy: [{ weekStart: "desc" }],
  });
  const csv = toCsv(
    ["weekStart", "totalMinutes", "noteCount", "filedAt", "ownerName", "ownerEmail"],
    rows.map((row) => [
      row.weekStart,
      row.totalMinutes,
      row.noteCount,
      row.filedAt.toISOString(),
      row.owner.name,
      row.owner.email,
    ]),
  );
  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": "attachment; filename=\"sport-week-sums.csv\"",
      "Cache-Control": "no-store",
    },
  });
}
