import { PageIntro } from "@/components/prose";
import { noteScope } from "@/lib/access";
import { formatWhen, weekLabel } from "@/lib/format";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";
import { SUM_RULE } from "@/lib/sport";

export default async function WeeksPage() {
  const user = await requireUser();
  const rows = await prisma.weekSum.findMany({
    where: noteScope(user),
    orderBy: [{ weekStart: "desc" }, { totalMinutes: "desc" }],
    include: { owner: { select: { name: true, email: true } } },
  });
  return (
    <section className="section">
      <div className="wrap stack">
        <PageIntro kicker="SPORT_SUM" title="Filed week sums" lede={SUM_RULE} />
        {rows.length === 0 ? <p className="empty">No week sum has been filed for this view yet.</p> : null}
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Week</th>
                {user.role !== "USER" ? <th>Person</th> : null}
                <th>Minutes</th>
                <th>Notes</th>
                <th>Filed</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.id}>
                  <td>{weekLabel(row.weekStart)}</td>
                  {user.role !== "USER" ? <td>{row.owner.name}</td> : null}
                  <td>{row.totalMinutes}</td>
                  <td>{row.noteCount}</td>
                  <td>{formatWhen(row.filedAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
