import type { Metadata } from "next";
import Link from "next/link";
import { Flash } from "@/components/flash";
import { PageIntro } from "@/components/prose";
import { login } from "@/server/auth-actions";

export const metadata: Metadata = { title: "Sign in" };

const ACCOUNTS = [
  ["Administrator", "admin@sportminute.test", "Admin12345!"],
  ["Staff", "staff@sportminute.test", "Staff12345!"],
  ["Member", "user@sportminute.test", "User12345!"],
];

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ notice?: string; error?: string; next?: string }>;
}) {
  const query = await searchParams;
  const next = query.next && query.next.startsWith("/") ? query.next : "/desk";
  return (
    <section className="section">
      <div className="narrow stack">
        <PageIntro kicker="Sign in" title="Open the lane desk" lede="Use a seeded account or one you registered. The session cookie is httpOnly." />
        <Flash notice={query.notice} error={query.error} />
        <form action={login} className="form-card stack">
          <input type="hidden" name="next" value={next} />
          <label className="field"><span>Email</span><input name="email" type="email" required autoComplete="username" /></label>
          <label className="field"><span>Password</span><input name="password" type="password" required autoComplete="current-password" /></label>
          <button className="btn" type="submit">Sign in</button>
        </form>
        <p>Need a member account? <Link href="/register">Register</Link>.</p>
        <div className="table-wrap">
          <table className="table">
            <thead><tr><th>Role</th><th>Email</th><th>Password</th></tr></thead>
            <tbody>
              {ACCOUNTS.map(([role, email, password]) => (
                <tr key={email}><td>{role}</td><td>{email}</td><td>{password}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
