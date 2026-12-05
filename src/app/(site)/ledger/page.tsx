import type { Metadata } from "next";
import { PageIntro } from "@/components/prose";
import { formatDay } from "@/lib/format";
import { addDays, currentWeekStart, minutesForSum, SEEDED_WEEK, stopLineFor, SUM_RULE } from "@/lib/sport";

export const metadata: Metadata = {
  title: "Ledger",
  description: "The seeded week files 45 minutes and puts the stop line on the cycle row only.",
};

export default function LedgerPage() {
  const weekStart = currentWeekStart();
  const rows = SEEDED_WEEK.map((row) => ({
    ...row,
    loggedOn: addDays(weekStart, row.dayOffset),
    stopLine: stopLineFor(row.note),
  }));
  const total = minutesForSum(rows);
  return (
    <section className="section">
      <div className="wrap stack">
        <PageIntro
          kicker="Worked week"
          title="Run 20, swim 15, cycle 10, filed 45"
          lede={`These three notes sit in the week of ${formatDay(weekStart)}. Run and swim alone are 35. The cycle note contains the whole word pain, so its 10 minutes stay in the sum.`}
        />
        <p className="rule">{SUM_RULE}</p>
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr><th>Date</th><th>Sport</th><th>Minutes</th><th>Note</th><th>Stop line</th></tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.sport}>
                  <td>{formatDay(row.loggedOn)}</td>
                  <td>{row.sport}</td>
                  <td>{row.minutes}</td>
                  <td>{row.note}</td>
                  <td>{row.stopLine ? <span className="stop">{row.stopLine}</span> : "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p>The filed sum for this week is {total}. The stop line appears on the cycle row only. A separate note that says the start felt painful does not receive the stop line, because painful is not the whole word pain.</p>
      </div>
    </section>
  );
}
