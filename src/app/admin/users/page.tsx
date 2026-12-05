import Link from "next/link";
import { Flash } from "@/components/flash";
import { PageIntro } from "@/components/prose";
import { ROLE_LABEL } from "@/lib/constants";
import { prisma } from "@/lib/prisma";
import { requireStaff } from "@/lib/session";

export default async function UsersPage({
  searchParams,
}: {
  searchParams: Promise<{ notice?: string; error?: string }>;
}) {
  const query = await searchParams;
  await requireStaff();
  const users = await prisma.user.findMany({
    orderBy: { name: "asc" },
    include: { _count: { select: { minutes: true, weekSums: true } } },
  });
  return (
    <section className="section">
      <div className="wrap stack">
        <PageIntro kicker="People" title="Accounts on this install" lede="Staff can add a member and edit a name. Staff cannot edit roles or delete users." />
        <Flash notice={query.notice} error={query.error} />
        <Link className="btn" href="/admin/users/new">Add a person</Link>
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr><th>Name</th><th>Email</th><th>Role</th><th>Notes</th><th>Weeks</th></tr>
            </thead>
            <tbody>
              {users.map((user) => (
                <tr key={user.id}>
                  <td><Link href={`/admin/users/${user.id}`}>{user.name}</Link></td>
                  <td>{user.email}</td>
                  <td>{ROLE_LABEL[user.role]}</td>
                  <td>{user._count.minutes}</td>
                  <td>{user._count.weekSums}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
