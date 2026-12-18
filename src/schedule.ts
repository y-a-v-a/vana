/**
 * Weekly wake schedule: "Mon, Thu at 12:00 and 20:00" rather than "every N hours".
 *
 * All arithmetic is in the machine's local timezone (Europe/Amsterdam here), so
 * a wake stays at the same wall-clock time across DST changes. Pure and
 * dependency-free — `daemon.ts` only asks it when the next wake is due.
 */

export const DAY_NAMES = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"] as const;
export type DayName = (typeof DAY_NAMES)[number];

export interface Schedule {
  days: DayName[];
  /** Local wall-clock times, zero-padded "HH:MM". Each fires on every listed day. */
  times: string[];
}

/**
 * The first scheduled moment strictly after `now`.
 *
 * "Strictly after" is what stops a wake that finishes at 12:06 from immediately
 * re-firing for its own 12:00 slot.
 */
export function nextWakeAt(schedule: Schedule, now: Date): Date {
  const wanted = new Set(schedule.days.map((d) => DAY_NAMES.indexOf(d)));
  if (wanted.size === 0) throw new Error("schedule.days is empty");
  if (schedule.times.length === 0) throw new Error("schedule.times is empty");
  // Zero-padded HH:MM sorts chronologically as text.
  const times = [...schedule.times].sort().map((t) => t.split(":").map(Number) as [number, number]);

  // Today, then each following day; within a day, the earliest slot still ahead.
  for (let ahead = 0; ahead <= 7; ahead++) {
    for (const [hour, minute] of times) {
      const at = new Date(now.getFullYear(), now.getMonth(), now.getDate() + ahead, hour, minute, 0, 0);
      if (wanted.has(at.getDay()) && at.getTime() > now.getTime()) return at;
    }
  }
  /* c8 ignore next */
  throw new Error("no next wake within a week — schedule is malformed");
}

/** Human-readable form for the daemon log, e.g. "mon,thu at 12:00,20:00". */
export function describeSchedule(schedule: Schedule): string {
  return `${schedule.days.join(",")} at ${schedule.times.join(",")}`;
}
