"use server";

import { notFound, redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";
import { writeAudit } from "@/lib/audit";
import { canManage, canTouchNote } from "@/lib/access";
import { go, text } from "@/lib/form";
import { enqueueSportSum, processPendingJobs } from "@/lib/jobs";
import { mondayOf, parseDay, parseMinutes, parseSportWord, stopLineFor } from "@/lib/sport";

async function ownersOrNull(actorRole: string) {
  if (actorRole !== "ADMIN" && actorRole !== "STAFF") return null;
  return prisma.user.findMany({
    orderBy: { name: "asc" },
    select: { id: true, name: true, email: true },
  });
}

export async function loadMinuteForm(id?: string) {
  const actor = await requireUser();
  const owners = await ownersOrNull(actor.role);
  if (!id) return { actor, owners, note: null };
  const note = await prisma.minuteNote.findUnique({ where: { id } });
  if (!note) notFound();
  if (!canTouchNote(actor, note.ownerId)) redirect("/forbidden");
  return { actor, owners, note };
}

function readMinute(formData: FormData, back: string) {
  const sport = parseSportWord(text(formData.get("sport")));
  const minutes = parseMinutes(text(formData.get("minutes")));
  const loggedOn = parseDay(text(formData.get("loggedOn")));
  const note = text(formData.get("note")).slice(0, 600);
  if (!sport.ok) go(back, "error", sport.error);
  if (!minutes.ok) go(back, "error", minutes.error);
  if (!loggedOn) go(back, "error", "Choose a real calendar date.");
  return { sport: sport.value, minutes: minutes.value, loggedOn, note, weekStart: mondayOf(loggedOn) };
}

async function ownerFor(actor: { id: string; role: "ADMIN" | "STAFF" | "USER" }, formData: FormData, back: string) {
  if (!canManage(actor.role)) return actor.id;
  const requested = text(formData.get("ownerId")) || actor.id;
  const owner = await prisma.user.findUnique({ where: { id: requested }, select: { id: true } });
  if (!owner) go(back, "error", "Choose a person who is on this install.");
  return owner.id;
}

async function fileWeeks(ownerId: string, weeks: string[], actorId: string) {
  for (const weekStart of weeks) {
    await enqueueSportSum(ownerId, weekStart, actorId);
  }
  await processPendingJobs();
}

export async function createMinute(formData: FormData) {
  const actor = await requireUser();
  const back = "/desk/minutes/new";
  const fields = readMinute(formData, back);
  const ownerId = await ownerFor(actor, formData, back);
  const note = await prisma.minuteNote.create({
    data: {
      sport: fields.sport,
      minutes: fields.minutes,
      note: fields.note,
      stopLine: stopLineFor(fields.note),
      loggedOn: fields.loggedOn,
      weekStart: fields.weekStart,
      ownerId,
    },
  });
  await writeAudit({
    userId: actor.id,
    action: "minute.create",
    entityType: "MinuteNote",
    entityId: note.id,
    meta: { sport: fields.sport, minutes: fields.minutes, weekStart: fields.weekStart },
  });
  await fileWeeks(ownerId, [fields.weekStart], actor.id);
  go("/desk/minutes", "notice", `Logged ${fields.sport} for ${fields.minutes} minutes.`);
}

export async function updateMinute(formData: FormData) {
  const actor = await requireUser();
  const id = text(formData.get("id"));
  const back = `/desk/minutes/${id}/edit`;
  const existing = await prisma.minuteNote.findUnique({ where: { id } });
  if (!existing) go("/desk/minutes", "error", "That note was not found.");
  if (!canTouchNote(actor, existing.ownerId)) go("/forbidden", "error", "You cannot edit that note.");
  const fields = readMinute(formData, back);
  const ownerId = canManage(actor.role) ? await ownerFor(actor, formData, back) : existing.ownerId;
  await prisma.minuteNote.update({
    where: { id },
    data: {
      sport: fields.sport,
      minutes: fields.minutes,
      note: fields.note,
      stopLine: stopLineFor(fields.note),
      loggedOn: fields.loggedOn,
      weekStart: fields.weekStart,
      ownerId,
    },
  });
  await writeAudit({
    userId: actor.id,
    action: "minute.update",
    entityType: "MinuteNote",
    entityId: id,
    meta: { sport: fields.sport, minutes: fields.minutes },
  });
  const weeks = new Set([existing.weekStart, fields.weekStart]);
  if (ownerId !== existing.ownerId) {
    await fileWeeks(existing.ownerId, [existing.weekStart], actor.id);
  }
  await fileWeeks(ownerId, [...weeks], actor.id);
  go(`/desk/minutes/${id}`, "notice", "Note saved and the week sum was filed again.");
}

export async function deleteMinute(formData: FormData) {
  const actor = await requireUser();
  const id = text(formData.get("id"));
  const existing = await prisma.minuteNote.findUnique({ where: { id } });
  if (!existing) go("/desk/minutes", "error", "That note was not found.");
  if (!canTouchNote(actor, existing.ownerId)) go("/forbidden", "error", "You cannot remove that note.");
  if (text(formData.get("confirm")) !== "yes") {
    go(`/desk/minutes/${id}`, "error", "Confirm the removal before the note is deleted.");
  }
  await prisma.minuteNote.delete({ where: { id } });
  await writeAudit({
    userId: actor.id,
    action: "minute.delete",
    entityType: "MinuteNote",
    entityId: id,
    meta: { sport: existing.sport, weekStart: existing.weekStart },
  });
  await fileWeeks(existing.ownerId, [existing.weekStart], actor.id);
  go("/desk/minutes", "notice", "Note removed and the week sum was filed again.");
}
