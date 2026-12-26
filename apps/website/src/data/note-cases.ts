/**
 * The hero’s four notes: a passage and the question asked at it, copied word for word from notes that are live
 * (`note-cases.test.ts` checks each against its file in content/). The minutes are a resident's.
 */
export interface Run {
  text: string;
  bold?: boolean;
}
export interface NoteCase {
  /** The note’s slug. */
  note: string;
  tab: string;
  title: string;
  minutes: number;
  heading: string;
  text: readonly Run[];
  /** The passage carries the fever chart. */
  chart?: boolean;
  question: {
    stem: string;
    options: ReadonlyArray<{ key: string; text: string }>;
    correct: string;
    /** Why each wrong answer is tempting. */
    feltRight: Readonly<Record<string, string>>;
    why: readonly Run[];
    cue: string;
  };
}

export const NOTE_CASES: readonly NoteCase[] = [
  {
    note: 'fever-of-unknown-origin',
    tab: 'Medicine',
    title: 'Fever of unknown origin',
    minutes: 12,
    heading: 'What counts as FUO',
    text: [
      { text: 'Classic FUO is ' },
      { text: 'fever above 38.3 °C on at least two occasions, an illness lasting 3 weeks or more', bold: true },
      {
        text: ', in a patient who is not known to be immunocompromised, with no diagnosis after a careful history, examination and a fixed set of first-line tests. The modern definition counts the ',
      },
      { text: 'quality' },
      { text: " of the work-up, not the days spent in hospital: the old rule of 'one week in hospital' is gone." },
    ],
    chart: true,
    question: {
      stem: 'How long must a fever last before it counts as classic FUO?',
      options: [{ key: 'A', text: '1 week' }, { key: 'B', text: '2 weeks' }, { key: 'C', text: '3 weeks' }, { key: 'D', text: '6 weeks' }],
      correct: 'C',
      feltRight: {
        A: 'One week is from the old definition, but it was one week of investigation in hospital, not one week of fever.',
        B: 'Two weeks feels long enough for most viral fevers to settle, and many common fevers do resolve by then, which is exactly why the bar is set higher.',
        D: "Six weeks sounds like the 'prolonged' of HIV-associated FUO, but that category uses 4 weeks as an outpatient, and classic FUO uses 3.",
      },
      why: [
        {
          text: 'Classic FUO needs an illness of 3 weeks or more, with fever above 38.3 °C on at least two occasions and no diagnosis after a defined first-line work-up. Three weeks lets self-limiting viral illnesses declare themselves.',
        },
      ],
      cue: '38.3 for 3: three weeks, 38.3 degrees.',
    },
  },
  {
    note: 'intobst-volvulus-ileus',
    tab: 'Surgery',
    title: 'Bowel obstruction',
    minutes: 31,
    heading: 'Where people go wrong: the groin under the sheet',
    text: [
      { text: 'An old woman with vomiting and "no scars" may have a ' },
      { text: 'femoral hernia', bold: true },
      {
        text: " the size of a grape. Look at both groins, the umbilicus and every scar, and do a rectal examination, in every obstructed patient. In a Richter’s hernia only part of the wall is caught: the bowel can die while the patient still passes flatus.",
      },
    ],
    question: {
      stem: 'An 82-year-old thin woman has vomited for 2 days. She has never had surgery. The abdomen is distended. The admitting note says "no hernia", but the groins were not exposed. Which finding are you most likely to discover?',
      options: [
        { key: 'A', text: 'Paraumbilical hernia' },
        { key: 'B', text: 'Direct inguinal hernia' },
        { key: 'C', text: 'Femoral hernia' },
        { key: 'D', text: 'Obturator hernia' },
      ],
      correct: 'C',
      feltRight: {
        A: 'It is common and can block. It would have been seen with the abdomen uncovered.',
        B: 'The commonest groin swelling in old age. It has a wide neck and rarely strangulates.',
        D: 'It fits a thin old woman, and it is a good thought. It is far rarer, and pain runs down the inner thigh.',
      },
      why: [
        { text: 'A thin elderly woman with small bowel obstruction and no scars has a ' },
        { text: 'femoral hernia', bold: true },
        { text: ' until the groins have been seen and felt. Its neck is narrow, so the bowel strangulates early.' },
      ],
      cue: 'No scar? Look at the groin.',
    },
  },
  {
    note: 'pph-causes-prevention-treatment',
    tab: 'Obs and gynae',
    title: 'Postpartum haemorrhage',
    minutes: 27,
    heading: 'Recognising it: definition, causes and risk',
    text: [
      {
        text: 'Primary postpartum haemorrhage (PPH) is heavy bleeding in the first 24 hours after birth; secondary PPH runs from 24 hours to 12 weeks. The trigger to act has moved earlier. For vaginal birth, the 2025 WHO, FIGO and ICM guideline treats as soon as ',
      },
      { text: 'measured loss reaches 300 mL with any abnormal vital sign, or 500 mL whatever the signs', bold: true },
      {
        text: ', whichever comes first. Abnormal means a pulse above 100, a shock index (pulse divided by systolic pressure) above 1, a systolic below 100 or a diastolic below 60 mmHg. The old rule waited for 500 mL, usually guessed by eye.',
      },
    ],
    question: {
      stem: 'Thirty minutes after a vaginal birth the calibrated drape holds 340 mL. Pulse 108, BP 106/70, uterus moderately firm. What is the right step under the 2025 WHO, FIGO and ICM guideline?',
      options: [
        { key: 'A', text: 'Record it as normal loss and recheck in an hour' },
        { key: 'B', text: 'Start the treatment bundle when the drape reaches 500 mL' },
        { key: 'C', text: 'Diagnose PPH and start the treatment bundle now' },
        { key: 'D', text: 'Send clotting tests and treat if they are abnormal' },
      ],
      correct: 'C',
      feltRight: {
        A: 'Under 500 mL was normal for decades, and her pressure is fine.',
        B: '500 mL is the number everyone learned, and it is still one of the two triggers.',
        D: 'Tests feel careful, but they take longer than she can afford and do not define PPH.',
      },
      why: [
        { text: 'At ' },
        { text: '300 mL or more with any abnormal vital sign', bold: true },
        { text: ' treatment starts. Her pulse is above 100. The lower trigger finds women on the way to a severe bleed while simple treatment still works.' },
      ],
      cue: '300 with a sign, 500 without.',
    },
  },
  {
    note: 'mscc-emergency-management',
    tab: 'Radiation oncology',
    title: 'Metastatic spinal cord compression',
    minutes: 40,
    heading: 'Where people go wrong: trusting the pain level or a CT',
    text: [
      {
        text: 'A patient with breast cancer and new mid-back pain has a lumbar CT that is clear. That rules out nothing. The pain level misleads, a second level is often silent, and CT misses soft-tissue epidural disease. ',
      },
      { text: 'Whole-spine MRI', bold: true },
      { text: ' is the only adequate test; a normal neurological examination does not lower its urgency, it raises the value of acting now.' },
    ],
    question: {
      stem: 'A 56-year-old with prostate cancer on hormone therapy has 3 weeks of mid-thoracic back pain that wakes him at night and is worse on coughing. Power and sensation are normal. What is the right next step?',
      options: [
        { key: 'A', text: 'Plain X-ray of the thoracic spine, and MRI if it shows collapse' },
        { key: 'B', text: 'Whole-spine MRI within a week, sooner if any neurological symptom appears' },
        { key: 'C', text: 'Bone scan to count the metastases' },
        { key: 'D', text: 'Increase analgesia and review in a month' },
      ],
      correct: 'B',
      feltRight: {
        A: 'X-rays are easy to get, but they miss epidural tumour and much early bone disease.',
        C: 'A bone scan shows where the bone metastases are, but not the canal.',
        D: 'With normal neurology it feels non-urgent, but this pain pattern is the warning stage.',
      },
      why: [
        {
          text: 'Night pain, cough pain and thoracic site in a man with known bone-seeking cancer suggest spinal metastasis with possible early epidural disease. NICE NG234 asks for ',
        },
        { text: 'whole-spine MRI within a week', bold: true },
        { text: ' for such pain without neurology, and ' },
        { text: 'within 24 hours', bold: true },
        { text: ' once neurological symptoms or signs appear. Treating at this stage is what keeps people walking.' },
      ],
      cue: 'Pain first, MRI fast: do not wait for weakness.',
    },
  },
];
