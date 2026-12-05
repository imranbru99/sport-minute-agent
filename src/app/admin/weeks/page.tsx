import { PageIntro } from "@/components/prose";
import { formatWhen, weekLabel } from "@/lib/format";
import { prisma } from "@/lib/prisma";
import { SUM_RULE } from "@/lib/sport";

export default async function AdminWeeksPage() {
  const rows = await prisma.weekSum.findMany({
    orderBy: [{ weekStart: "desc" }, { owner: { name: "asc" } }],
    include: { owner: { select: { name: true, email: true } } },
  });
  return (
    <section className="section">
      <div className="wrap stack">
        <PageIntro kicker="Filed" title="Week sums" lede={SUM_RULE} />
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr><th>Week</th><th>Person</th><th>Minutes</th><th>Notes</th><th>Filed</th></tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.id}>
                  <td>{weekLabel(row.weekStart)}</td>
                  <td>{row.owner.name}</td>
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
