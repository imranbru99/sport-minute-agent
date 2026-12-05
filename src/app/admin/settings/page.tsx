import { Flash } from "@/components/flash";
import { PageIntro } from "@/components/prose";
import { requireStaff } from "@/lib/session";
import { laneName, sumEnabled } from "@/lib/settings";
import { saveSettings } from "@/server/system-actions";

export default async function SettingsPage({
  searchParams,
}: {
  searchParams: Promise<{ notice?: string; error?: string }>;
}) {
  const query = await searchParams;
  const actor = await requireStaff();
  const [name, enabled] = await Promise.all([laneName(), sumEnabled()]);
  return (
    <section className="section">
      <div className="narrow stack">
        <PageIntro
          kicker="Install"
          title="sumEnabled and the lane name"
          lede="When sumEnabled is off, SPORT_SUM skips the write. Stored week sums stay as they were last filed."
        />
        <Flash notice={query.notice} error={query.error} />
        {actor.role === "ADMIN" ? (
          <form action={saveSettings} className="form-card stack">
            <label className="field"><span>Lane name</span><input name="laneName" defaultValue={name} maxLength={80} /></label>
            <label className="check">
              <input name="sumEnabled" type="checkbox" defaultChecked={enabled} />
              <span>sumEnabled — file week sums. Clear this and the job skips.</span>
            </label>
            <button className="btn" type="submit">Save settings</button>
          </form>
        ) : (
          <article className="card">
            <p>Lane name: {name}</p>
            <p>sumEnabled is {enabled ? "on" : "off"}.</p>
            <p>Staff cannot change install settings.</p>
          </article>
        )}
      </div>
    </section>
  );
}
