import type { Metadata } from "next";
import { PageIntro } from "@/components/prose";
import { STOP_LINE, SUM_RULE } from "@/lib/sport";

export const metadata: Metadata = { title: "How it works" };

export default function HowItWorksPage() {
  return (
    <section className="section">
      <div className="narrow stack">
        <PageIntro
          kicker="Method"
          title="From a sport word to a filed week"
          lede="Sport Minute keeps the path short. A note is stored, a stop line is decided from the whole word pain, and SPORT_SUM writes one total for the week."
        />
        <article className="card stack">
          <h2>1. Log the note</h2>
          <p>The person enters a sport word, whole minutes from 1 to 1440, a calendar date, and an optional note. The week starts on the Monday of that date and ends on Sunday.</p>
        </article>
        <article className="card stack">
          <h2>2. File the stop line on the row</h2>
          <p>If the note contains the whole word pain, that row stores “{STOP_LINE}”. The word painful does not match. A neighbouring row without that word stays blank. The desk does not add stretches, ice, rest plans, or any other treatment text.</p>
        </article>
        <article className="card stack">
          <h2>3. SPORT_SUM writes the week</h2>
          <p>{SUM_RULE} The job reads every note whose week matches, refreshes stop lines, and upserts one WeekSum. When sumEnabled is off, the job finishes and leaves the previous filed total untouched.</p>
        </article>
        <article className="card stack">
          <h2>4. Run the queue</h2>
          <p>Saving a note queues SPORT_SUM and files it. An administrator or staff member can also queue the current week from the admin jobs screen, or run <code>npm run jobs</code> against anything still pending.</p>
        </article>
      </div>
    </section>
  );
}
