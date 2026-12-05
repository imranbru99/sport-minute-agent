import type { Metadata } from "next";
import Link from "next/link";
import { Flash } from "@/components/flash";
import { PageIntro } from "@/components/prose";
import { register } from "@/server/auth-actions";

export const metadata: Metadata = { title: "Register" };

export default async function RegisterPage({
  searchParams,
}: {
  searchParams: Promise<{ notice?: string; error?: string }>;
}) {
  const query = await searchParams;
  return (
    <section className="section">
      <div className="narrow stack">
        <PageIntro
          kicker="Register"
          title="Create a member lane"
          lede="Public registration always creates a member. Staff and administrator accounts are added from the people screen."
        />
        <Flash notice={query.notice} error={query.error} />
        <form action={register} className="form-card stack">
          <label className="field"><span>Name</span><input name="name" required minLength={2} maxLength={80} autoComplete="name" /></label>
          <label className="field"><span>Email</span><input name="email" type="email" required autoComplete="email" /></label>
          <label className="field"><span>Password</span><input name="password" type="password" required minLength={8} maxLength={72} autoComplete="new-password" /></label>
          <button className="btn" type="submit">Create account</button>
        </form>
        <p>Already on the desk? <Link href="/login">Sign in</Link>.</p>
      </div>
    </section>
  );
}
