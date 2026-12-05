import { Flash } from "@/components/flash";
import { PageIntro } from "@/components/prose";
import { prisma } from "@/lib/prisma";
import { updatePlan } from "@/server/content-actions";

export default async function PlansPage({
  searchParams,
}: {
  searchParams: Promise<{ notice?: string; error?: string }>;
}) {
  const query = await searchParams;
  const plans = await prisma.plan.findMany({ orderBy: { sortOrder: "asc" } });
  return (
    <section className="section">
      <div className="wrap stack">
        <PageIntro kicker="Labels" title="Plan copy" lede="Editing a label does not open a checkout. This install does not take payment." />
        <Flash notice={query.notice} error={query.error} />
        {plans.map((plan) => (
          <form key={plan.id} action={updatePlan} className="form-card stack">
            <input type="hidden" name="id" value={plan.id} />
            <label className="field"><span>Name</span><input name="name" defaultValue={plan.name} required /></label>
            <label className="field"><span>Price label</span><input name="priceLabel" defaultValue={plan.priceLabel} required /></label>
            <label className="field"><span>Audience</span><input name="audience" defaultValue={plan.audience} required /></label>
            <label className="field"><span>Detail</span><textarea name="detail" rows={3} defaultValue={plan.detail} required /></label>
            <label className="field"><span>Features, one per line</span><textarea name="features" rows={4} defaultValue={plan.features} /></label>
            <label className="check"><input type="checkbox" name="active" defaultChecked={plan.active} /><span>Shown on the pricing page</span></label>
            <button className="btn" type="submit">Save plan</button>
          </form>
        ))}
      </div>
    </section>
  );
}
