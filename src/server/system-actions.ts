"use server";

import { prisma } from "@/lib/prisma";
import { requireStaff } from "@/lib/session";
import { writeAudit } from "@/lib/audit";
import { enqueueSportSum, processPendingJobs } from "@/lib/jobs";
import { currentWeekStart } from "@/lib/sport";
import { go, text } from "@/lib/form";

export async function runQueuedJobs() {
  const user = await requireStaff();
  const summary = await processPendingJobs();
  await writeAudit({
    userId: user.id,
    action: "job.run",
    entityType: "Job",
    meta: { processed: summary.processed },
  });
  if (summary.processed === 0) go("/admin/jobs", "notice", "No pending jobs.");
  const detail = summary.jobs.map((job) => `${job.status} ${job.type}: ${job.detail}`).join(" ");
  go("/admin/jobs", "notice", detail || `Processed ${summary.processed} job(s).`);
}

export async function queueCurrentWeek() {
  const user = await requireStaff();
  const weekStart = currentWeekStart();
  const people = await prisma.user.findMany({ select: { id: true } });
  let queued = 0;
  for (const person of people) {
    const job = await enqueueSportSum(person.id, weekStart, user.id);
    if (job) queued += 1;
  }
  const summary = await processPendingJobs();
  await writeAudit({
    userId: user.id,
    action: "job.queue_week",
    entityType: "Job",
    meta: { weekStart, queued, processed: summary.processed },
  });
  go(
    "/admin/jobs",
    "notice",
    `Queued ${queued} SPORT_SUM job${queued === 1 ? "" : "s"} for the week of ${weekStart} and processed ${summary.processed}.`,
  );
}

export async function saveSettings(formData: FormData) {
  const actor = await requireStaff();
  if (actor.role !== "ADMIN") go("/admin/settings", "error", "Staff cannot change install settings.");
  const laneName = text(formData.get("laneName")).slice(0, 80) || "Riverside lane desk";
  const enabled = formData.get("sumEnabled") === "on" ? "true" : "false";
  await prisma.setting.upsert({
    where: { key: "laneName" },
    create: { key: "laneName", value: laneName },
    update: { value: laneName },
  });
  await prisma.setting.upsert({
    where: { key: "sumEnabled" },
    create: { key: "sumEnabled", value: enabled },
    update: { value: enabled },
  });
  await writeAudit({
    userId: actor.id,
    action: "settings.update",
    entityType: "Setting",
    entityId: "sumEnabled",
    meta: { sumEnabled: enabled, laneName },
  });
  go("/admin/settings", "notice", `sumEnabled is ${enabled === "true" ? "on" : "off"}.`);
}
