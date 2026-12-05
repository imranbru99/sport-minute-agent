export const STOP_LINE = "Stop and contact a clinician.";
export const SPORT_SUM = "SPORT_SUM";
export const INCLUDE_PAIN_ROWS = true;
export const SUM_RULE =
  "Pain rows stay in the week sum. The stop line is filed on the pain row only.";

const PAIN_WORD = /\bpain\b/i;

export const SEEDED_WEEK = [
  { sport: "run", minutes: 20, note: "River path, counted in whole minutes.", dayOffset: 1 },
  { sport: "swim", minutes: 15, note: "Pool lengths, counted in whole minutes.", dayOffset: 3 },
  { sport: "cycle", minutes: 10, note: "Short ride. Knee pain on the last hill.", dayOffset: 5 },
] as const;

export function noteHasPain(note: string) {
  return PAIN_WORD.test(note);
}

export function stopLineFor(note: string) {
  return noteHasPain(note) ? STOP_LINE : "";
}

export function minutesForSum(notes: { minutes: number; stopLine: string }[]) {
  const rows = INCLUDE_PAIN_ROWS ? notes : notes.filter((note) => note.stopLine !== STOP_LINE);
  return rows.reduce((sum, note) => sum + note.minutes, 0);
}

export function parseSportWord(raw: string) {
  const value = raw.trim().toLowerCase();
  if (!/^[a-z]{2,24}$/.test(value)) {
    return { ok: false as const, error: "Sport word must be 2 to 24 letters, with no spaces." };
  }
  return { ok: true as const, value };
}

export function parseMinutes(raw: string) {
  const trimmed = raw.trim();
  if (!/^\d+$/.test(trimmed)) {
    return { ok: false as const, error: "Minutes must be a whole number." };
  }
  const value = Number(trimmed);
  if (!Number.isInteger(value) || value < 1 || value > 1440) {
    return { ok: false as const, error: "Minutes must be a whole number from 1 to 1440." };
  }
  return { ok: true as const, value };
}

export function parseDay(raw: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(raw)) return null;
  const [year, month, day] = raw.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  if (date.getUTCFullYear() !== year || date.getUTCMonth() !== month - 1 || date.getUTCDate() !== day) {
    return null;
  }
  return raw;
}

export function todayIso(now = new Date()) {
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function addDays(isoDate: string, days: number) {
  const [year, month, day] = isoDate.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

export function mondayOf(isoDate: string) {
  const [year, month, day] = isoDate.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  const weekday = date.getUTCDay();
  const offset = weekday === 0 ? 6 : weekday - 1;
  date.setUTCDate(date.getUTCDate() - offset);
  return date.toISOString().slice(0, 10);
}

export function currentWeekStart(now = new Date()) {
  return mondayOf(todayIso(now));
}

export function assertSumRule() {
  const plain = SEEDED_WEEK.slice(0, 2).map((row) => ({
    minutes: row.minutes,
    stopLine: stopLineFor(row.note),
  }));
  if (minutesForSum(plain) !== 35) {
    throw new Error("Run 20 and swim 15 must sum to 35 before the pain row.");
  }
  const withPain = SEEDED_WEEK.map((row) => ({
    minutes: row.minutes,
    stopLine: stopLineFor(row.note),
  }));
  if (!INCLUDE_PAIN_ROWS) {
    throw new Error("Include the pain row in the sum.");
  }
  if (minutesForSum(withPain) !== 45) {
    throw new Error("Including the pain row must file 45.");
  }
  const flagged = withPain.filter((row) => row.stopLine === STOP_LINE);
  if (flagged.length !== 1 || SEEDED_WEEK[2].sport !== "cycle") {
    throw new Error("The stop line must be filed on the pain row only.");
  }
  if (stopLineFor("The start felt painful, then the water settled.") !== "") {
    throw new Error("painful must not file the stop line.");
  }
  if (stopLineFor("River path, counted in whole minutes.") !== "") {
    throw new Error("A note without the whole word pain must stay clear.");
  }
}
