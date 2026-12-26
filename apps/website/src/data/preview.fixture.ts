import type { PublicPathPreview } from '@skillrx/contracts';

/** A real-shaped public preview for tests: the board's example (a first-year Medicine resident, 15 minutes). */
export const PREVIEW: PublicPathPreview = {
  options: {
    segments: [
      { id: 'mbbs', title: 'MBBS student', subtitle: 'University exams and a strong base for PG', hasSpecialty: false, hasResidencyYear: false, examIds: ['neet-pg'] },
      { id: 'resident', title: 'Resident', subtitle: 'Learn your specialty, exit exam, NEET SS', hasSpecialty: true, hasResidencyYear: true, examIds: ['exit-md'] },
    ],
    specialties: [
      { id: 'general-medicine', name: 'General Medicine', short: 'Medicine', degree: 'MD', group: 'medical', names: ['Internal medicine'], notes: 5 },
      { id: 'general-surgery', name: 'General Surgery', short: 'Surgery', degree: 'MS', group: 'surgical', names: [], notes: 0 },
    ],
    exams: [
      { id: 'exit-md', name: 'exit exam', calendar: { kind: 'months', months: [5] }, announcedDate: null, when: 'usually held in May', country: 'India' },
      { id: 'neet-pg', name: 'NEET PG', calendar: { kind: 'months', months: [8] }, announcedDate: null, when: 'usually held in August', country: 'India' },
    ],
    dailyMinutes: [15, 30, 45, 60],
  },
  chosen: { segment: 'resident', specialtyId: 'general-medicine', residencyYear: 1, examId: 'exit-md', dailyMinutes: 15, targetDate: '2028-05-15' },
  summary: 'Resident · Medicine · 1st year · 15 min',
  headline: '17 months',
  toExam: 'to your exit exam, usually May 2028',
  facts: [{ label: 'Once through Medicine', value: 'by Nov 2027' }, { label: 'First mock', value: 'Sun 3 Jan' }],
  tonight: { title: 'Fever of unknown origin', minutes: 15 },
  upNext: [
    { title: 'Community-acquired pneumonia', date: '2026-12-14', day: 'Mon' },
    { title: 'Infective endocarditis', date: '2026-12-15', day: 'Tue' },
  ],
  live: { count: 5, line: '5 Medicine notes are live now. Your plan uses the full course.' },
  finish: null,
  finishes: [
    { minutes: 15, by: '2028-08-02', after: true },
    { minutes: 30, by: '2027-10-07', after: false },
    { minutes: 45, by: '2027-07-09', after: false },
    { minutes: 60, by: '2027-05-26', after: false },
  ],
  preview: { monthsLeft: 17, daysLeft: 519, rounds: 1, pathDoneBy: '2027-11-20', firstMock: '2027-01-03', roundsByMinutes: [{ minutes: 15, rounds: 1 }], provisional: true },
};
