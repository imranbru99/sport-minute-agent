import type { Metadata } from "next";
import Link from "next/link";
import { PageIntro } from "@/components/prose";
import { formatDay } from "@/lib/format";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = { title: "Blog" };

export default async function BlogPage() {
  const posts = await prisma.blogPost.findMany({
    where: { published: true },
    orderBy: { publishedAt: "desc" },
    include: { author: { select: { name: true } } },
  });
  return (
    <section className="section">
      <div className="narrow stack">
        <PageIntro
          kicker="Notes"
          title="How the minute desk files a week"
          lede="These posts describe the ledger rules. They do not describe a session to copy."
        />
        {posts.map((post) => (
          <article className="card stack" key={post.id}>
            <p className="kicker">{post.publishedAt ? formatDay(post.publishedAt.toISOString().slice(0, 10)) : "Draft"} · {post.author?.name || "Sport Minute"}</p>
            <h2><Link href={`/blog/${post.slug}`}>{post.title}</Link></h2>
            <p>{post.excerpt}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
