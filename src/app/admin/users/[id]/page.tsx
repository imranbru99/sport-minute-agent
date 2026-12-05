import { notFound } from "next/navigation";
import { Flash } from "@/components/flash";
import { PageIntro } from "@/components/prose";
import { ROLE_BLURB, ROLE_LABEL } from "@/lib/constants";
import { prisma } from "@/lib/prisma";
import { requireStaff } from "@/lib/session";
import { deleteUser, updateUser } from "@/server/people-actions";

export default async function UserDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ notice?: string; error?: string }>;
}) {
  const { id } = await params;
  const query = await searchParams;
  const actor = await requireStaff();
  const user = await prisma.user.findUnique({ where: { id } });
  if (!user) notFound();
  return (
    <section className="section">
      <div className="narrow stack">
        <PageIntro kicker={ROLE_LABEL[user.role]} title={user.name} lede={ROLE_BLURB[user.role]} />
        <Flash notice={query.notice} error={query.error} />
        <form action={updateUser} className="form-card stack">
          <input type="hidden" name="id" value={user.id} />
          <label className="field"><span>Name</span><input name="name" required defaultValue={user.name} /></label>
          <label className="field"><span>Email</span><input name="email" type="email" required defaultValue={user.email} /></label>
          <label className="field"><span>Title</span><input name="title" defaultValue={user.title} maxLength={80} /></label>
          <label className="field"><span>New password</span><input name="password" type="password" minLength={8} maxLength={72} /></label>
          {actor.role === "ADMIN" ? (
            <label className="field">
              <span>Role</span>
              <select name="role" defaultValue={user.role}>
                <option value="USER">Member</option>
                <option value="STAFF">Staff</option>
                <option value="ADMIN">Administrator</option>
              </select>
            </label>
          ) : (
            <p>Staff cannot edit roles. This account stays {ROLE_LABEL[user.role]}.</p>
          )}
          <button className="btn" type="submit">Save person</button>
        </form>
        {actor.role === "ADMIN" ? (
          <form action={deleteUser} className="form-card stack">
            <input type="hidden" name="id" value={user.id} />
            <label className="check">
              <input type="checkbox" name="confirm" value="yes" />
              <span>Delete this account, its notes, and its week sums.</span>
            </label>
            <button className="btn btn-danger" type="submit">Delete user</button>
          </form>
        ) : (
          <p className="card">Staff cannot delete users. That action is not on this page, and the server refuses it.</p>
        )}
      </div>
    </section>
  );
}
