'use client';

import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { ScheduleOfClassesCard } from '@/components/schedule/schedule-of-classes';
import { classSchedule, toScheduledClass, type ClassSchedule } from '@/lib/timetable';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useStudentAuth } from '../hooks/useStudentAuth';

/** The student's "Schedule of Classes" (active subjects), in the school's printed grid format. */
function ClassScheduleCard({ student }: { student: { id: string | number; first_name?: string; last_name?: string; grade_level?: string | null; section?: string | null } }) {
  const [schedule, setSchedule] = useState<ClassSchedule | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    fetch('/api/student/dashboard', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ studentId: student.id }),
    })
      .then((res) => res.json())
      .then((payload) => {
        if (!payload?.success) throw new Error(payload?.error);
        const classes: any[] = (payload.data?.classes ?? []).filter((c: any) => c.is_active !== false);
        setSchedule(classSchedule(classes.map(toScheduledClass), 'student'));
      })
      .catch(() => setError('We could not load your class schedule. Please refresh the page.'));
  }, [student.id]);

  const name = [student.first_name, student.last_name].filter(Boolean).join(' ');
  return (
    <ScheduleOfClassesCard
      title="Schedule of Classes"
      description="Your subjects for the week"
      schedule={schedule}
      error={error}
      emptyText="No class schedule yet. It appears here once you are enrolled in a section's subjects."
      pdf={{
        fileName: `Schedule_${name.replace(/\s+/g, '_') || 'student'}.pdf`,
        info: [['Student', name], ['Grade', student.grade_level || ''], ['Section', student.section || '']],
      }}
    />
  );
}

// Calendar of Activities Data
interface CalendarActivity {
  date: string; // Format: "YYYY-MM-DD"
  title: string;
  category:
    | 'academic'
    | 'event'
    | 'holiday'
    | 'test'
    | 'workshop'
    | 'celebration'
    | 'other';
}

