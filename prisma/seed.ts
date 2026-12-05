import { loadEnvFile } from "../src/lib/load-env";

const POSTS = [
  {
    slug: "sport-word-and-whole-minutes",
    title: "A sport word and whole minutes",
    excerpt: "Sport Minute stores one sport word and a whole number of minutes. It does not store a plan.",
    publishedAt: new Date("2026-11-04T09:00:00.000Z"),
    body: `A lane note has four parts: the sport word, the minutes, the calendar date, and an optional sentence about where those minutes were counted.

The sport word is letters only, two to twenty-four characters, stored in lowercase. Run, swim, and cycle are valid. A sentence with spaces is not, because the field is a word and not a description of the session.

Minutes are whole numbers from 1 to 1440. Twenty is stored as 20. A decimal is rejected before it can reach the week sum. The desk does not round a fraction up or down, because a fraction was never a whole minute.

The date decides the week. Monday opens the week and Sunday closes it. A note logged on Tuesday belongs to the Monday of that same week, even if you file the sum on Saturday.

Nothing in the form asks for a pace, a distance target, or a next session. If you want that kind of note, it does not belong in this ledger.`,
  },
  {
    slug: "monday-week-sum",
    title: "How Monday opens the week sum",
    excerpt: "SPORT_SUM adds every whole minute in the Monday-to-Sunday week, including a row that carries the stop line.",
    publishedAt: new Date("2026-11-11T09:00:00.000Z"),
    body: `SPORT_SUM is the only job type on this install. It takes a person and a Monday, reads that person's notes for the week, and writes one WeekSum.

The seeded week is the clearest example. Run is 20 minutes. Swim is 15. Those two notes alone are 35. Cycle is 10, and the cycle note contains the whole word pain. The chosen rule keeps those 10 minutes in the total, so the filed sum is 45.

The job does not average the rows and it does not drop a row because of the stop line. It adds the minutes that were logged. The note count on the filed row is the number of notes in that week.

If the week later has no notes, the next SPORT_SUM removes the filed row instead of leaving a stale total. If sumEnabled is off, the job does not write and does not delete. The previous filed sum stays put.

You can queue the current week for every person from the admin jobs screen, or run npm run jobs when rows are already pending.`,
  },
  {
    slug: "whole-word-pain",
    title: "The whole word pain files one stop line",
    excerpt: "The desk looks for the whole word pain. It files a stop line on that row and leaves every other row blank.",
    publishedAt: new Date("2026-11-18T09:00:00.000Z"),
    body: `The stop line is a single sentence: Stop and contact a clinician. It is filed on a note only when the note contains the whole word pain.

Whole word means a boundary on both sides. Knee pain on the last hill matches. The start felt painful does not match, because painful is a different word. A neighbouring note that never uses the word stays blank, even in the same week.

The seeded cycle row is the only row in that week with the stop line. Run and swim do not carry it. The 10 minutes on the cycle row are still inside the filed sum of 45.

The desk stops there. It does not add a stretch, a rest schedule, tape, ice, or any other treatment sentence. The stop line is a filing marker so a reader sees it on that row and can contact a clinician themselves.

Editing the note recomputes the line. If you remove the word pain, the next save clears the stop line and SPORT_SUM files the week again.`,
  },
  {
    slug: "sum-enabled-flag",
    title: "What sumEnabled does to a due job",
    excerpt: "When the flag is off, SPORT_SUM finishes without writing. The last filed sum stays where it was.",
    publishedAt: new Date("2026-11-25T09:00:00.000Z"),
    body: `sumEnabled is an install setting, not a setting on each note. Administrators change it from the settings screen. Staff can see the value and cannot change it.

When the flag is on, SPORT_SUM refreshes stop lines for the week and upserts the total. The seeded member week becomes 45 while the flag is on.

When the flag is off, the job still completes. The result says the week was skipped because sumEnabled is off, and the filed sum was left unchanged. A later edit can change the open notes without moving the filed number until the flag is on again and a job runs.

That split is deliberate. The open total on the desk is the arithmetic of the notes you can see. The filed sum is what SPORT_SUM last wrote. They match after a successful job. They can differ while the flag is off.

The audit log records weeksum.file and weeksum.skip so a registrar can see which path the queue took.`,
  },
  {
    slug: "roles-on-the-lane-desk",
    title: "Administrator, staff, and member",
    excerpt: "Staff can read the lane and file sums. Staff cannot edit roles or delete users.",
    publishedAt: new Date("2026-12-02T09:00:00.000Z"),
    body: `Three roles share this install. A member logs sport words and whole minutes and reads their own week sums. Public registration creates a member and nothing else.

Staff can open every note, log a note for another person, run the job queue, edit blog posts, and close contact messages. The people screen does not offer staff a role menu or a delete button.

The refusal is not only hidden markup. If a staff session posts a different role, the server action stops with “Staff cannot edit roles.” If a staff session posts a delete, the server action stops with “Staff cannot delete users.”

An administrator can change roles, delete an account, and turn sumEnabled on or off. The install keeps at least one administrator. You cannot delete your own account from the people screen.

Sessions are httpOnly cookies signed with HS256. A member who opens an admin address is sent to the forbidden page.`,
  },
];

