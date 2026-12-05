import Link from "next/link";
import { PageIntro } from "@/components/prose";
import { prisma } from "@/lib/prisma";

export default async function AdminBlogPage() {
  const posts = await prisma.blogPost.findMany({ orderBy: { updatedAt: "desc" } });
  return (
    <section className="section">
      <div className="wrap stack">
        <PageIntro kicker="Blog" title="Posts on the public site" />
        <Link className="btn" href="/admin/blog/new">New post</Link>
        <div className="table-wrap">
          <table className="table">
            <thead><tr><th>Title</th><th>Slug</th><th>State</th></tr></thead>
            <tbody>
              {posts.map((post) => (
                <tr key={post.id}>
                  <td><Link href={`/admin/blog/${post.id}`}>{post.title}</Link></td>
                  <td>{post.slug}</td>
                  <td>{post.published ? "Published" : "Draft"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
