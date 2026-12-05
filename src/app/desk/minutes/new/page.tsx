import { Flash } from "@/components/flash";
import { MinuteForm } from "@/components/minute-form";
import { PageIntro } from "@/components/prose";
import { STOP_LINE } from "@/lib/sport";
import { loadMinuteForm } from "@/server/minute-actions";

export default async function NewMinutePage({
  searchParams,
}: {
  searchParams: Promise<{ notice?: string; error?: string }>;
}) {
  const query = await searchParams;
  const { owners } = await loadMinuteForm();
  return (
    <section className="section">
      <div className="narrow stack">
        <PageIntro
          kicker="New note"
          title="Log a sport word and whole minutes"
          lede={`If the note contains the whole word pain, the row files “${STOP_LINE}” and those minutes stay in the week sum.`}
        />
        <Flash notice={query.notice} error={query.error} />
        <MinuteForm owners={owners} />
      </div>
    </section>
  );
}
