import type { Metadata } from "next";
import { PageIntro, Prose } from "@/components/prose";

export const metadata: Metadata = { title: "Privacy" };

const BODY = `Sport Minute stores account names, email addresses, password hashes, sport notes, week sums, job rows, audit rows, blog posts, and contact messages in a SQLite file on this install.

Passwords are hashed with bcrypt before they are saved. The session cookie is httpOnly, SameSite lax, and signed with HS256. The browser script cannot read the token.

A member sees their own notes and week sums. Staff and administrators can read the whole lane because that is their desk job. Staff cannot change roles or delete users.

Contact messages stay in the database. This install does not email them onward and does not sell the ledger.

The stop line is text stored on a note. It is not a medical record and it is not shared with a clinic by this software. If a note contains the whole word pain, the person who can open that row can read “Stop and contact a clinician.”

You can ask the registrar to correct a name or to remove an account. An administrator performs the removal. Deleting a user also removes that person’s notes and week sums.`;

export default function PrivacyPage() {
  return (
    <section className="section">
      <div className="narrow">
        <PageIntro kicker="Privacy" title="What this install keeps" />
        <Prose body={BODY} />
      </div>
    </section>
  );
}
