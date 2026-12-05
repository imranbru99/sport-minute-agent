import { NextResponse } from "next/server";
import { noteScope } from "@/lib/access";
import { toCsv } from "@/lib/csv";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/session";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  const notes = await prisma.minuteNote.findMany({
    where: noteScope(user),
    include: { owner: { select: { name: true, email: true } } },
    orderBy: [{ loggedOn: "desc" }, { createdAt: "desc" }],
  });
  const csv = toCsv(
    ["loggedOn", "weekStart", "sport", "minutes", "note", "stopLine", "ownerName", "ownerEmail"],
    notes.map((note) => [
      note.loggedOn,
      note.weekStart,
      note.sport,
      note.minutes,
      note.note,
      note.stopLine,
      note.owner.name,
      note.owner.email,
    ]),
  );
  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": "attachment; filename=\"sport-minutes.csv\"",
      "Cache-Control": "no-store",
    },
  });
}
