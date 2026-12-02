import type { jsPDF } from 'jspdf';
import autoTable, { type RowInput, type UserOptions } from 'jspdf-autotable';
import { normalizeGender } from './gender';

export interface GenderedPerson {
  gender?: string | null;
  last_name?: string | null;
  first_name?: string | null;
}

const byName = (a: GenderedPerson, b: GenderedPerson) =>
  (a.last_name ?? '').trim().localeCompare((b.last_name ?? '').trim(), undefined, { sensitivity: 'base' }) ||
  (a.first_name ?? '').trim().localeCompare((b.first_name ?? '').trim(), undefined, { sensitivity: 'base' });

/**
 * Class-list order: Male, then Female, each alphabetical by last name, then first name.
 * Students with no gender on record come last under "Not specified" (only when there are any).
 * The sort is stable, so rows of the same student keep their incoming order (e.g. by date).
 */
export function groupByGender<T extends GenderedPerson>(rows: T[]): { label: string; rows: T[] }[] {
  const groups = [
    { label: 'Male', rows: rows.filter((r) => normalizeGender(r.gender) === 'Male') },
    { label: 'Female', rows: rows.filter((r) => normalizeGender(r.gender) === 'Female') },
    { label: 'Not specified', rows: rows.filter((r) => !normalizeGender(r.gender)) },
  ];
  return groups
    .filter((g) => g.label !== 'Not specified' || g.rows.length > 0)
    .map((g) => ({ ...g, rows: [...g.rows].sort(byName) }));
}

/** "Last, First" for alphabetical lists. */
export const lastFirst = (p: GenderedPerson) => [p.last_name, p.first_name].map((n) => n?.trim()).filter(Boolean).join(', ');

/**
 * Draws one titled table per gender group ("MALE (12)", "FEMALE (14)"), stacked down the page.
 * toBody gets each group's sorted rows, so numbering restarts at 1 in every table.
 */
export function drawGenderTables<T extends GenderedPerson>(
  doc: jsPDF,
  rows: T[],
  startY: number,
  toBody: (rows: T[]) => RowInput[],
  options: Omit<UserOptions, 'body' | 'startY'>
) {
  let y = startY;
  const columns = (options.head as unknown[][] | undefined)?.[0]?.length ?? 1;
  const left = typeof options.margin === 'object' && options.margin && 'left' in options.margin ? Number(options.margin.left) : 14;
  for (const group of groupByGender(rows)) {
    if (y > doc.internal.pageSize.getHeight() - 30) {
      doc.addPage();
      y = 15;
    }
    doc.setFontSize(10);
    doc.setFont('helvetica', 'bold');
    doc.text(`${group.label.toUpperCase()} (${group.rows.length})`, left, y + 4);
    doc.setFont('helvetica', 'normal');
    autoTable(doc, {
      ...options,
      startY: y + 6,
      body: group.rows.length ? toBody(group.rows) : [[{ content: 'None', colSpan: columns, styles: { halign: 'center', textColor: 150 } }]],
    });
    y = ((doc as any).lastAutoTable?.finalY ?? y) + 8;
  }
}