async function main() {
  loadEnvFile();
  const bcrypt = (await import("bcryptjs")).default;
  const { prisma } = await import("../src/lib/prisma");
  const { addDays, assertSumRule, currentWeekStart, mondayOf, SEEDED_WEEK, STOP_LINE, stopLineFor } = await import("../src/lib/sport");
  const { enqueueSportSum, processPendingJobs } = await import("../src/lib/jobs");

  assertSumRule();

  await prisma.weekSum.deleteMany();
  await prisma.minuteNote.deleteMany();
  await prisma.job.deleteMany();
  await prisma.auditLog.deleteMany();
  await prisma.blogPost.deleteMany();
  await prisma.contactMessage.deleteMany();
  await prisma.plan.deleteMany();
  await prisma.setting.deleteMany();
  await prisma.user.deleteMany();

  const hash = (password: string) => bcrypt.hash(password, 10);
  const nabila = await prisma.user.create({
    data: {
      name: "Nabila Karim",
      email: "admin@sportminute.test",
      passwordHash: await hash("Admin12345!"),
      role: "ADMIN",
      title: "Lane registrar",
    },
  });
  const yusuf = await prisma.user.create({
    data: {
      name: "Yusuf Rahman",
      email: "staff@sportminute.test",
      passwordHash: await hash("Staff12345!"),
      role: "STAFF",
      title: "Desk clerk",
    },
  });
  const mina = await prisma.user.create({
    data: {
      name: "Mina Chowdhury",
      email: "user@sportminute.test",
      passwordHash: await hash("User12345!"),
      role: "USER",
      title: "Lane member",
    },
  });

  await prisma.setting.createMany({
    data: [
      { key: "sumEnabled", value: "true" },
      { key: "laneName", value: "Riverside lane desk" },
    ],
  });

  const weekStart = currentWeekStart();
  for (const row of SEEDED_WEEK) {
    const loggedOn = addDays(weekStart, row.dayOffset);
    await prisma.minuteNote.create({
      data: {
        sport: row.sport,
        minutes: row.minutes,
        note: row.note,
        stopLine: stopLineFor(row.note),
        loggedOn,
        weekStart: mondayOf(loggedOn),
        ownerId: mina.id,
      },
    });
  }

  const previousDay = addDays(weekStart, -3);
  await prisma.minuteNote.create({
    data: {
      sport: "row",
      minutes: 12,
      note: "The start felt painful, then the water settled.",
      stopLine: stopLineFor("The start felt painful, then the water settled."),
      loggedOn: previousDay,
      weekStart: mondayOf(previousDay),
      ownerId: mina.id,
    },
  });

  const staffDay = addDays(weekStart, 2);
  await prisma.minuteNote.create({
    data: {
      sport: "walk",
      minutes: 25,
      note: "Across the bridge and back, counted in whole minutes.",
      stopLine: "",
      loggedOn: staffDay,
      weekStart: mondayOf(staffDay),
      ownerId: yusuf.id,
    },
  });

  await enqueueSportSum(mina.id, weekStart, nabila.id);
  await enqueueSportSum(mina.id, mondayOf(previousDay), nabila.id);
  await enqueueSportSum(yusuf.id, weekStart, nabila.id);
  const summary = await processPendingJobs();
  if (summary.processed < 3 || summary.jobs.some((job) => job.status !== "completed")) {
    throw new Error(`SPORT_SUM did not complete the seeded weeks: ${JSON.stringify(summary)}`);
  }

  const minaNotes = await prisma.minuteNote.findMany({
    where: { ownerId: mina.id, weekStart },
    orderBy: { loggedOn: "asc" },
  });
  if (minaNotes.map((note) => `${note.sport}:${note.minutes}`).join(",") !== "run:20,swim:15,cycle:10") {
    throw new Error(`Seeded week notes were ${minaNotes.map((note) => note.sport).join(", ")}`);
  }
  const cycle = minaNotes.find((note) => note.sport === "cycle");
  const clear = minaNotes.filter((note) => note.sport !== "cycle");
  if (cycle?.stopLine !== STOP_LINE) throw new Error("The stop line must be filed on the cycle row.");
  if (clear.some((note) => note.stopLine !== "")) throw new Error("The stop line must be on the pain row only.");

  const filed = await prisma.weekSum.findUnique({
    where: { ownerId_weekStart: { ownerId: mina.id, weekStart } },
  });
  if (!filed || filed.totalMinutes !== 45 || filed.noteCount !== 3) {
    throw new Error(`Filed sum must be 45 across 3 notes. Got ${filed?.totalMinutes}.`);
  }

  const painful = await prisma.minuteNote.findFirst({ where: { ownerId: mina.id, sport: "row" } });
  if (!painful || painful.stopLine !== "") throw new Error("painful must not file the stop line.");
  const previousSum = await prisma.weekSum.findUnique({
    where: { ownerId_weekStart: { ownerId: mina.id, weekStart: painful.weekStart } },
  });
  if (!previousSum || previousSum.totalMinutes !== 12) {
    throw new Error("The earlier week must file 12 and stay out of the current sum.");
  }

  const completed = await prisma.job.findMany({ where: { type: "SPORT_SUM", status: "completed" } });
  const minaJob = completed.find((job) => job.payload.includes(mina.id) && job.payload.includes(weekStart));
  if (!minaJob?.result.includes("Filed 45")) {
    throw new Error(`Expected the job result to file 45. Got ${minaJob?.result}`);
  }

  for (const post of POSTS) {
    await prisma.blogPost.create({
      data: { ...post, published: true, authorId: nabila.id },
    });
  }

  await prisma.plan.createMany({
    data: [
      {
        name: "Member lane",
        priceLabel: "$0",
        audience: "One person",
        detail: "A member logs their own sport word and whole minutes and reads their own filed week.",
        features: "Own notes\nOwn week sums\nCSV for those rows\nStop line on a pain row",
        sortOrder: 1,
        active: true,
      },
      {
        name: "Club desk",
        priceLabel: "$18 label",
        audience: "Staff",
        detail: "Staff read every lane and can file week sums. They cannot edit roles or delete users.",
        features: "All notes\nJob queue\nBlog and messages\nNo role edits",
        sortOrder: 2,
        active: true,
      },
      {
        name: "Registrar",
        priceLabel: "$42 label",
        audience: "Administrator",
        detail: "Administrators change roles, remove accounts, and set the sumEnabled flag. The label is not a charge.",
        features: "Role edits\nUser deletion\nsumEnabled\nAudit log",
        sortOrder: 3,
        active: true,
      },
    ],
  });

  await prisma.contactMessage.createMany({
    data: [
      {
        name: "Lina Chowdhury",
        email: "lina@riversideclub.test",
        topic: "Week boundary",
        body: "Does a Sunday note stay in the week that opened on Monday, and is the cycle row still inside the 45?",
        status: "open",
      },
      {
        name: "Harun Dewan",
        email: "harun@lanebook.test",
        topic: "sumEnabled",
        body: "We turned the flag off during a count check. The filed 45 stayed in place, which is what we wanted.",
        status: "closed",
      },
    ],
  });

  console.log(`Seeded week of ${weekStart}. Filed sum 45. Stop line on the cycle row only.`);
  await prisma.$disconnect();
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
