import { PageIntro } from "@/components/prose";
import { requireUser } from "@/lib/session";

export default async function ExportPage() {
  const user = await requireUser();
  const scope = user.role === "USER" ? "your notes and week sums" : "every note and week sum on this install";
  return (
    <section className="section">
      <div className="narrow stack">
        <PageIntro
          kicker="CSV"
          title="Download the ledger"
          lede={`This export covers ${scope}. Files open in a spreadsheet. Nothing is uploaded.`}
        />
        <div className="cluster">
          <a className="btn" href="/api/minutes/export">Notes CSV</a>
          <a className="btn btn-secondary" href="/api/weeks/export">Week sums CSV</a>
        </div>
        <article className="card">
          <h2>Note columns</h2>
          <p>loggedOn, weekStart, sport, minutes, note, stopLine, ownerName, ownerEmail.</p>
        </article>
        <article className="card">
          <h2>Week columns</h2>
          <p>weekStart, totalMinutes, noteCount, filedAt, ownerName, ownerEmail.</p>
        </article>
      </div>
    </section>
  );
}
