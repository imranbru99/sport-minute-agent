import type { Metadata } from "next";
import { PageIntro } from "@/components/prose";

export const metadata: Metadata = { title: "Features" };

const FEATURES = [
  ["Sport word", "One lowercase word, letters only. The field rejects spaces and numbers so the ledger stays a word, not a sentence."],
  ["Whole minutes", "Integers from 1 to 1440. A decimal never reaches SPORT_SUM."],
  ["Monday week", "Each note belongs to the Monday that opens its calendar week. Sunday is the last day of that week."],
  ["SPORT_SUM", "The job files one total per person per week. Pain rows are included. The stop line is refreshed on the matching rows."],
  ["sumEnabled", "When the flag is off, a due job skips the write. The last filed sum stays as it was."],
  ["Roles", "Administrators edit roles and delete users. Staff can read the lane and file sums, and the server refuses role edits and user deletes from staff."],
  ["CSV", "Members download their notes and week sums. Staff and administrators download the whole lane."],
  ["Dark and light", "The header keeps white lane lines on track green in both themes. The choice is stored in this browser."],
];

export default function FeaturesPage() {
  return (
    <section className="section">
      <div className="wrap stack">
        <PageIntro
          kicker="Desk"
          title="What the lane actually stores"
          lede="Sport Minute is a filing desk. It does not coach a session and it does not describe injury treatment."
        />
        <div className="grid-2">
          {FEATURES.map(([title, body]) => (
            <article className="card" key={title}>
              <h2>{title}</h2>
              <p>{body}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
