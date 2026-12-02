import { describe, expect, it } from 'vitest';
import { buildTimetable, classSchedule, shortTime, TIMETABLE_COLORS, timetableColors, type TimetableEntry } from '../lib/timetable';

const entry = (day: string, start: string, end: string, code = 'X'): TimetableEntry => ({
  day, start, end, lines: [code], colorKey: code,
});

describe('buildTimetable', () => {
  it('runs only from the first class hour to the hour after the last, in 30-minute rows', () => {
    const t = buildTimetable([entry('M', '08:30', '10:00', 'A'), entry('W', '13:00', '14:30', 'B')]);
    expect(t.rows[0].start).toBe('08:00');
    expect(t.rows.at(-1)!.end).toBe('15:00');
    expect(t.rows).toHaveLength(14);
    expect(t.days).toEqual(['M', 'T', 'W', 'Th', 'F']); // no Saturday column when nothing is on it
  });

  it('places a class as one cell spanning its rows', () => {
    const t = buildTimetable([entry('M', '08:30', '10:00', 'A')]);
    const block = t.rows[1].cells[0];
    expect(block && 'span' in block ? block.span : 0).toBe(3);
    expect(t.rows[2].cells[0]).toEqual({ coveredBy: block });
    expect(t.rows[0].cells[0]).toBeNull(); // 8:00-8:30 is free
  });

  it('switches to 15-minute rows for off-half-hour times and adds Saturday when used', () => {
    const t = buildTimetable([entry('Sa', '09:00', '09:15')]);
    expect(t.days.at(-1)).toBe('Sa');
    expect(t.rows.map((r) => r.start)).toEqual(['09:00', '09:15', '09:30', '09:45']);
  });

  it('never drops an overlapping class: it is listed in the cell already there', () => {
    const t = buildTimetable([entry('T', '08:00', '09:00', 'A'), entry('T', '08:30', '09:30', 'B')]);
    const block = t.rows[0].cells[1];
    expect(block && 'entries' in block ? block.entries.map((e) => e.colorKey) : []).toEqual(['A', 'B']);
  });

  it('is empty when nothing is scheduled', () => {
    expect(buildTimetable([]).rows).toEqual([]);
  });
});

describe('shortTime', () => {
  it('prints 12-hour times like the printed schedule', () => {
    expect(['07:00', '12:30', '13:00'].map(shortTime)).toEqual(['7:00', '12:30', '1:00']);
  });
});

describe('timetableColors', () => {
  it('gives each subject in a schedule its own color, the same color every day', () => {
    const colorOf = timetableColors([entry('M', '08:00', '09:00', 'A'), entry('T', '08:00', '09:00', 'B'), entry('W', '08:00', '09:00', 'A')]);
    expect(colorOf('A')).toEqual(TIMETABLE_COLORS[0]);
    expect(colorOf('B')).toEqual(TIMETABLE_COLORS[1]);
  });
});

describe('classSchedule', () => {
  const classes = [
    { code: 'FIL', name: 'Filipino', gradeLevel: 'Grade 1', section: 'Courteous', room: 'Room 103', teacher: 'Ana Cruz', schoolYear: '2026-2027', schedule: JSON.stringify([{ day: 'M', start: '08:00', end: '09:00' }]) },
    { code: 'PE', name: 'P.E.', schedule: null }, // no time set yet: left out
  ];

  it('student view: code, room, instructor; legend lists the instructor', () => {
    const s = classSchedule(classes, 'student');
    expect(s.entries).toEqual([{ day: 'M', start: '08:00', end: '09:00', lines: ['FIL', 'Room 103', 'Ana Cruz'], colorKey: 'FIL' }]);
    expect(s.legend).toEqual({ head: ['Course Code', 'Course Title', 'Instructor'], rows: [['FIL', 'Filipino', 'Ana Cruz']] });
    expect(s.schoolYear).toBe('2026-2027');
  });

  it('teacher view: code, grade & section, room', () => {
    const s = classSchedule(classes, 'teacher');
    expect(s.entries[0].lines).toEqual(['FIL', 'Grade 1 Courteous', 'Room 103']);
    expect(s.legend.rows).toEqual([['FIL', 'Filipino', 'Grade 1 Courteous', 'Room 103']]);
  });
});
