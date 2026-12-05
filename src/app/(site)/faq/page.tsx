import type { Metadata } from "next";
import { PageIntro } from "@/components/prose";
import { STOP_LINE } from "@/lib/sport";

export const metadata: Metadata = { title: "FAQ" };

const FAQ = [
  ["What is a whole minute?", "A whole minute is an integer from 1 to 1440. The form rejects decimals and mixed text such as 20.5 or 20 minutes."],
  ["Does a pain row leave the sum?", "No. The chosen rule includes it. Run 20 and swim 15 are 35. Cycle 10, with the whole word pain in the note, brings the filed sum to 45. The stop line sits on that cycle row only."],
  ["Does the word painful file the stop line?", `No. The match is the whole word pain. A note that says the start felt painful stays clear. A note that says knee pain files “${STOP_LINE}”.`],
  ["What does the stop line mean?", "It tells the reader to stop and contact a clinician. It is not a diagnosis, a coaching cue, or injury treatment. The desk adds no further clinical text."],
  ["What happens if sumEnabled is off?", "SPORT_SUM still runs, records a skip, and leaves the existing filed sum unchanged."],
  ["Can staff delete a user or change a role?", "No. Those actions are refused in the server actions, even if a form is edited in the browser. Only an administrator can edit roles or delete users."],
  ["Does the desk send email or take payment?", "No. Contact messages stay in the local database. Plan prices are labels. There is no checkout."],
  ["Where do the files live?", "SQLite at prisma/dev.db. Sessions are httpOnly JWTs signed with HS256. There is no Redis and no uploaded file store."],
];

export default function FaqPage() {
  return (
    <section className="section">
      <div className="narrow stack">
        <PageIntro kicker="Questions" title="Straight answers from the filing rules" />
        {FAQ.map(([question, answer]) => (
          <article className="card" key={question}>
            <h2>{question}</h2>
            <p>{answer}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