const calendarActivities: CalendarActivity[] = [
  // June 2025
  { date: '2025-06-16', title: 'Brigada Eskwela', category: 'event' },
  { date: '2025-06-17', title: 'Brigada Eskwela', category: 'event' },
  { date: '2025-06-18', title: 'Brigada Eskwela', category: 'event' },
  { date: '2025-06-19', title: 'Brigada Eskwela', category: 'event' },
  { date: '2025-06-20', title: 'Brigada Eskwela', category: 'event' },
  {
    date: '2025-06-23',
    title: 'SNDPALPH Workshop and Seminar',
    category: 'workshop',
  },
  {
    date: '2025-06-24',
    title: 'SNDPALPH Workshop and Seminar',
    category: 'workshop',
  },
  {
    date: '2025-06-25',
    title: 'SNDPALPH Workshop and Seminar',
    category: 'workshop',
  },
  {
    date: '2025-06-26',
    title: 'Orientation of Student Manual',
    category: 'event',
  },
  { date: '2025-06-27', title: 'TEAM BUILDING', category: 'event' },
  {
    date: '2025-06-30',
    title: 'Grade 11 (SHS) Orientation',
    category: 'event',
  },
  // July 2025
  {
    date: '2025-07-01',
    title: 'Junior High School and Grade 12 (SHS) Orientation',
    category: 'event',
  },
  {
    date: '2025-07-02',
    title: 'Elementary, Junior HS and Grade 11 Orientation',
    category: 'event',
  },
  {
    date: '2025-07-03',
    title: 'Kinder to Junior HS and Grade 12 Orientation',
    category: 'event',
  },
  {
    date: '2025-07-04',
    title: 'Start of Regular Classes',
    category: 'academic',
  },
  { date: '2025-07-07', title: 'ID Picture Taking', category: 'event' },
  { date: '2025-07-08', title: 'ID Picture Taking', category: 'event' },
  { date: '2025-07-09', title: 'ID Picture Taking', category: 'event' },
  { date: '2025-07-10', title: 'ID Picture Taking', category: 'event' },
  { date: '2025-07-11', title: 'ID Picture Taking', category: 'event' },
  {
    date: '2025-07-12',
    title: 'Training for Campus Journalism',
    category: 'workshop',
  },
  { date: '2025-07-14', title: 'Dental Check-Up', category: 'event' },
  { date: '2025-07-15', title: 'Dental Check-Up', category: 'event' },
  { date: '2025-07-16', title: 'Dental Check-Up', category: 'event' },
  { date: '2025-07-17', title: 'Dental Check-Up', category: 'event' },
  { date: '2025-07-18', title: 'Dental Check-Up', category: 'event' },
  { date: '2025-07-21', title: 'Worksheet No. 1', category: 'academic' },
  { date: '2025-07-22', title: 'Worksheet No. 1', category: 'academic' },
  { date: '2025-07-23', title: 'Worksheet No. 1', category: 'academic' },
  { date: '2025-07-24', title: 'Worksheet No. 1', category: 'academic' },
  { date: '2025-07-25', title: 'Worksheet No. 1', category: 'academic' },
  // August 2025
  {
    date: '2025-08-04',
    title: 'FIRST QUARTER TEST - PART I',
    category: 'test',
  },
  {
    date: '2025-08-05',
    title: 'FIRST QUARTER TEST - PART I',
    category: 'test',
  },
  {
    date: '2025-08-06',
    title: 'FIRST QUARTER TEST - PART I',
    category: 'test',
  },
  {
    date: '2025-08-07',
    title: 'FIRST QUARTER TEST - PART I',
    category: 'test',
  },
  {
    date: '2025-08-08',
    title: 'FIRST QUARTER TEST - PART I',
    category: 'test',
  },
  {
    date: '2025-08-12',
    title: 'Elimination Round for Quiz Bee',
    category: 'event',
  },
  {
    date: '2025-08-13',
    title: 'Elimination Round for Quiz Bee',
    category: 'event',
  },
  {
    date: '2025-08-16',
    title: 'Orientation for SHS Work Immersion',
    category: 'event',
  },
  { date: '2025-08-18', title: 'Interprivate 2025', category: 'event' },
  { date: '2025-08-19', title: 'Interprivate 2025', category: 'event' },
  { date: '2025-08-20', title: 'PEAC SEMINAR', category: 'workshop' },
  {
    date: '2025-08-22',
    title: 'CPAPS Campus Journalism (Elem)',
    category: 'event',
  },
  {
    date: '2025-08-23',
    title: 'Final Round for Quiz Bee',
    category: 'event',
  },
  { date: '2025-08-25', title: 'PEAC INSET (JHS)', category: 'workshop' },
  {
    date: '2025-08-26',
    title: 'CPAPS Campus Journalism (JHS/SHS)',
    category: 'event',
  },
  {
    date: '2025-08-28',
    title: 'Language Month Celebration for Junior and Senior High',
    category: 'celebration',
  },
  {
    date: '2025-08-29',
    title: 'Language Month Celebration for Kinder and Elementary',
    category: 'celebration',
  },
  // September 2025
  {
    date: '2025-09-01',
    title: 'FIRST QUARTER TEST - PART II',
    category: 'test',
  },
  {
    date: '2025-09-02',
    title: 'FIRST QUARTER TEST - PART II',
    category: 'test',
  },
  {
    date: '2025-09-03',
    title: 'FIRST QUARTER TEST - PART II',
    category: 'test',
  },
  {
    date: '2025-09-04',
    title: 'FIRST QUARTER TEST - PART II',
    category: 'test',
  },
  {
    date: '2025-09-05',
    title: 'FIRST QUARTER TEST - PART II',
    category: 'test',
  },
  { date: '2025-09-06', title: 'City Meet', category: 'event' },
  { date: '2025-09-08', title: 'City Meet', category: 'event' },
  { date: '2025-09-09', title: 'City Meet', category: 'event' },
  { date: '2025-09-10', title: "DR. GALICIA'S DAY", category: 'celebration' },
  {
    date: '2025-09-11',
    title: 'Initial Interview for SGO Party-list',
    category: 'event',
  },
  {
    date: '2025-09-12',
    title: 'Initial Interview for SGO Party-list',
    category: 'event',
  },
  {
    date: '2025-09-13',
    title: 'Initial Interview for SGO Party-list',
    category: 'event',
  },
  { date: '2025-09-15', title: 'Campaign Period for SGO', category: 'event' },
  { date: '2025-09-16', title: 'Campaign Period for SGO', category: 'event' },
  { date: '2025-09-17', title: 'Campaign Period for SGO', category: 'event' },
  {
    date: '2025-09-20',
    title: 'Career Orientation for Grade 12',
    category: 'event',
  },
  {
    date: '2025-09-22',
    title: 'Submission of 2nd Quarter Test - Part I',
    category: 'academic',
  },
  {
    date: '2025-09-23',
    title: 'Submission of 2nd Quarter Test - Part I',
    category: 'academic',
  },
  {
    date: '2025-09-24',
    title: 'FIRST PARENTS TEACHERS CONFERENCE',
    category: 'event',
  },
  { date: '2025-09-25', title: 'Class Pictorial', category: 'event' },
  {
    date: '2025-09-26',
    title: 'School Festival of Talent (SFOT) - Elementary',
    category: 'celebration',
  },
  {
    date: '2025-09-27',
    title: 'School Festival of Talent (SFOT) - High School',
    category: 'celebration',
  },
  {
    date: '2025-09-29',
    title: 'SECOND QUARTER TEST - PART I',
    category: 'test',
  },
  {
    date: '2025-09-30',
    title: 'SECOND QUARTER TEST - PART I',
    category: 'test',
  },
  // October 2025
  {
    date: '2025-10-01',
    title: 'SECOND QUARTER TEST - PART I',
    category: 'test',
  },
  {
    date: '2025-10-02',
    title: 'SECOND QUARTER TEST - PART I',
    category: 'test',
  },
  {
    date: '2025-10-03',
    title: 'SECOND QUARTER TEST - PART I',
    category: 'test',
  },
  {
    date: '2025-10-10',
    title: "SNDPALPH TEACHER'S DAY CELEBRATION",
    category: 'celebration',
  },
  { date: '2025-10-15', title: 'Investiture Practice', category: 'event' },
  { date: '2025-10-16', title: 'Investiture Practice', category: 'event' },
  { date: '2025-10-17', title: 'CPAPS DFOK (JHS/SHS)', category: 'event' },
  { date: '2025-10-18', title: 'Investiture', category: 'event' },
  {
    date: '2025-10-21',
    title: 'Kinder Leadership Training',
    category: 'workshop',
  },
  { date: '2025-10-22', title: 'Star and Kab Scout', category: 'event' },
  { date: '2025-10-23', title: 'Girl and Boy Scout', category: 'event' },
  {
    date: '2025-10-24',
    title: 'JHS and SHS Leadership Training',
    category: 'workshop',
  },
  // November 2025
  { date: '2025-11-03', title: 'Resume of Classes', category: 'academic' },
  { date: '2025-11-07', title: 'Reading Evaluation', category: 'test' },
  {
    date: '2025-11-10',
    title: 'SECOND QUARTER TEST - PART II',
    category: 'test',
  },
  {
    date: '2025-11-11',
    title: 'SECOND QUARTER TEST - PART II',
    category: 'test',
  },
  { date: '2025-11-12', title: 'CPAPS JHS DEOK 2025', category: 'event' },
  {
    date: '2025-11-13',
    title: 'SECOND QUARTER TEST - PART II',
    category: 'test',
  },
  {
    date: '2025-11-14',
    title: 'SECOND QUARTER TEST - PART II',
    category: 'test',
  },
  {
    date: '2025-11-17',
    title: 'Elimination for Science Quiz Bee',
    category: 'event',
  },
  {
    date: '2025-11-25',
    title: 'SNDPA-LPH EDUCATIONAL TOUR',
    category: 'event',
  },
  {
    date: '2025-11-28',
    title: 'SECOND PARENTS TEACHERS CONFERENCE',
    category: 'event',
  },
  {
    date: '2025-11-29',
    title: 'Final Round for Science Quiz Bee',
    category: 'event',
  },
  // December 2025
  {
    date: '2025-12-08',
    title: 'THIRD QUARTER TEST - PART I',
    category: 'test',
  },
  {
    date: '2025-12-09',
    title: 'THIRD QUARTER TEST - PART I',
    category: 'test',
  },
  {
    date: '2025-12-10',
    title: 'THIRD QUARTER TEST - PART I',
    category: 'test',
  },
  {
    date: '2025-12-11',
    title: 'THIRD QUARTER TEST - PART I',
    category: 'test',
  },
  {
    date: '2025-12-12',
    title: 'THIRD QUARTER TEST - PART I',
    category: 'test',
  },
  {
    date: '2025-12-13',
    title: 'PARENTS TEACHERS GRATITUDE NIGHT',
    category: 'event',
  },
  { date: '2025-12-18', title: 'CHRISTMAS CONCERT', category: 'celebration' },
  {
    date: '2025-12-19',
    title: 'PRAGANIANS CHRISTMAS PARTY',
    category: 'celebration',
  },
  {
    date: '2025-12-20',
    title: 'FACULTY AND STAFF CHRISTMAS PARTY',
    category: 'celebration',
  },
  {
    date: '2025-12-22',
    title: 'START OF CHRISTMAS BREAK',
    category: 'holiday',
  },
  // January 2026
  { date: '2026-01-05', title: 'RESUMPTION OF CLASSES', category: 'academic' },
  {
    date: '2026-01-06',
    title: 'Elimination for Spelling Bee',
    category: 'event',
  },
  {
    date: '2026-01-10',
    title: 'Final Round for Spelling Bee',
    category: 'event',
  },
  {
    date: '2026-01-12',
    title: 'Elimination for Spelling Bee',
    category: 'event',
  },
  { date: '2026-01-16', title: 'CPAPS I-Spell', category: 'event' },
  {
    date: '2026-01-17',
    title: 'Final Round for Spelling Bee',
    category: 'event',
  },
  { date: '2026-01-19', title: 'Graduation Pictorial', category: 'event' },
  { date: '2026-01-20', title: 'Graduation Pictorial', category: 'event' },
  { date: '2026-01-21', title: 'Graduation Pictorial', category: 'event' },
  {
    date: '2026-01-22',
    title: 'THIRD QUARTER TEST - PART II',
    category: 'test',
  },
  {
    date: '2026-01-23',
    title: 'THIRD QUARTER TEST - PART II',
    category: 'test',
  },
  {
    date: '2026-01-24',
    title: 'THIRD QUARTER TEST - PART II',
    category: 'test',
  },
  {
    date: '2026-01-25',
    title: 'THIRD QUARTER TEST - PART II',
    category: 'test',
  },
  {
    date: '2026-01-26',
    title: 'THIRD QUARTER TEST - PART II',
    category: 'test',
  },
  {
    date: '2026-01-27',
    title: 'THIRD QUARTER TEST - PART II',
    category: 'test',
  },
  {
    date: '2026-01-29',
    title: 'SNDPA-LPH 28th Founding Anniversary (Opening)',
    category: 'celebration',
  },
  {
    date: '2026-01-30',
    title: 'INTERCOLOR (Grades 1 to 3)',
    category: 'event',
  },
  {
    date: '2026-01-31',
    title: 'INTERCOLOR (Grades 4 to 6)',
    category: 'event',
  },
  // February 2026
  { date: '2026-02-02', title: 'INTERCOLOR (JHS and SHS)', category: 'event' },
  { date: '2026-02-03', title: 'INTERCOLOR (JHS and SHS)', category: 'event' },
  { date: '2026-02-04', title: 'PRE-SCHOOLYMPICS', category: 'event' },
  {
    date: '2026-02-05',
    title: 'SNDPA-LPH 28th Founding Anniversary (Closing)',
    category: 'celebration',
  },
  {
    date: '2026-02-13',
    title: 'DISTRIBUTION OF REPORT CARDS',
    category: 'academic',
  },
  {
    date: '2026-02-16',
    title: 'Elimination for Math Wizard',
    category: 'event',
  },
  {
    date: '2026-02-20',
    title: 'JUNIOR AND SENIOR PROM',
    category: 'celebration',
  },
  {
    date: '2026-02-28',
    title: 'Final Round for Math Wizard',
    category: 'event',
  },
  // March 2026
  { date: '2026-03-09', title: 'CUMULATIVE TEST', category: 'test' },
  { date: '2026-03-10', title: 'CUMULATIVE TEST', category: 'test' },
  { date: '2026-03-11', title: 'CUMULATIVE TEST', category: 'test' },
  { date: '2026-03-12', title: 'CUMULATIVE TEST', category: 'test' },
  { date: '2026-03-13', title: 'CUMULATIVE TEST', category: 'test' },
  {
    date: '2026-03-14',
    title: 'WATER FUN AND FAREWELL PARTY FOR KINDER',
    category: 'celebration',
  },
  { date: '2026-03-16', title: 'CLEARANCE WEEK', category: 'academic' },
  { date: '2026-03-17', title: 'FAREWELL PARTY', category: 'celebration' },
  { date: '2026-03-18', title: 'Recognition Practice', category: 'event' },
  { date: '2026-03-19', title: 'Graduation Practice', category: 'event' },
  { date: '2026-03-20', title: 'Recognition Practice', category: 'event' },
  { date: '2026-03-23', title: 'Graduation Practice', category: 'event' },
  { date: '2026-03-25', title: 'DELIBERATION OF HONOR', category: 'academic' },
  {
    date: '2026-03-26',
    title: 'General Practice for Recognition',
    category: 'event',
  },
  {
    date: '2026-03-27',
    title: 'General Practice for Graduation',
    category: 'event',
  },
  { date: '2026-03-29', title: 'HOLY WEEK', category: 'holiday' },
  { date: '2026-03-30', title: 'HOLY WEEK', category: 'holiday' },
  { date: '2026-03-31', title: 'HOLY WEEK', category: 'holiday' },
  // April 2026
  { date: '2026-04-01', title: 'HOLY WEEK', category: 'holiday' },
  { date: '2026-04-02', title: 'HOLY WEEK', category: 'holiday' },
  { date: '2026-04-03', title: 'HOLY WEEK', category: 'holiday' },
  { date: '2026-04-04', title: 'HOLY WEEK', category: 'holiday' },
  { date: '2026-04-06', title: 'Graduation Mass Practice', category: 'event' },
  { date: '2026-04-07', title: 'GRADUATION MASS', category: 'celebration' },
  { date: '2026-04-09', title: 'RECOGNITION DAY', category: 'celebration' },
  { date: '2026-04-10', title: 'GRADUATION DAY', category: 'celebration' },
];

