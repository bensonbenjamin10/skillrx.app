/**
 * The notes that pass by behind the opening (ADR-0042). Titles and lines are from SkillRx's own notes; the three key
 * lines are the ones a reader marks. `figure` is what the page draws of itself.
 */
export interface ScenePage {
  title: string;
  lines: readonly [string, string, string];
  figure: 'fever' | 'beat' | 'murmur' | 'chart';
}

export const PAGES: readonly ScenePage[] = [
  { title: 'Fever of unknown origin', lines: ['The evanescent salmon-pink rash', 'comes with the fever and fades', 'as it falls.'], figure: 'fever' },
  { title: 'Infective endocarditis', lines: ['A new murmur with fever:', 'take blood cultures before', 'the first antibiotic.'], figure: 'beat' },
  { title: 'Aortic stenosis', lines: ['Slow-rising pulse, soft second', 'sound, and a murmur that', 'reaches the neck.'], figure: 'murmur' },
  { title: 'Diagnostic error', lines: ['A test changes your mind only', 'as far as its likelihood ratio', 'allows.'], figure: 'chart' },
];
