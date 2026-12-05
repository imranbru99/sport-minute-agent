import { writeAudit } from "./audit";
import { prisma } from "./prisma";
import { sumEnabled } from "./settings";
import {
  SPORT_SUM,
  minutesForSum,
  mondayOf,
  parseDay,
  stopLineFor,
  SUM_RULE,
} from "./sport";

export type SumPayload = { userId?: string; weekStart?: string };

export function parseSumPayload(payload: string): SumPayload {
  try {
    const parsed = JSON.parse(payload) as SumPayload;
    return {
      userId: typeof parsed.userId === "string" ? parsed.userId : undefined,
      weekStart: typeof parsed.weekStart === "string" ? parsed.weekStart : undefined,
    };
  } catch {
    return {};
  }
}

export async function fileSportSum(userId: string, weekStart: string, actorId: string | null) {
  const person = await prisma.user.findUnique({
    where: { id: userId },
    select: { id: true, name: true, email: true },
  });
  if (!person) throw new Error("That person is no longer on this install.");
  if (!parseDay(weekStart) || mondayOf(weekStart) !== weekStart) {
    throw new Error("SPORT_SUM weekStart must be a Monday in YYYY-MM-DD.");
  }

  const notes = await prisma.minuteNote.findMany({
    where: { ownerId: userId, weekStart },
    orderBy: [{ loggedOn: "asc" }, { createdAt: "asc" }],
  });

  const enabled = await sumEnabled();
  if (!enabled) {
    await writeAudit({
      userId: actorId,
      action: "weeksum.skip",
      entityType: "User",
      entityId: person.id,
      meta: { weekStart, reason: "sumEnabled" },
    });
    return `Skipped ${notes.length} note${notes.length === 1 ? "" : "s"} for ${person.name} in the week of ${weekStart} because sumEnabled is off. The filed sum was left unchanged. ${SUM_RULE}`;
  }

  const prepared = notes.map((note) => ({ ...note, stopLine: stopLineFor(note.note) }));
  for (const note of prepared) {
    const previous = notes.find((row) => row.id === note.id);
    if (previous && previous.stopLine !== note.stopLine) {
      await prisma.minuteNote.update({
        where: { id: note.id },
        data: { stopLine: note.stopLine },
      });
    }
  }

  if (prepared.length === 0) {
    await prisma.weekSum.deleteMany({ where: { ownerId: userId, weekStart } });
    await writeAudit({
      userId: actorId,
      action: "weeksum.clear",
      entityType: "WeekSum",
      entityId: "",
      meta: { weekStart, email: person.email },
    });
    return `No notes remain in the week of ${weekStart} for ${person.name}. Any filed sum for that week was removed.`;
  }

  const totalMinutes = minutesForSum(prepared);
  const painRows = prepared.filter((note) => note.stopLine.length > 0).length;
  const filed = await prisma.weekSum.upsert({
    where: { ownerId_weekStart: { ownerId: userId, weekStart } },
    create: {
      ownerId: userId,
      weekStart,
      totalMinutes,
      noteCount: prepared.length,
    },
    update: {
      totalMinutes,
      noteCount: prepared.length,
      filedAt: new Date(),
    },
  });

  await writeAudit({
    userId: actorId,
    action: "weeksum.file",
    entityType: "WeekSum",
    entityId: filed.id,
    meta: { weekStart, totalMinutes, painRows, email: person.email },
  });

  return `Filed ${totalMinutes} minutes across ${prepared.length} notes for ${person.name} in the week of ${weekStart}. Stop lines filed on ${painRows} row${painRows === 1 ? "" : "s"}. ${SUM_RULE}`;
}

export async function applySportSum(payload: string, actorId: string | null) {
  const parsed = parseSumPayload(payload);
  if (!parsed.userId || !parsed.weekStart) {
    throw new Error("SPORT_SUM needs a userId and a weekStart.");
  }
  return fileSportSum(parsed.userId, parsed.weekStart, actorId);
}

export async function enqueueSportSum(userId: string, weekStart: string, createdById?: string | null) {
  if (!userId || !weekStart) return null;
  const pending = await prisma.job.findMany({
    where: { type: SPORT_SUM, status: "pending" },
    select: { payload: true },
  });
  const duplicate = pending.some((job) => {
    const parsed = parseSumPayload(job.payload);
    return parsed.userId === userId && parsed.weekStart === weekStart;
  });
  if (duplicate) return null;
  const job = await prisma.job.create({
    data: {
      type: SPORT_SUM,
      payload: JSON.stringify({ userId, weekStart }),
      status: "pending",
      runAt: new Date(),
      createdById: createdById ?? null,
    },
  });
  await writeAudit({
    userId: createdById,
    action: "job.enqueue",
    entityType: "Job",
    entityId: job.id,
    meta: { type: SPORT_SUM, userId, weekStart },
  });
  return job;
}

export type JobRun = {
  id: string;
  type: string;
  status: string;
  detail: string;
};

export async function processPendingJobs() {
  await prisma.job.updateMany({
    where: { status: "running" },
    data: { status: "pending" },
  });

  const queued = await prisma.job.findMany({
    where: { status: "pending", runAt: { lte: new Date() } },
    orderBy: { createdAt: "asc" },
    take: 25,
  });

  const jobs: JobRun[] = [];
  for (const job of queued) {
    const claimed = await prisma.job.updateMany({
      where: { id: job.id, status: "pending" },
      data: { status: "running", attempts: { increment: 1 } },
    });
    if (claimed.count === 0) continue;

    try {
      if (job.type !== SPORT_SUM) {
        throw new Error(`No handler is registered for job type ${job.type}.`);
      }
      const message = await applySportSum(job.payload, job.createdById);
      await prisma.job.update({
        where: { id: job.id },
        data: { status: "completed", result: message.slice(0, 4000), lastError: "" },
      });
      jobs.push({ id: job.id, type: job.type, status: "completed", detail: message });
    } catch (error) {
      const current = await prisma.job.findUnique({ where: { id: job.id } });
      const message = error instanceof Error ? error.message : "Job failed";
      const attempts = current?.attempts ?? 1;
      const maxAttempts = current?.maxAttempts ?? 3;
      const status = attempts >= maxAttempts ? "failed" : "pending";
      await prisma.job.update({
        where: { id: job.id },
        data: { status, lastError: message.slice(0, 1000) },
      });
      jobs.push({ id: job.id, type: job.type, status, detail: message });
    }
  }

  return { processed: jobs.length, jobs };
}
