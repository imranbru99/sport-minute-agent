import { Flash } from "@/components/flash";
import { PageIntro } from "@/components/prose";
import { ROLE_LABEL } from "@/lib/constants";
import { requireUser } from "@/lib/session";
import { updateAccount } from "@/server/account-actions";

export default async function AccountPage({
  searchParams,
}: {
  searchParams: Promise<{ notice?: string; error?: string }>;
}) {
  const query = await searchParams;
  const user = await requireUser();
  return (
    <section className="section">
      <div className="narrow stack">
        <PageIntro
          kicker={ROLE_LABEL[user.role]}
          title="Your account"
          lede={`${user.email}. Role changes are not available on this screen.`}
        />
        <Flash notice={query.notice} error={query.error} />
        <form action={updateAccount} className="form-card stack">
          <label className="field"><span>Name</span><input name="name" required defaultValue={user.name} minLength={2} maxLength={80} /></label>
          <label className="field"><span>Title</span><input name="title" defaultValue={user.title} maxLength={80} /></label>
          <label className="field"><span>New password</span><input name="password" type="password" autoComplete="new-password" minLength={8} maxLength={72} /></label>
          <button className="btn" type="submit">Save account</button>
        </form>
      </div>
    </section>
  );
}
