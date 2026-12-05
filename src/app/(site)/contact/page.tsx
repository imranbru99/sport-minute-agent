import type { Metadata } from "next";
import { Flash } from "@/components/flash";
import { PageIntro } from "@/components/prose";
import { createContact } from "@/server/content-actions";

export const metadata: Metadata = { title: "Contact" };

export default async function ContactPage({
  searchParams,
}: {
  searchParams: Promise<{ notice?: string; error?: string }>;
}) {
  const query = await searchParams;
  return (
    <section className="section">
      <div className="narrow stack">
        <PageIntro
          kicker="Contact"
          title="Write to the lane desk"
          lede="Messages are stored for the registrar on this install. Sport Minute does not send email."
        />
        <Flash notice={query.notice} error={query.error} />
        <form action={createContact} className="form-card stack">
          <label className="field"><span>Name</span><input name="name" required minLength={2} maxLength={80} /></label>
          <label className="field"><span>Email</span><input name="email" type="email" required autoComplete="email" /></label>
          <label className="field"><span>Topic</span><input name="topic" required minLength={2} maxLength={80} placeholder="Week sum question" /></label>
          <label className="field"><span>Message</span><textarea name="body" required minLength={12} maxLength={2000} rows={6} /></label>
          <button className="btn" type="submit">Store message</button>
        </form>
        <article className="card">
          <h2>Publisher</h2>
          <p>Imran Ahmed</p>
          <p><a href="mailto:me@imrandev.bd">me@imrandev.bd</a></p>
          <p><a href="https://github.com/imranbru99">https://github.com/imranbru99</a></p>
        </article>
      </div>
    </section>
  );
}
