import { Flash } from "@/components/flash";
import { PageIntro } from "@/components/prose";
import { createPost } from "@/server/content-actions";

export default async function NewPostPage({
  searchParams,
}: {
  searchParams: Promise<{ notice?: string; error?: string }>;
}) {
  const query = await searchParams;
  return (
    <section className="section">
      <div className="narrow stack">
        <PageIntro kicker="New post" title="Write a ledger note" lede="Separate paragraphs with a blank line. Lines that start with a hyphen become a list." />
        <Flash notice={query.notice} error={query.error} />
        <form action={createPost} className="form-card stack">
          <label className="field"><span>Title</span><input name="title" required minLength={4} maxLength={140} /></label>
          <label className="field"><span>Slug</span><input name="slug" maxLength={80} /></label>
          <label className="field"><span>Excerpt</span><textarea name="excerpt" required minLength={12} maxLength={240} rows={3} /></label>
          <label className="field"><span>Body</span><textarea name="body" required minLength={40} maxLength={12000} rows={12} /></label>
          <label className="check"><input type="checkbox" name="published" /> <span>Published</span></label>
          <button className="btn" type="submit">Save post</button>
        </form>
      </div>
    </section>
  );
}
