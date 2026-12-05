import type { Metadata } from "next";
import Link from "next/link";
import { PageIntro } from "@/components/prose";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = { title: "Pricing" };

export default async function PricingPage() {
  const plans = await prisma.plan.findMany({ where: { active: true }, orderBy: { sortOrder: "asc" } });
  return (
    <section className="section">
      <div className="wrap stack">
        <PageIntro
          kicker="Labels only"
          title="Plans on this install do not check out"
          lede="The prices below are labels a registrar can edit. Sport Minute has no payment form, no card capture, and no invoice charge."
        />
        <div className="grid-3">
          {plans.map((plan) => (
            <article className="card stack" key={plan.id}>
              <p className="kicker">{plan.audience}</p>
              <h2>{plan.name}</h2>
              <p className="display" style={{ fontSize: "2rem" }}>{plan.priceLabel}</p>
              <p>{plan.detail}</p>
              <ul>
                {plan.features.split("\n").filter(Boolean).map((line) => (
                  <li key={line}>{line}</li>
                ))}
              </ul>
            </article>
          ))}
        </div>
        <p>Questions about a label go to the <Link href="/contact">contact form</Link>. The form stores a message on this install. It does not email anyone.</p>
      </div>
    </section>
  );
}
