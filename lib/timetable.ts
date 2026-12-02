// Weekly "Schedule of Classes" grid (the school's printed format): one row per time step,
// one column per day, each class one cell spanning its rows. Shared by the on-screen
// grid and the PDF so both always agree.

import { parseScheduleSlots } from './rooms';

export const TIMETABLE_DAYS = ['M', 'T', 'W', 'Th', 'F', 'Sa'] as const;
export const TIMETABLE_DAY_NAMES: Record<string, string> = {
  M: 'Monday',
  T: 'Tuesday',
  W: 'Wednesday',
  Th: 'Thursday',
  F: 'Friday',
  Sa: 'Saturday',
};

export interface TimetableEntry {
  day: string;
  start: string; // "08:00"
  end: string;
  /** What the cell shows, first line in bold (e.g. code, section, room). */
  lines: string[];
  /** Same key = same color (e.g. the subject code). */
  colorKey: string;
}

export interface TimetableBlock {
  span: number;
  entries: TimetableEntry[];
}
/** null = free; { coveredBy } = inside a block that started in an earlier row. */
export type TimetableCell = TimetableBlock | { coveredBy: TimetableBlock } | null;

export interface Timetable {
  days: string[];
  rows: { start: string; end: string; cells: TimetableCell[] }[];
}

const toMinutes = (t: string) => {
  const [h, m] = t.split(':').map(Number);
  return h * 60 + (m || 0);
};
const pad = (n: number) => String(n).padStart(2, '0');
const toTime = (minutes: number) => `${pad(Math.floor(minutes / 60))}:${pad(minutes % 60)}`;

/** "13:30" → "1:30" (12-hour, no AM/PM, as on the printed schedule). */
export const shortTime = (t: string) => {
  const [h, m] = t.split(':').map(Number);
  return `${h % 12 || 12}:${pad(m || 0)}`;
};

/**
 * Builds the grid. Kept compact on purpose: rows run only from the hour of the first class
 * to the hour after the last one, in 30-minute steps (15 when a class starts or ends off the
 * half hour). Saturday shows only when something is scheduled on it.
 * A class overlapping one already placed is listed inside that cell instead (the admin's
 * clash checks should prevent this; the grid just never drops a class).
 */
export function buildTimetable(entries: TimetableEntry[]): Timetable {
  const valid = entries
    .filter((e) => (TIMETABLE_DAYS as readonly string[]).includes(e.day) && toMinutes(e.end) > toMinutes(e.start))
    .sort((a, b) => toMinutes(a.start) - toMinutes(b.start));
  const days = TIMETABLE_DAYS.filter((d) => d !== 'Sa' || valid.some((e) => e.day === 'Sa'));
  if (valid.length === 0) return { days, rows: [] };

  const step = valid.every((e) => toMinutes(e.start) % 30 === 0 && toMinutes(e.end) % 30 === 0) ? 30 : 15;
  const first = Math.floor(Math.min(...valid.map((e) => toMinutes(e.start))) / 60) * 60;
  const last = Math.ceil(Math.max(...valid.map((e) => toMinutes(e.end))) / 60) * 60;

  const rows: Timetable['rows'] = [];
  for (let m = first; m < last; m += step) {
    rows.push({ start: toTime(m), end: toTime(m + step), cells: days.map(() => null) });
  }

  for (const entry of valid) {
    const col = days.indexOf(entry.day as (typeof TIMETABLE_DAYS)[number]);
    const top = Math.floor((toMinutes(entry.start) - first) / step);
    const bottom = Math.ceil((toMinutes(entry.end) - first) / step);
    const taken = rows.slice(top, bottom).map((r) => r.cells[col]).find(Boolean);
    if (taken) {
      ('coveredBy' in taken ? taken.coveredBy : taken).entries.push(entry);
      continue;
    }
    const block: TimetableBlock = { span: bottom - top, entries: [entry] };
    rows[top].cells[col] = block;
    for (let r = top + 1; r < bottom; r++) rows[r].cells[col] = { coveredBy: block };
  }
  return { days, rows };
}

/** Soft fills, one per subject, so the same subject has the same color all week. */
export const TIMETABLE_COLORS: [number, number, number][] = [
  [220, 237, 222], // green
  [254, 243, 199], // yellow
  [219, 234, 254], // blue
  [252, 231, 243], // pink
  [237, 233, 254], // violet
  [255, 237, 213], // orange
];
/** Colors in order of first appearance, so subjects in one schedule differ (up to six). */
export function timetableColors(entries: TimetableEntry[]): (key: string) => [number, number, number] {
  const keys = [...new Set(entries.map((e) => e.colorKey))];
  return (key) => TIMETABLE_COLORS[Math.max(0, keys.indexOf(key)) % TIMETABLE_COLORS.length];
}

/** A class as the schedule pages need it (each page maps its own API shape to this). */
export interface ScheduledClass {
  code?: string | null;
  name: string;
  gradeLevel?: string | null;
  section?: string | null;
  room?: string | null;
  teacher?: string | null;
  schedule: string | null;
  schoolYear?: string | null;
}

/** A `classes` row as the APIs return it (snake_case) → ScheduledClass. */
export const toScheduledClass = (c: {
  class_code?: string | null;
  class_name: string;
  grade_level?: string | null;
  section?: string | null;
  room?: string | null;
  schedule: string | null;
  school_year?: string | null;
  teacher_name?: string | null;
}): ScheduledClass => ({
  code: c.class_code,
  name: c.class_name,
  gradeLevel: c.grade_level,
  section: c.section,
  room: c.room,
  teacher: c.teacher_name,
  schedule: c.schedule,
  schoolYear: c.school_year,
});

export interface ClassSchedule {
  entries: TimetableEntry[];
  legend: { head: string[]; rows: string[][] };
  schoolYear: string;
}

/**
 * Grid cells + course legend for a set of classes. The teacher view shows each class's
 * grade & section; the student view shows its instructor. Classes with no schedule are left out.
 */
export function classSchedule(classes: ScheduledClass[], view: 'teacher' | 'student'): ClassSchedule {
  const scheduled = classes
    .map((c) => ({ c, slots: parseScheduleSlots(c.schedule) }))
    .filter((x) => x.slots.length > 0);
  const gradeSection = (c: ScheduledClass) => [c.gradeLevel, c.section].filter(Boolean).join(' ');
  return {
    entries: scheduled.flatMap(({ c, slots }) =>
      slots.map((slot) => ({
        ...slot,
        lines: [c.code || c.name, view === 'teacher' ? gradeSection(c) : c.room || '', view === 'teacher' ? c.room || '' : c.teacher || ''].filter(Boolean),
        colorKey: c.code || c.name,
      }))
    ),
    legend:
      view === 'teacher'
        ? { head: ['Course Code', 'Course Title', 'Grade & Section', 'Room'], rows: scheduled.map(({ c }) => [c.code || '', c.name, gradeSection(c), c.room || 'TBA']) }
        : { head: ['Course Code', 'Course Title', 'Instructor'], rows: scheduled.map(({ c }) => [c.code || '', c.name, c.teacher || 'TBA']) },
    schoolYear: [...new Set(scheduled.map(({ c }) => c.schoolYear).filter(Boolean))].join(', '),
  };
}
