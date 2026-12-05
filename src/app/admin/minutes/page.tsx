import Link from "next/link";
import { MinuteTable } from "@/components/minute-table";
import { PageIntro } from "@/components/prose";
import { prisma } from "@/lib/prisma";

export default async function AdminMinutesPage() {
  const notes = await prisma.minuteNote.findMany({
    orderBy: [{ loggedOn: "desc" }, { createdAt: "desc" }],
    include: { owner: { select: { name: true, email: true } } },
    take: 200,
  });
  return (
    <section className="section">
      <div className="wrap stack">
        <PageIntro kicker="Lane" title="Every sport note" lede="Open a row for the stop line, or log a note for any person from the desk." />
        <Link className="btn" href="/desk/minutes/new">Log minutes</Link>
        <MinuteTable rows={notes} hrefBase="/admin/minutes" showOwner />
      </div>
    </section>
  );
}
