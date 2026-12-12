import type { OptionKey, Question, Span } from '@skillrx/contracts';

export type TabId = 'pick' | 'right' | 'cue' | 'options' | 'refs';

export interface Tab {
  id: TabId;
  label: string;
}

/**
 * The explanation's tabs (canon 07 part 2), in Medico's order. "Why your pick felt right" only after a wrong pick;
 * References only when there are some. The same five short labels on the phone sheet and in the side panel (round 2,
 * A16), so a tab is never clipped and never renamed by the window's size.
 */
export function tabsFor(q: Question, correct: boolean): Tab[] {
  const right = q.correct;
  const tabs: Tab[] = [];
  if (!correct) tabs.push({ id: 'pick', label: 'Your pick' });
  tabs.push({ id: 'right', label: `Why ${right}` });
  tabs.push({ id: 'cue', label: 'Clue' });
  tabs.push({ id: 'options', label: 'Options' });
  if (q.explanation.references.length) tabs.push({ id: 'refs', label: 'Refs' });
  return tabs;
}

/** What a tab says, as paragraphs of rich text. */
export function tabBody(q: Question, tab: TabId, chosen: OptionKey): Span[][] {
  const e = q.explanation;
  switch (tab) {
    case 'pick':
      return [e.whyYourPickFeltRight[chosen] ?? []];
    case 'right':
      return [e.whyRight];
    case 'cue':
      return e.memoryCues;
    case 'options':
      return q.options.map((o) => [{ text: `${o.key}. `, bold: true as const }, ...(e.allOptions[o.key] ?? [])]);
    case 'refs':
      return e.references.map((r) => [{ text: r.page ? `${r.source}, p. ${r.page}` : r.source }]);
  }
}
