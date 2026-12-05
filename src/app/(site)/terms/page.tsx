import type { Metadata } from "next";
import { PageIntro, Prose } from "@/components/prose";

export const metadata: Metadata = { title: "Terms" };

const BODY = `Sport Minute is a filing desk for a sport word and whole minutes. It is not a coaching service and it is not injury treatment. The stop line is a stored sentence, not a clinical opinion from this software.

You are responsible for the words you type. Whole minutes should be the minutes you counted. The week sum is the arithmetic of those notes, including a row that carries the stop line.

Plan prices shown on the pricing page are labels. This install does not take payment, so a label is not an order and not a subscription charge.

Accounts are issued as member, staff, or administrator. Staff agree that role changes and user deletion stay with an administrator. Trying to send those actions from a staff session is refused.

The software is provided on this install as a local desk. If SPORT_SUM is skipped because sumEnabled is off, the previous filed sum remains the filed sum until a later job writes a new one.

Questions about these terms can be stored through the contact form.`;

export default function TermsPage() {
  return (
    <section className="section">
      <div className="narrow">
        <PageIntro kicker="Terms" title="How this desk may be used" />
        <Prose body={BODY} />
      </div>
    </section>
  );
}
