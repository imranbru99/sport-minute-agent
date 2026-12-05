import type { Metadata } from "next";
import { PageIntro } from "@/components/prose";
import { laneName } from "@/lib/settings";

export const metadata: Metadata = { title: "About" };

export default async function AboutPage() {
  const lane = await laneName();
  return (
    <section className="section">
      <div className="narrow stack">
        <PageIntro
          kicker={lane}
          title="A minute ledger with a hard stop line"
          lede="Sport Minute is for a person, a club desk, or a household that wants sport words and whole minutes in one place."
        />
        <p>
          The product records what was logged and files a week sum. It does not suggest a session, a pace, a load, or a way to treat a sore spot.
          When a note contains the whole word pain, the only extra sentence is “Stop and contact a clinician.” That sentence is a filing marker on the row.
        </p>
        <p>
          {lane} is the name of this install. Administrators can change it, and they can turn sumEnabled off when a week should not be rewritten.
          Staff keep the desk moving and cannot change who holds which role.
        </p>
        <p>
          Sport Minute is published by Imran Ahmed. Write to me@imrandev.bd or read the project notes on GitHub at github.com/imranbru99.
        </p>
      </div>
    </section>
  );
}
