import Link from "next/link";
import { PageIntro } from "@/components/prose";
import { prisma } from "@/lib/prisma";
import { requireStaff } from "@/lib/session";
import { currentWeekStart } from "@/lib/sport";
import { sumEnabled } from "@/lib/settings";

export default async function AdminHomePage() {
  const actor = await requireStaff();
  const weekStart = currentWeekStart();
  const [people, notes, sums, pending, enabled, member] = await Promise.all([
    prisma.user.count(),
    prisma.minuteNote.count(),
    prisma.weekSum.count(),
    prisma.job.count({ where: { status: "pending" } }),
    sumEnabled(),
    prisma.user.findUnique({
      where: { email: "user@sportminute.test" },
      include: { weekSums: { where: { weekStart } } },
    }),
  ]);
  const filed = member?.weekSums[0]?.totalMinutes;
  return (
    <section className="section">
      <div className="wrap stack">
        <PageIntro
          kicker="Registrar"
          title={`Desk overview for ${actor.name.split(" ")[0]}`}
          lede="SPORT_SUM files week totals. sumEnabled decides whether a due job writes."
        />
        <div className="grid-3">
          <div className="stat"><b>{people}</b>People</div>
          <div className="stat"><b>{notes}</b>Notes</div>
          <div className="stat"><b>{sums}</b>Filed weeks</div>
          <div className="stat"><b>{pending}</b>Pending jobs</div>
          <div className="stat"><b>{enabled ? "On" : "Off"}</b>sumEnabled</div>
          <div className="stat"><b>{filed ?? "—"}</b>Member week sum</div>
        </div>
        <div className="cluster">
          <Link className="btn" href="/admin/jobs">Jobs</Link>
          <Link className="btn btn-secondary" href="/admin/settings">Settings</Link>
          <Link className="btn btn-secondary" href="/admin/users">People</Link>
        </div>
      </div>
    </section>
  );
}
