import Link from "next/link";
import { notFound } from "next/navigation";
import { PageIntro } from "@/components/prose";
import { formatDay, weekLabel } from "@/lib/format";
import { prisma } from "@/lib/prisma";

export default async function AdminMinutePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const note = await prisma.minuteNote.findUnique({
    where: { id },
    include: { owner: { select: { name: true, email: true } } },
  });
  if (!note) notFound();
  return (
    <section className="section">
      <div className="narrow stack">
        <PageIntro kicker={weekLabel(note.weekStart)} title={`${note.sport} · ${note.minutes} minutes`} lede={`${note.owner.name} · ${formatDay(note.loggedOn)}`} />
        <article className="card stack">
          <p>{note.note || "No note on this row."}</p>
          <p>Stop line: {note.stopLine ? <span className="stop">{note.stopLine}</span> : "None on this row."}</p>
          <p>Email: {note.owner.email}</p>
        </article>
        <Link className="btn" href={`/desk/minutes/${note.id}/edit`}>Edit on the desk</Link>
      </div>
    </section>
  );
}
