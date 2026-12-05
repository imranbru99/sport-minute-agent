"use server";

import { prisma } from "@/lib/prisma";
import { requireStaff } from "@/lib/session";
import { writeAudit } from "@/lib/audit";
import { dbError, go, requireEmail, requireText, slugify, text } from "@/lib/form";

export async function createPost(formData: FormData) {
  const actor = await requireStaff();
  const title = requireText(text(formData.get("title")), "Title", 4, 140);
  const excerpt = requireText(text(formData.get("excerpt")), "Excerpt", 12, 240);
  const body = requireText(text(formData.get("body")), "Body", 40, 12000);
  const slugInput = text(formData.get("slug"));
  const published = formData.get("published") === "on";
  if (!title.ok) go("/admin/blog/new", "error", title.error);
  if (!excerpt.ok) go("/admin/blog/new", "error", excerpt.error);
  if (!body.ok) go("/admin/blog/new", "error", body.error);
  const slug = slugify(slugInput || title.value);
  if (!slug) go("/admin/blog/new", "error", "The slug needs letters or numbers.");
  try {
    const post = await prisma.blogPost.create({
      data: {
        title: title.value,
        excerpt: excerpt.value,
        body: body.value,
        slug,
        published,
        publishedAt: published ? new Date() : null,
        authorId: actor.id,
      },
    });
    await writeAudit({
      userId: actor.id,
      action: "blog.create",
      entityType: "BlogPost",
      entityId: post.id,
      meta: { slug },
    });
  } catch (error) {
    go("/admin/blog/new", "error", dbError(error, "Could not save that post."));
  }
  go("/admin/blog", "notice", "Post saved.");
}

export async function updatePost(formData: FormData) {
  const actor = await requireStaff();
  const id = text(formData.get("id"));
  const back = `/admin/blog/${id}`;
  const existing = await prisma.blogPost.findUnique({ where: { id } });
  if (!existing) go("/admin/blog", "error", "That post was not found.");
  const title = requireText(text(formData.get("title")), "Title", 4, 140);
  const excerpt = requireText(text(formData.get("excerpt")), "Excerpt", 12, 240);
  const body = requireText(text(formData.get("body")), "Body", 40, 12000);
  const slug = slugify(text(formData.get("slug")));
  const published = formData.get("published") === "on";
  if (!title.ok) go(back, "error", title.error);
  if (!excerpt.ok) go(back, "error", excerpt.error);
  if (!body.ok) go(back, "error", body.error);
  if (!slug) go(back, "error", "The slug needs letters or numbers.");
  try {
    await prisma.blogPost.update({
      where: { id },
      data: {
        title: title.value,
        excerpt: excerpt.value,
        body: body.value,
        slug,
        published,
        publishedAt: published ? existing.publishedAt ?? new Date() : null,
      },
    });
    await writeAudit({
      userId: actor.id,
      action: "blog.update",
      entityType: "BlogPost",
      entityId: id,
      meta: { slug, published },
    });
  } catch (error) {
    go(back, "error", dbError(error, "Could not update that post."));
  }
  go("/admin/blog", "notice", "Post updated.");
}

export async function updatePlan(formData: FormData) {
  const actor = await requireStaff();
  const id = text(formData.get("id"));
  const name = requireText(text(formData.get("name")), "Name", 2, 80);
  const priceLabel = requireText(text(formData.get("priceLabel")), "Price label", 1, 40);
  const audience = requireText(text(formData.get("audience")), "Audience", 2, 80);
  const detail = requireText(text(formData.get("detail")), "Detail", 8, 400);
  const features = text(formData.get("features")).slice(0, 800);
  const active = formData.get("active") === "on";
  if (!name.ok) go("/admin/plans", "error", name.error);
  if (!priceLabel.ok) go("/admin/plans", "error", priceLabel.error);
  if (!audience.ok) go("/admin/plans", "error", audience.error);
  if (!detail.ok) go("/admin/plans", "error", detail.error);
  await prisma.plan.update({
    where: { id },
    data: {
      name: name.value,
      priceLabel: priceLabel.value,
      audience: audience.value,
      detail: detail.value,
      features,
      active,
    },
  });
  await writeAudit({
    userId: actor.id,
    action: "plan.update",
    entityType: "Plan",
    entityId: id,
  });
  go("/admin/plans", "notice", "Plan updated. This install still does not take payment.");
}

export async function closeContact(formData: FormData) {
  const actor = await requireStaff();
  const id = text(formData.get("id"));
  const status = text(formData.get("status")) === "open" ? "open" : "closed";
  await prisma.contactMessage.update({ where: { id }, data: { status } });
  await writeAudit({
    userId: actor.id,
    action: "contact.status",
    entityType: "ContactMessage",
    entityId: id,
    meta: { status },
  });
  go("/admin/contacts", "notice", `Message marked ${status}.`);
}

export async function createContact(formData: FormData) {
  const name = requireText(text(formData.get("name")), "Name", 2, 80);
  const email = requireEmail(text(formData.get("email")));
  const topic = requireText(text(formData.get("topic")), "Topic", 2, 80);
  const body = requireText(text(formData.get("body")), "Message", 12, 2000);
  if (!name.ok) go("/contact", "error", name.error);
  if (!email.ok) go("/contact", "error", email.error);
  if (!topic.ok) go("/contact", "error", topic.error);
  if (!body.ok) go("/contact", "error", body.error);
  await prisma.contactMessage.create({
    data: { name: name.value, email: email.value, topic: topic.value, body: body.value },
  });
  go("/contact", "notice", "Message stored on this install. Nothing was emailed.");
}
