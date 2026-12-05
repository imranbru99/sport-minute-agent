import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageIntro, Prose } from "@/components/prose";
import { formatDay } from "@/lib/format";
import { prisma } from "@/lib/prisma";

type Params = { slug: string };

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { slug } = await params;
  const post = await prisma.blogPost.findUnique({ where: { slug } });
  if (!post || !post.published) return { title: "Post" };
  return { title: post.title, description: post.excerpt };
}

export default async function BlogPostPage({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const post = await prisma.blogPost.findUnique({
    where: { slug },
    include: { author: { select: { name: true } } },
  });
  if (!post || !post.published) notFound();
  return (
    <section className="section">
      <article className="narrow stack">
        <PageIntro
          kicker={`${post.author?.name || "Sport Minute"}${post.publishedAt ? ` · ${formatDay(post.publishedAt.toISOString().slice(0, 10))}` : ""}`}
          title={post.title}
          lede={post.excerpt}
        />
        <Prose body={post.body} />
      </article>
    </section>
  );
}
