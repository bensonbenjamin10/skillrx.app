import type { RxAnswer } from '@skillrx/contracts';

/**
 * A real answer of Rx's, never hand-written: the one it gave on staging to this question about a line in Fever of unknown
 * origin (admin try_ask_rx, 13 Dec 2026), word for word, without its mark numbers.
 */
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
