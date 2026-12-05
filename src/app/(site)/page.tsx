import type { Metadata } from "next";
import Link from "next/link";
import { APP_NAME, APP_TAGLINE } from "@/lib/constants";
import { SEEDED_WEEK, STOP_LINE, SUM_RULE, minutesForSum, stopLineFor } from "@/lib/sport";

export const metadata: Metadata = {
  title: "Sport word, whole minutes",
  description: "Log a sport word and whole minutes. Sport Minute files the Monday week sum and a stop line when a note contains the whole word pain.",
};

export default function HomePage() {
  const rows = SEEDED_WEEK.map((row) => ({ ...row, stopLine: stopLineFor(row.note) }));
  const total = minutesForSum(rows);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: APP_NAME,
    applicationCategory: "BusinessApplication",
    operatingSystem: "Web",
    description: APP_TAGLINE,
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <section className="hero">
        <div className="wrap">
          <p className="kicker" style={{ color: "white" }}>Track green, white lane lines</p>
          <h1>{APP_TAGLINE}</h1>
          <p>
            A person writes one sport word and a whole number of minutes. SPORT_SUM files the total for that Monday-to-Sunday week.
            If the note contains the whole word pain, the row also files “{STOP_LINE}”
          </p>
          <div className="cluster" style={{ marginTop: "1.2rem" }}>
            <Link className="btn" href="/register" style={{ background: "white", color: "#0d4a24" }}>Open a lane</Link>
            <Link className="btn btn-secondary" href="/ledger">See the 45-minute week</Link>
          </div>
        </div>
      </section>
      <section className="section">
        <div className="wrap stack">
          <p className="rule">{SUM_RULE}</p>
          <div className="grid-3">
            <article className="card">
              <h2>One word</h2>
              <p>Run, swim, cycle. The sport field is a single word, two to twenty-four letters, stored in lowercase.</p>
            </article>
            <article className="card">
              <h2>Whole minutes</h2>
              <p>Twenty is allowed. Twenty and a half is not. The desk rejects fractions before they can reach the sum.</p>
            </article>
            <article className="card">
              <h2>Filed sum</h2>
              <p>The seeded week is run 20, swim 15, and cycle 10. The pain row stays in the total, so the filed sum is {total}.</p>
            </article>
          </div>
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr><th>Sport</th><th>Minutes</th><th>Note</th><th>Stop line</th></tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr key={row.sport}>
                    <td>{row.sport}</td>
                    <td>{row.minutes}</td>
                    <td>{row.note}</td>
                    <td>{row.stopLine ? <span className="stop">{row.stopLine}</span> : "—"}</td>
                  </tr>
                ))}
                <tr>
                  <td>Filed sum</td>
                  <td>{total}</td>
                  <td colSpan={2}>Run and swim alone are 35. The cycle row is included.</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </>
  );
}
