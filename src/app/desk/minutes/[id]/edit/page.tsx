import { Flash } from "@/components/flash";
import { MinuteForm } from "@/components/minute-form";
import { PageIntro } from "@/components/prose";
import { loadMinuteForm } from "@/server/minute-actions";

export default async function EditMinutePage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ notice?: string; error?: string }>;
}) {
  const { id } = await params;
  const query = await searchParams;
  const { note, owners } = await loadMinuteForm(id);
  if (!note) return null;
  return (
    <section className="section">
      <div className="narrow stack">
        <PageIntro kicker="Edit" title={`${note.sport} on ${note.loggedOn}`} lede="Saving the note queues SPORT_SUM for the weeks involved." />
        <Flash notice={query.notice} error={query.error} />
        <MinuteForm note={note} owners={owners} />
      </div>
    </section>
  );
}
