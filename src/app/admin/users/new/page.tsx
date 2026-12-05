import { Flash } from "@/components/flash";
import { PageIntro } from "@/components/prose";
import { requireStaff } from "@/lib/session";
import { createUser } from "@/server/people-actions";

export default async function NewUserPage({
  searchParams,
}: {
  searchParams: Promise<{ notice?: string; error?: string }>;
}) {
  const query = await searchParams;
  const actor = await requireStaff();
  return (
    <section className="section">
      <div className="narrow stack">
        <PageIntro kicker="New person" title="Add an account" lede={actor.role === "ADMIN" ? "Choose a role. Keep at least one administrator on the install." : "Staff can create members only. The role field is not offered here."} />
        <Flash notice={query.notice} error={query.error} />
        <form action={createUser} className="form-card stack">
          <label className="field"><span>Name</span><input name="name" required minLength={2} maxLength={80} /></label>
          <label className="field"><span>Email</span><input name="email" type="email" required /></label>
          <label className="field"><span>Title</span><input name="title" maxLength={80} /></label>
          <label className="field"><span>Password</span><input name="password" type="password" required minLength={8} maxLength={72} /></label>
          {actor.role === "ADMIN" ? (
            <label className="field">
              <span>Role</span>
              <select name="role" defaultValue="USER">
                <option value="USER">Member</option>
                <option value="STAFF">Staff</option>
                <option value="ADMIN">Administrator</option>
              </select>
            </label>
          ) : null}
          <button className="btn" type="submit">Create user</button>
        </form>
      </div>
    </section>
  );
}
