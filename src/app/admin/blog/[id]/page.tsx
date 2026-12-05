import { notFound } from "next/navigation";
import { Flash } from "@/components/flash";
import { PageIntro } from "@/components/prose";
import { prisma } from "@/lib/prisma";
import { updatePost } from "@/server/content-actions";

export default async function EditPostPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ notice?: string; error?: string }>;
}) {
  const { id } = await params;
  const query = await searchParams;
  const post = await prisma.blogPost.findUnique({ where: { id } });
  if (!post) notFound();
  return (
    <section className="section">
      <div className="narrow stack">
        <PageIntro kicker="Edit post" title={post.title} />
        <Flash notice={query.notice} error={query.error} />
        <form action={updatePost} className="form-card stack">
          <input type="hidden" name="id" value={post.id} />
          <label className="field"><span>Title</span><input name="title" required defaultValue={post.title} /></label>
          <label className="field"><span>Slug</span><input name="slug" required defaultValue={post.slug} /></label>
          <label className="field"><span>Excerpt</span><textarea name="excerpt" required rows={3} defaultValue={post.excerpt} /></label>
          <label className="field"><span>Body</span><textarea name="body" required rows={14} defaultValue={post.body} /></label>
          <label className="check">
            <input type="checkbox" name="published" defaultChecked={post.published} />
            <span>Published</span>
          </label>
          <button className="btn" type="submit">Update post</button>
        </form>
      </div>
    </section>
  );
}
