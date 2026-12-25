import type { ExamCalendar, SegmentId, SpecialtyGroup } from '@skillrx/contracts';

/**
 * The release-1 reference catalogue: stages, specialties and exams with their usual calendars. Data in code, so it is
 * the same on every database, reviewed like code, and changed by a commit, never by hand in a table. When the console
 * edits curricula (R1-02) this moves behind a repository; the service's shape stays.
 */

export interface SegmentDef {
  id: SegmentId;
  title: string;
  subtitle: string;
  hasSpecialty: boolean;
  hasResidencyYear: boolean;
  /** Most usual first; the first is the default goal. */
  examIds: readonly string[];
}

export interface SpecialtyDef {
  id: string;
  name: string;
  degree: 'MD' | 'MS';
  /** The shelf it stands on in the picker, and the other names a doctor may type for it. */
  group: SpecialtyGroup;
  names: readonly string[];
  textbook: string;
  /**
   * The minutes one pass through the specialty's notes is planned at, before its notes are published: the planner
   * uses the real notes' minutes once they add up to at least this (docs/domains/path.md).
   */
  plannedPassMinutes: number;
}

export interface ExamDef {
  id: string;
  name: string;
  /** The country it leads to: the exam list's groups. */
  country: string;
  calendar: ExamCalendar;
  /** Set when the exam body announces a date (D-21 is open: none are announced yet). */
  announcedDate: string | null;
  /**
   * A residency exit exam: a resident sits it in the final year, so year 1 aims one cycle later than year 2 or 3.
   * MD/MS run three years; the exam's usual month is the end of the batch's course.
   */
  residencyBatch?: boolean;
}

export const SEGMENTS: readonly SegmentDef[] = [
  { id: 'mbbs', title: 'MBBS student', subtitle: 'University exams and a strong base for PG', hasSpecialty: false, hasResidencyYear: false, examIds: ['mbbs-prof', 'neet-pg', 'usmle-step1'] },
  { id: 'pg', title: 'PG aspirant', subtitle: 'NEET PG, INI-CET, USMLE, PLAB or AMC', hasSpecialty: false, hasResidencyYear: false, examIds: ['neet-pg', 'ini-cet', 'usmle-step1', 'usmle-step2ck', 'plab1', 'amc-mcq'] },
  { id: 'resident', title: 'Resident', subtitle: 'Learn your specialty, exit exam, NEET SS', hasSpecialty: true, hasResidencyYear: true, examIds: ['exit-exam', 'neet-ss'] },
  { id: 'practice', title: 'Clinical practice', subtitle: 'Stay current, Step 3, PLAB 2, AMC', hasSpecialty: true, hasResidencyYear: false, examIds: ['usmle-step3', 'plab2', 'amc-clinical', 'neet-ss'] },
];

/**
 * The pilot specialties (ADR-0001 §2; Radiation Oncology added by ADR-0031; Anaesthesiology, Paediatrics and
 * Orthopaedics, the largest departments not yet covered, by ADR-0045). Textbooks are reasonable
 * defaults, set by Rx, until licensing confirms editions.
 */
export const SPECIALTIES: readonly SpecialtyDef[] = [
  { id: 'general-medicine', name: 'General Medicine', degree: 'MD', group: 'medical', names: ['Internal medicine', 'Gen Med'], textbook: "Harrison's 21e", plannedPassMinutes: 5100 },
  { id: 'general-surgery', name: 'General Surgery', degree: 'MS', group: 'surgical', names: ['Gen Surg'], textbook: 'Bailey & Love 28e', plannedPassMinutes: 5100 },
  { id: 'obgyn', name: 'Obstetrics & Gynaecology', degree: 'MS', group: 'surgical', names: ['OBG', 'OBGYN', 'Gynecology', 'Gynae'], textbook: 'Williams Obstetrics 26e', plannedPassMinutes: 5100 },
  { id: 'radiation-oncology', name: 'Radiation Oncology', degree: 'MD', group: 'medical', names: ['Radiotherapy', 'RT', 'Cancer'], textbook: 'Perez & Brady 8e', plannedPassMinutes: 5100 },
  { id: 'anaesthesiology', name: 'Anaesthesiology', degree: 'MD', group: 'medical', names: ['Anaesthesia', 'Anesthesiology', 'Anesthesia', 'Anaes'], textbook: 'Morgan & Mikhail 7e', plannedPassMinutes: 5100 },
  { id: 'paediatrics', name: 'Paediatrics', degree: 'MD', group: 'medical', names: ['Pediatrics', 'Paeds', 'Peds', 'Child health'], textbook: 'Nelson 22e', plannedPassMinutes: 5100 },
  { id: 'orthopaedics', name: 'Orthopaedics', degree: 'MS', group: 'surgical', names: ['Ortho', 'Orthopedics', 'Trauma and orthopaedics'], textbook: 'Apley & Solomon 10e', plannedPassMinutes: 5100 },
];

/** Stages without a specialty learn on the pilot subject: Medicine. */
export const PILOT_SPECIALTY_ID = 'general-medicine';

/** A specialty's name as a subject, for a sentence: "General Medicine" is "Medicine". The one place that rule lives. */
export const subjectName = (name: string): string => name.replace(/^General /, '');

/** Usual months, not announced dates (D-21 open). Rolling exams are booked any time. */
export const EXAMS: readonly ExamDef[] = [
  { id: 'mbbs-prof', name: 'MBBS university exam', country: 'India', calendar: { kind: 'months', months: [6, 12] }, announcedDate: null },
  { id: 'neet-pg', name: 'NEET PG', country: 'India', calendar: { kind: 'months', months: [8] }, announcedDate: null },
  { id: 'ini-cet', name: 'INI-CET', country: 'India', calendar: { kind: 'months', months: [5, 11] }, announcedDate: null },
  { id: 'neet-ss', name: 'NEET SS', country: 'India', calendar: { kind: 'months', months: [12] }, announcedDate: null },
  { id: 'exit-exam', name: 'Exit exam', country: 'India', calendar: { kind: 'months', months: [5] }, announcedDate: null, residencyBatch: true },
  { id: 'usmle-step1', name: 'USMLE Step 1', country: 'United States', calendar: { kind: 'rolling', leadMonths: 9 }, announcedDate: null },
  { id: 'usmle-step2ck', name: 'USMLE Step 2 CK', country: 'United States', calendar: { kind: 'rolling', leadMonths: 9 }, announcedDate: null },
  { id: 'usmle-step3', name: 'USMLE Step 3', country: 'United States', calendar: { kind: 'rolling', leadMonths: 6 }, announcedDate: null },
  { id: 'plab1', name: 'PLAB 1', country: 'United Kingdom', calendar: { kind: 'months', months: [2, 5, 8, 11] }, announcedDate: null },
  { id: 'plab2', name: 'PLAB 2', country: 'United Kingdom', calendar: { kind: 'rolling', leadMonths: 6 }, announcedDate: null },
  { id: 'amc-mcq', name: 'AMC MCQ', country: 'Australia', calendar: { kind: 'rolling', leadMonths: 6 }, announcedDate: null },
  { id: 'amc-clinical', name: 'AMC clinical', country: 'Australia', calendar: { kind: 'rolling', leadMonths: 9 }, announcedDate: null },
];
