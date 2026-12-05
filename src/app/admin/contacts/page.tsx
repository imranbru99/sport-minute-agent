import { Flash } from "@/components/flash";
import { PageIntro } from "@/components/prose";
import { formatWhen } from "@/lib/format";
import { prisma } from "@/lib/prisma";
import { closeContact } from "@/server/content-actions";

export default async function ContactsPage({
  searchParams,
}: {
  searchParams: Promise<{ notice?: string; error?: string }>;
}) {
  const query = await searchParams;
  const messages = await prisma.contactMessage.findMany({ orderBy: { createdAt: "desc" } });
  return (
    <section className="section">
      <div className="wrap stack">
        <PageIntro kicker="Inbox" title="Stored messages" lede="These rows never leave the database by email." />
        <Flash notice={query.notice} error={query.error} />
        {messages.map((message) => (
          <article className="card stack" key={message.id}>
            <h2>{message.topic}</h2>
            <p>{message.name} · {message.email} · {formatWhen(message.createdAt)} · {message.status}</p>
            <p>{message.body}</p>
            <form action={closeContact}>
              <input type="hidden" name="id" value={message.id} />
              <input type="hidden" name="status" value={message.status === "open" ? "closed" : "open"} />
              <button className="btn btn-secondary btn-small" type="submit">
                Mark {message.status === "open" ? "closed" : "open"}
              </button>
            </form>
          </article>
        ))}
      </div>
    </section>
  );
}
