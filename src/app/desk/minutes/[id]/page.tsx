import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Flash } from "@/components/flash";
import { PageIntro } from "@/components/prose";
import { canTouchNote } from "@/lib/access";
import { formatDay, weekLabel } from "@/lib/format";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";
import { deleteMinute } from "@/server/minute-actions";

export default async function MinuteDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ notice?: string; error?: string }>;
}) {
  const { id } = await params;
  const query = await searchParams;
  const user = await requireUser();
  const note = await prisma.minuteNote.findUnique({
    where: { id },
    include: { owner: { select: { name: true, email: true } } },
  });
  if (!note) notFound();
  if (!canTouchNote(user, note.ownerId)) redirect("/forbidden");
  return (
    <section className="section">
      <div className="narrow stack">
        <PageIntro kicker={weekLabel(note.weekStart)} title={`${note.sport} · ${note.minutes} minutes`} lede={formatDay(note.loggedOn)} />
        <Flash notice={query.notice} error={query.error} />
        <article className="card stack">
          <p>Person: {note.owner.name} ({note.owner.email})</p>
          <p>Note: {note.note || "No note on this row."}</p>
          <p>Stop line: {note.stopLine ? <span className="stop">{note.stopLine}</span> : "None on this row."}</p>
        </article>
        <div className="cluster">
          <Link className="btn" href={`/desk/minutes/${note.id}/edit`}>Edit</Link>
          <Link className="btn btn-secondary" href="/desk/minutes">All notes</Link>
        </div>
        <form action={deleteMinute} className="form-card stack">
          <input type="hidden" name="id" value={note.id} />
          <label className="check">
            <input type="checkbox" name="confirm" value="yes" />
            <span>Remove this note and file the week again.</span>
          </label>
          <button className="btn btn-danger" type="submit">Remove note</button>
        </form>
      </div>
    </section>
  );
}