// Color mapping for activity categories (cell tint, and a stronger dot for lists/legend)
const categoryColors: Record<string, string> = {
  academic: 'bg-blue-100',
  event: 'bg-green-100',
  holiday: 'bg-purple-100',
  test: 'bg-red-100',
  workshop: 'bg-yellow-100',
  celebration: 'bg-pink-100',
  other: 'bg-gray-100',
};
const categoryDots: Record<string, string> = {
  academic: 'bg-blue-500',
  event: 'bg-green-500',
  holiday: 'bg-purple-500',
  test: 'bg-red-500',
  workshop: 'bg-yellow-500',
  celebration: 'bg-pink-500',
  other: 'bg-gray-400',
};
const LEGEND = ['academic', 'event', 'test', 'workshop', 'celebration', 'holiday'] as const;

const monthNames = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

// Local "YYYY-MM-DD" (toISOString is UTC: in PH it shifts every date one day back)
const localDate = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

/** Compact month calendar with the month's activities listed beside it. */
function ActivitiesCalendar() {
  const now = new Date();
  const [month, setMonth] = useState(now.getMonth());
  const [year, setYear] = useState(now.getFullYear());
  const todayStr = localDate(now);

  const prefix = `${year}-${String(month + 1).padStart(2, '0')}-`;
  const monthActivities = calendarActivities
    .filter((a) => a.date.startsWith(prefix))
    .sort((a, b) => a.date.localeCompare(b.date));
  const byDate = new Map<string, CalendarActivity[]>();
  for (const a of monthActivities) byDate.set(a.date, [...(byDate.get(a.date) ?? []), a]);

  const firstWeekday = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const cells: (Date | null)[] = [
    ...Array.from({ length: firstWeekday }, () => null),
    ...Array.from({ length: daysInMonth }, (_, i) => new Date(year, month, i + 1)),
  ];

  const step = (delta: number) => {
    const d = new Date(year, month + delta, 1);
    setMonth(d.getMonth());
    setYear(d.getFullYear());
  };

  return (
    <Card className="bg-white border border-gray-200">
      <CardHeader className="flex flex-row flex-wrap items-start justify-between gap-3 space-y-0 pb-3">
        <div>
          <CardTitle className="text-base">Calendar of Activities</CardTitle>
          <CardDescription>School activities and important dates (S.Y. 2025-2026)</CardDescription>
        </div>
        <div className="flex items-center gap-1">
          <Button variant="outline" size="sm" className="h-8 w-8 p-0" onClick={() => step(-1)} aria-label="Previous month">
            <ChevronLeft className="w-4 h-4" />
          </Button>
          <span className="w-36 text-center text-sm font-semibold text-gray-800">
            {monthNames[month]} {year}
          </span>
          <Button variant="outline" size="sm" className="h-8 w-8 p-0" onClick={() => step(1)} aria-label="Next month">
            <ChevronRight className="w-4 h-4" />
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_260px]">
          {/* Month grid */}
          <div className="grid grid-cols-7 gap-1 text-xs">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
              <div key={d} className="py-1 text-center font-semibold text-gray-500">{d}</div>
            ))}
            {cells.map((day, i) => {
              if (!day) return <div key={`empty-${i}`} />;
              const key = localDate(day);
              const items = byDate.get(key) ?? [];
              const isToday = key === todayStr;
              return (
                <div
                  key={key}
                  title={items.map((a) => a.title).join('\n') || undefined}
                  className={`h-14 overflow-hidden rounded border p-1 ${isToday ? 'border-red-600 ring-1 ring-red-600' : 'border-gray-200'} ${items[0] ? categoryColors[items[0].category] : ''}`}
                >
                  <div className={`font-semibold ${isToday ? 'text-red-700' : 'text-gray-800'}`}>{day.getDate()}</div>
                  {items[0] && <div className="truncate text-[10px] leading-tight text-gray-700">{items[0].title}</div>}
                  {items.length > 1 && <div className="text-[10px] font-medium text-gray-500">+{items.length - 1} more</div>}
                </div>
              );
            })}
          </div>

          {/* This month's activities */}
          <div className="rounded-lg border border-gray-200 p-3">
            <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-gray-500">This month</p>
            {monthActivities.length === 0 ? (
              <p className="text-sm text-gray-500">No school activities this month.</p>
            ) : (
              <ul className="max-h-72 space-y-2 overflow-y-auto pr-1">
                {monthActivities.map((a, i) => (
                  <li key={i} className="flex gap-2 text-sm">
                    <span className="w-14 shrink-0 whitespace-nowrap font-semibold tabular-nums text-gray-900">
                      {monthNames[month].slice(0, 3)} {Number(a.date.slice(8))}
                    </span>
                    <span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${categoryDots[a.category]}`} />
                    <span className="text-gray-700">{a.title}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-gray-600">
          {LEGEND.map((c) => (
            <span key={c} className="inline-flex items-center gap-1.5 capitalize">
              <span className={`h-2.5 w-2.5 rounded-full ${categoryDots[c]}`} />
              {c}
            </span>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

export default function SchedulePage() {
  const { student, isLoading } = useStudentAuth();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-10 w-10 border-4 border-red-800 border-t-transparent" />
      </div>
    );
  }
  if (!student) return null;

  return (
    <div className="p-6 space-y-4">
      <h2 className="text-2xl font-bold text-gray-900">Schedule</h2>
      <ClassScheduleCard student={student as any} />
      <ActivitiesCalendar />
    </div>
  );
}
