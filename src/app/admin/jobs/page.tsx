import { Flash } from "@/components/flash";
import { PageIntro } from "@/components/prose";
import { formatWhen } from "@/lib/format";
import { prisma } from "@/lib/prisma";
import { sumEnabled } from "@/lib/settings";
import { queueCurrentWeek, runQueuedJobs } from "@/server/system-actions";

export default async function JobsPage({
  searchParams,
}: {
  searchParams: Promise<{ notice?: string; error?: string }>;
}) {
  const query = await searchParams;
  const [jobs, enabled] = await Promise.all([
    prisma.job.findMany({ orderBy: { createdAt: "desc" }, take: 40 }),
    sumEnabled(),
  ]);
  return (
    <section className="section">
      <div className="wrap stack">
        <PageIntro
          kicker="SPORT_SUM"
          title="Job queue"
          lede={`sumEnabled is ${enabled ? "on" : "off"}. When it is off, a due job skips and leaves the filed sum unchanged. The same queue runs from npm run jobs.`}
        />
        <Flash notice={query.notice} error={query.error} />
        <div className="cluster">
          <form action={runQueuedJobs}><button className="btn" type="submit">Run pending jobs</button></form>
          <form action={queueCurrentWeek}><button className="btn btn-secondary" type="submit">Queue and file this week</button></form>
        </div>
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr><th>When</th><th>Type</th><th>Status</th><th>Result</th></tr>
            </thead>
            <tbody>
              {jobs.map((job) => (
                <tr key={job.id}>
                  <td>{formatWhen(job.createdAt)}</td>
                  <td>{job.type}</td>
                  <td>{job.status}</td>
                  <td>{job.result || job.lastError || job.payload}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
