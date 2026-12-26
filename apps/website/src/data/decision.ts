/** "Classic FUO: what to do next", the decision path in Fever of unknown origin, word for word (block b-fuo-algorithm). */
export interface DecisionNode {
  id: string;
  text: string;
  branches: ReadonlyArray<{ label: string; to?: string; outcome?: string }>;
}

export const DECISION: readonly DecisionNode[] = [
  {
    id: 'n-criteria',
    text: 'Fever above 38.3 °C on two or more occasions, illness of 3 weeks or more, not immunocompromised?',
    branches: [
      { label: 'Yes', to: 'n-first-line' },
      {
        label: 'No',
        outcome: "Not classic FUO. If neutropenic, HIV-positive or in hospital, follow that category’s pathway (neutropenic fever is an emergency).",
      },
    ],
  },
  {
    id: 'n-first-line',
    text: 'First-line tests complete (including 3 blood cultures, chest X-ray, abdominal ultrasound, a TB test) and still no diagnosis?',
    branches: [{ label: 'Yes', to: 'n-clue' }, { label: 'No', outcome: 'Finish the first-line set and treat what it finds.' }],
  },
  {
    id: 'n-clue',
    text: 'After a repeat history and examination, is there a potentially diagnostic clue?',
    branches: [{ label: 'Yes', outcome: 'Chase the clue with targeted tests and biopsy. No shotgun panels.' }, { label: 'No', to: 'n-stable' }],
  },
  { id: 'n-stable', text: 'Is the patient stable?', branches: [{ label: 'Stable', to: 'n-markers' }, { label: 'Deteriorating', to: 'n-empirical' }] },
  {
    id: 'n-markers',
    text: 'Off antibiotics and steroids (stop them if possible and re-culture), still no clue. ESR or CRP raised?',
    branches: [
      { label: 'Raised', to: 'n-pet' },
      { label: 'Normal', outcome: 'PET-CT yield is low. Consider factitious fever or normal temperature variation; observe and re-evaluate.' },
    ],
  },
  {
    id: 'n-pet',
    text: 'FDG-PET/CT: an abnormal focus?',
    branches: [
      { label: 'Yes', outcome: 'Biopsy the most accessible abnormal site.' },
      {
        label: 'No',
        outcome: 'Bone marrow biopsy if cytopenias; temporal artery biopsy if over 50 with high ESR. Otherwise watchful waiting with regular review: undiagnosed FUO usually has a good prognosis.',
      },
    ],
  },
  {
    id: 'n-empirical',
    text: 'Which picture is it?',
    branches: [
      { label: 'Suspected miliary or disseminated TB', outcome: 'Send samples for NAAT and culture, then start anti-TB treatment.' },
      { label: 'Suspected culture-negative endocarditis', outcome: 'Repeat cultures, then empirical endocarditis treatment.' },
      { label: 'Over 50, suspected GCA with visual symptoms', outcome: 'Start glucocorticoids now to save sight; biopsy within days.' },
      {
        label: 'None of these',
        outcome: 'If in septic shock or neutropenic, cultures then broad-spectrum antibiotics at once. Otherwise avoid blind antibiotics and steroids; hasten PET-CT and tissue diagnosis.',
      },
    ],
  },
];
