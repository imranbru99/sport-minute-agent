import Link from "next/link";
import { Flash } from "@/components/flash";
import { PageIntro } from "@/components/prose";
import { MinuteTable } from "@/components/minute-table";
import { noteScope } from "@/lib/access";
import { formatDay, weekLabel } from "@/lib/format";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";
import { currentWeekStart, minutesForSum, SUM_RULE } from "@/lib/sport";
import { sumEnabled } from "@/lib/settings";

export default async function DeskPage({
  searchParams,
}: {
  searchParams: Promise<{ notice?: string; error?: string }>;
}) {
  const query = await searchParams;
  const user = await requireUser();
  const weekStart = currentWeekStart();
  const where = { ...noteScope(user), weekStart };
  const [notes, filed, enabled] = await Promise.all([
    prisma.minuteNote.findMany({
      where,
      orderBy: [{ loggedOn: "asc" }, { createdAt: "asc" }],
      include: { owner: { select: { name: true, email: true } } },
    }),
    prisma.weekSum.findMany({
      where: user.role === "USER" ? { ownerId: user.id, weekStart } : { weekStart },
      include: { owner: { select: { name: true } } },
      orderBy: { totalMinutes: "desc" },
    }),
    sumEnabled(),
  ]);
  const openTotal = minutesForSum(notes);
  const ownFiled = filed.find((row) => row.ownerId === user.id);
  return (
    <section className="section">
      <div className="wrap stack">
        <PageIntro
          kicker={weekLabel(weekStart)}
          title={`Hello, ${user.name.split(" ")[0]}`}
          lede={SUM_RULE}
        />
        <Flash notice={query.notice} error={query.error} />
        <div className="grid-3">
          <div className="stat"><b>{openTotal}</b>Open minutes this week</div>
          <div className="stat"><b>{ownFiled ? ownFiled.totalMinutes : "—"}</b>Your filed sum</div>
          <div className="stat"><b>{enabled ? "On" : "Off"}</b>sumEnabled</div>
        </div>
        <div className="cluster">
          <Link className="btn" href="/desk/minutes/new">Log minutes</Link>
          <Link className="btn btn-secondary" href="/desk/weeks">Week sums</Link>
        </div>
        <MinuteTable rows={notes} hrefBase="/desk/minutes" showOwner={user.role !== "USER"} />
        {user.role !== "USER" ? (
          <article className="card">
            <h2>Filed this week</h2>
            <ul>
              {filed.map((row) => (
                <li key={row.id}>{row.owner.name}: {row.totalMinutes} minutes, filed {formatDay(row.filedAt.toISOString().slice(0, 10))}</li>
              ))}
              {filed.length === 0 ? <li>No filed sum for this week yet.</li> : null}
            </ul>
          </article>
        ) : null}
      </div>
    </section>
  );
}
