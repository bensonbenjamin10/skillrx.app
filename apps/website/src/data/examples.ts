import type { RxAnswer } from '@skillrx/contracts';

/**
 * The two stored examples. The plan is the hero's fallback while the public plan preview cannot be read; the answer is
 * the Ask Rx demo's first answer. Both are
 * real output, never hand-written (website content review, round 3, findings 1 and 2):
 *
 * - The plan is what the planner (services/core path/domain/preview.ts) gives a first-year Medicine resident reading
 *   15 minutes a night, seen on 13 Dec 2026. The card says "Example plan" while it is this stored copy.
 * - The answer is the one Rx gave on staging to "Still's or lymphoma: how do I tell?" about the selected line in Fever
 *   of unknown origin (admin try_ask_rx, 13 Dec 2026), word for word, without its mark numbers.
 */

export interface PlanView {
  /** "Resident · Medicine · 1st year · 15 min" */
  summary: string;
  headline: string; // "17 months"
  toExam: string; // "to your exit exam, usually May 2028"
  facts: ReadonlyArray<{ label: string; value: string }>;
  /** Null while nothing is live for the subject: the card then shows no Tonight and no Up next. */
  tonight: string | null;
  /** Tonight's note's length, for the slip's "Sig:" line; null when not known (the stored example). */
  tonightMinutes: number | null;
  /** The slip's corner: the stage, and the subject where the stage has one ("Resident · Medicine"). */
  label: string;
  upNext: ReadonlyArray<{ title: string; day: string }>;
  live: string; // "5 Medicine notes are live now. Your plan uses the full course."
}

export const EXAMPLE_PLAN: PlanView = {
  summary: 'Resident · Medicine · 1st year · 15 min',
  headline: '17 months',
  toExam: 'to your exit exam, usually May 2028',
  facts: [
    { label: 'Once through Medicine', value: 'by Nov 2027' },
    { label: 'First mock', value: 'Sun 3 Jan' },
  ],
  tonight: 'Fever of unknown origin',
  tonightMinutes: null,
  label: 'Resident · Medicine',
  upNext: [
    { title: 'Community-acquired pneumonia', day: 'Mon' },
    { title: 'Infective endocarditis', day: 'Tue' },
    { title: 'Acute kidney injury', day: 'Wed' },
  ],
  live: '5 Medicine notes are live now. Your plan uses the full course.',
};

export interface SampleNote {
  topicTitle: string;
  heading: string;
  /** The paragraph in three runs: before the selected line, the line itself, after it. */
  before: string;
  selected: { text: string; bold: string };
  after: string;
  trap: { title: string; text: string };
}

/** Section "The four causes" of Fever of unknown origin, block b-fuo-stills-detail, as published. */
export const SAMPLE_NOTE: SampleNote = {
  topicTitle: 'Fever of unknown origin',
  heading: 'The four causes',
  before:
    "In adult-onset Still's disease the fever spikes once or twice a day to 39 °C or more and falls back to normal between spikes. ",
  selected: {
    bold: 'evanescent salmon-pink rash',
    text: 'The evanescent salmon-pink rash on the trunk and limbs comes with the fever and fades as it falls',
  },
  after:
    ', so it is easy to miss on a morning round. Add arthralgia or arthritis, sore throat and a neutrophil leucocytosis. Ferritin is often in the thousands, and a low glycosylated ferritin fraction (below 20%) makes it more specific.',
  trap: {
    title: "Still's is a diagnosis of exclusion",
    text: "Very high ferritin is not unique to Still's: lymphoma, disseminated TB and haemophagocytic lymphohistiocytosis (HLH) do it too.",
  },
};

export const SAMPLE_QUESTION = "Still's or lymphoma: how do I tell?";

const cell = (text: string) => ({ text, mark: null });

export const SAMPLE_ANSWER: RxAnswer = {
  lead: 'Distinguish them by checking for lymph nodes, splenomegaly, and LDH, and by taking a biopsy of enlarged tissue before starting steroids.',
  parts: [
    {
      type: 'compare',
      columns: ["Adult-onset Still's disease", 'Lymphoma'],
      rows: [
        { label: 'Clinical clues', cells: [cell('Rash, arthritis, sore throat, and fever spikes'), cell('Nodes and splenomegaly')] },
        { label: 'Key laboratory clues', cells: [cell('Ferritin in the thousands and low glycosylated ferritin'), cell('Raised LDH')] },
        { label: 'Diagnostic approach', cells: [cell('Diagnosis of exclusion'), cell('Biopsy of enlarged tissue')] },
      ],
    },
    {
      type: 'text',
      text: 'Steroid trials should not be used to differentiate them, as steroids can disrupt lymphoma biopsies without confirming a diagnosis.',
    },
  ],
  marks: [],
  sources: [{ topic: { slug: 'fever-of-unknown-origin', title: 'Fever of unknown origin' }, label: 'The four causes', block: 'h-fuo-causes' }],
  askNext: ['What is the NETG rule?', 'When to order PET-CT?'],
};
