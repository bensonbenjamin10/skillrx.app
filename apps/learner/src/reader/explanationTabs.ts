import type { OptionKey, Question, Span } from '@skillrx/contracts';

export type TabId = 'pick' | 'right' | 'cue' | 'options' | 'refs';

export interface Tab {
  id: TabId;
  label: string;
}

/**
 * The explanation's tabs (canon 07 part 2), in Medico's order. "Why your pick felt right" only after a wrong pick;
 * References only when there are some. Short labels on the phone sheet (board "Explain"), long in the side panel.
 */
export function tabsFor(q: Question, chosen: OptionKey, correct: boolean, short: boolean): Tab[] {
  const right = q.correct;
  const tabs: Tab[] = [];
  if (!correct) tabs.push({ id: 'pick', label: short ? 'Your pick' : `Why ${chosen} felt right` });
  tabs.push({ id: 'right', label: `Why ${right}` });
  tabs.push({ id: 'cue', label: short ? 'Clue' : 'Memory clue' });
  tabs.push({ id: 'options', label: short ? 'Options' : 'All options' });
  if (q.explanation.references.length) tabs.push({ id: 'refs', label: short ? 'Refs' : 'References' });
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
