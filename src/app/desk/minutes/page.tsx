import Link from "next/link";
import { Flash } from "@/components/flash";
import { MinuteTable } from "@/components/minute-table";
import { PageIntro } from "@/components/prose";
import { noteScope } from "@/lib/access";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";

export default async function MinutesPage({
  searchParams,
}: {
  searchParams: Promise<{ notice?: string; error?: string; q?: string }>;
}) {
  const query = await searchParams;
  const user = await requireUser();
  const q = (query.q || "").trim().toLowerCase();
  const notes = await prisma.minuteNote.findMany({
    where: {
      ...noteScope(user),
      ...(q ? { OR: [{ sport: { contains: q } }, { note: { contains: q } }] } : {}),
    },
    orderBy: [{ loggedOn: "desc" }, { createdAt: "desc" }],
    include: { owner: { select: { name: true, email: true } } },
    take: 200,
  });
  return (
    <section className="section">
      <div className="wrap stack">
        <PageIntro kicker="Minutes" title="Sport notes" lede="Each row is one sport word and a count of whole minutes." />
        <Flash notice={query.notice} error={query.error} />
        <div className="cluster">
          <Link className="btn" href="/desk/minutes/new">Log minutes</Link>
          <form className="cluster" action="/desk/minutes">
            <input name="q" defaultValue={q} placeholder="Filter by sport or note" aria-label="Filter notes" />
            <button className="btn btn-secondary" type="submit">Filter</button>
          </form>
        </div>
        <MinuteTable rows={notes} hrefBase="/desk/minutes" showOwner={user.role !== "USER"} />
      </div>
    </section>
  );
}
