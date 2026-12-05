import { PageIntro } from "@/components/prose";
import { formatWhen } from "@/lib/format";
import { prisma } from "@/lib/prisma";

export default async function AuditPage() {
  const rows = await prisma.auditLog.findMany({
    orderBy: { createdAt: "desc" },
    take: 80,
    include: { user: { select: { name: true, email: true } } },
  });
  return (
    <section className="section">
      <div className="wrap stack">
        <PageIntro kicker="Audit" title="What the desk recorded" />
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr><th>When</th><th>Who</th><th>Action</th><th>Entity</th><th>Detail</th></tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.id}>
                  <td>{formatWhen(row.createdAt)}</td>
                  <td>{row.user?.name || "System"}</td>
                  <td>{row.action}</td>
                  <td>{row.entityType}</td>
                  <td>{row.meta}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
