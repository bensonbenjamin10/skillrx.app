import type { NoteReportTarget, NoteReportWhat } from '@skillrx/contracts';

interface Choice {
  what: NoteReportWhat;
  label: string;
}
/** What may look wrong (boards ReportStart, ReportSection): a question has a marked answer, the note has pictures and tables. */
const CHOICES: Record<NoteReportTarget['kind'], readonly Choice[]> = {
  question: [
    { what: 'answer', label: 'The marked answer is wrong' },
    { what: 'fact', label: 'A fact or a number' },
    { what: 'outdated', label: 'It is out of date' },
    { what: 'other', label: 'Something else' },
  ],
  block: [
    { what: 'fact', label: 'A fact or a number' },
    { what: 'picture', label: 'A picture or a table' },
    { what: 'outdated', label: 'It is out of date' },
    { what: 'other', label: 'Something else' },
  ],
};
export const choicesFor = (kind: NoteReportTarget['kind']): readonly Choice[] => CHOICES[kind];

export type ReportFault = 'limit' | 'gone' | 'failed';
/** Why a report was not kept, under her words, which stay. Only `failed` is worth sending again now. */
export function faultLine(fault: ReportFault, typed: boolean): string {
  if (fault === 'limit') return 'That is a lot of reports for one day. Try again tomorrow.';
  if (fault === 'gone') return 'This part has changed since you opened the note.';
  return typed ? 'That didn’t send. Your words are still here.' : 'That didn’t send.';
}
export const faultOf = (code: string | null): ReportFault => (code === 'RATE_LIMITED' ? 'limit' : code === 'NOT_FOUND' ? 'gone' : 'failed');
