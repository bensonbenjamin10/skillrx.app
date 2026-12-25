import type { UpdateDocument } from '@skillrx/contracts';

/** A small update and the original it rests on, for tests. */
export const ORIGINAL_URL = 'https://example.org/fluids.pdf';
export const ORIGINAL = `Guideline on fluids. In adults with suspected sepsis, smaller and more frequent volumes of fluid (e.g. 250 mL) are
appropriate. This guideline did not address children. Avoid MAP below 60 mmHg. Treatment was given within the first 48 hours. `.repeat(3);

export const updateDoc = (slug: string, change: Partial<UpdateDocument> = {}): UpdateDocument => ({
  schemaVersion: 1,
  slug,
  kind: 'guideline',
  india: false,
  specialties: ['general-medicine'],
  title: 'Give fluid in small amounts and look again after each',
  summary: 'A new guideline asks for small, repeated amounts of fluid in adults with suspected sepsis.',
  change: 'Give about 250 mL, look at the patient again, and only then give more.',
  source: { name: 'WHO', title: 'Guideline on fluids', url: 'https://example.org/fluids', publishedOn: '2026-12-11' },
  hero: { w: 340, h: 190, ground: 'tealTint', alt: 'Drawing: a drip', layers: [{ id: 'bag', shapes: [{ kind: 'rect', x: 60, y: 20, w: 46, h: 66, r: 10, fill: 'paper', stroke: 'teal', width: 3 }] }] },
  blocks: [
    { type: 'para', id: 'b1', text: 'The guideline is for adults with suspected sepsis. It does not cover children.' },
    { type: 'heading', id: 'b2', text: 'How much fluid' },
    { type: 'para', id: 'b3', text: 'Give 250 mL at a time.' },
    {
      type: 'animation',
      id: 'b4',
      scene: { w: 340, h: 190, ground: 'tealWash', alt: 'Drawing: a drip', layers: [{ id: 'level', shapes: [{ kind: 'rect', x: 60, y: 20, w: 46, h: 66, fill: 'tealSoft' }] }] },
      steps: [
        { title: 'Give a small amount', line: 'About 250 mL.', at: [] },
        { title: 'Look again', line: 'Check the patient before more.', at: [{ layer: 'level', dy: 20 }] },
      ],
    },
  ],
  notes: [],
  claims: [
    { id: 'c1', text: 'About 250 mL at a time', quote: 'smaller and more frequent volumes of fluid (e.g. 250 mL) are appropriate', url: ORIGINAL_URL, sourceName: 'WHO' },
    { id: 'c2', text: 'Does not cover children', quote: 'This guideline did not address children', url: ORIGINAL_URL, sourceName: 'WHO' },
  ],
  ...change,
});
