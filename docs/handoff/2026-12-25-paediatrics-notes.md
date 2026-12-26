# Paediatrics notes: status, 26 Dec 2026

- **What:** notes for Nelson Textbook of Pediatrics 22e (`content/paediatrics`), written without the book, on Benson's request of
  25 Dec 2026 to do the departments with the most seats next. The coordinator chose the book; Benson may change it.
- **Done:** the contents file (33 parts, 63 sections, 770 chapters, from the publisher's page) and wave 1, 8 notes over 19 chapters.
  Each was built, then reviewed and source-checked by a different agent.
- **Second set, 26 Dec 2026 IST:** 30 more notes (newborn, growth and nutrition, chest and heart, infections), written by ten agents and reviewed by ten others.
  With the first 8 that is 38 notes over 157 of the 770 chapters. Unconfirmed facts for these 30 are in each note's `.media.md`, under Reviewer.
  Benson chose on 26 Dec 2026 to have the other 91 written too.
- **All 129 notes** are written, each reviewed by a different agent, and merged (PRs 292, 297, 308, 311, 312, 315).
- **Plan:** 129 notes in 10 waves cover all 770 chapters. Plan, brief, dose sheet and tools are in the project's shared files,
  `content/chapter-maps/paediatrics-run/` (`PLAN.md`, `WRITER.md`, `REVIEWER.md`, `BRIEF.md`, `DOSES.md`, `build.py`).
- **On staging (26 Dec 2026, finished 10:33 IST), on Benson's choice "By SQL, then load all 129 as drafts":** the book (`pagesVerified: false`), its 33 parts, 63 sections
  and 770 chapters by SQL (one transaction, checked against the reviewed file, one audit row, trace id `sql-contents-import-20261226-np22`), and
  all 129 notes as drafts. Production was not touched.
- **Nothing is live. Next:** Benson reads the notes and publishes (`publish_topics`, up to 50 a card, so three cards).
- **To correct a note** (merge the correction first): while its draft is open, use `replace_topic_draft` with the whole document. Once it is
  published, redeploy `core`, then use `load_topic_drafts` with its slug; that tool never overwrites an open draft.

## Facts still not confirmed against a source (doses first)

- Seizures: aciclovir 10 to 15 mg/kg as the other dose.
- Shock: ice for 15 seconds in SVT.
- Diarrhoea: maximum doses of cefixime, ceftriaxone and metronidazole.
- Fluids: potassium in stomach-loss replacement;
  12% more fluid for each degree of fever; ceiling of 2,400 mL a day.
- Malnutrition: halving the feed in refeeding syndrome; furosemide for feed-related heart failure; no undiluted F-100 under 6 months.
- Newborn: mask, blade and tube sizes; suction pressure; pressure limit of 40 cmH2O; lower limit of tracheal adrenaline.
- Jaundice: late anaemia plan; exchange in 5 mL/kg portions; repeat G6PD at 3 months.
- Vaccines: 3 months after immunoglobulin; MR and varicella in HIV with
  a CD4 share below 15%; 2 weeks before splenectomy.

### From the last 91 notes (doses and limits first; every note's full list is in its `.media.md`)

- Heart and pressure: flecainide 300 mg/day, bosentan 125 mg, amlodipine 5 mg under 6 years.
- Infection: DEC 300 mg/day; griseofulvin 6 to 8 weeks; leprosy reaction prednisolone 40 mg; Legionella azithromycin has no child maximum; full 2019 rabies and 2026 surveillance texts did not open.
- Gut and liver: ISPGHAN 2024 liver failure text not opened; ceftriaxone in variceal bleeding; cholestyramine 8 g; rifampicin 600 mg for itch.
- Kidney: prednisolone 60 mg in anti-factor H disease; amiloride and indomethacin ceilings in mg.
- Blood and cancer: prednisolone 60 mg in immune haemolysis; no maximum doses found for the LCH and HLH drugs.
- Immune, joints, diabetes: prednisolone 40 mg in urticaria; adrenaline auto-injector supply in India; ISPAD 2026 ketoacidosis text read as an abstract only.
- Hormones and metabolism: newborn methimazole 0.2 mg/kg/day; allopurinol 300 mg in GSD I; ammonia normals by age.
- Brain and nerve: promethazine 0.5 mg/kg; children's wording of brain-death Form 10.
- Skin, bone, eye: dapsone 100 mg; PHACE starting dose of propranolol; atenolol 100 mg in Marfan syndrome (a trial allowed 250 mg).
- Emergency: two rescue breaths in drowning (Europe asks for five; both are given); lipid emulsion 100 mL; prazosin 0.5 mg, neostigmine 1.5 mg and atropine 0.6 mg are adult doses used as the ceiling.
- Teenagers and law: the WHO 2025 contraceptive table was read through the US version; the Supreme Court had given no ruling on genital cutting that we could find; the 2026 judgment on life support gives no rule for under-18s.
- Community and laboratory: several laboratory normals; anthrax doses.

## Settled on 26 Dec 2026

Phenytoin limit 1,500 mg, KCl at most 0.5 mmol/kg an hour, hydrocortisone in shock, ceftriaxone limit 4 g a day, hepatitis B immunoglobulin
0.5 mL, and live vaccines 4 weeks after high-dose steroid. Sources are in each `.media.md`.

## Second set: unconfirmed doses and limits to read first

- Amikacin for newborn sepsis, 15 mg/kg a day (an Australasian formulary gives 12 mg/kg at term; NCDC 2025 text would not open). CSF protein 150 and glucose
  30 mg/dL lines. Dopamine and dobutamine 5 to 10 mcg/kg/min.
- Limits taken from adult doses: paracetamol 1 g, amoxicillin 1 g, linezolid 600 mg, meropenem 1 g, furosemide 40 mg, enalapril 20 mg a day, digoxin 250 mcg a day,
  aspirin 4 g a day.
- Mannitol 0.5 g/kg. Magnesium over 30 minutes in tetanus. Plasma 10 to 15 mL/kg for a vitamin K bleed. Folinic acid tail in toxoplasmosis.
- Whether NACO now supplies dolutegravir 10 mg for children under 20 kg: the note says to ask the ART centre.

## Medicine and obstetrics notes our reviewers think need a look (not edited)

- `tb-treatment-prevention`: says NTEP uses 3HR under 15 years; the 2022 guideline does not list it.
- `hiv-diagnosis-monitoring`: last infant test is 3 months after breastfeeding ends (NACO 2024). `hiv-prevention`: mixed feeding on treatment is low risk.
- Tetanus: WHO magnesium 75 mg/kg against 40 mg/kg in the medicine note.
- Newborn glucose: intravenous dextrose below 20 mg/dL (ICMR) against below 25 in the obstetrics note.

## Where good sources differ

- Phenytoin limit: 1,500 mg in the note; Canada uses 1,000 mg and one review 2,000 mg.
- Potassium drip: 0.5 mmol/kg an hour at most in the note; Melbourne uses 0.4 in intensive care and 0.2 on a ward.

- Oral amoxicillin in malnutrition: the note gives 40 to 45 mg/kg twice a day; F-IMNCI and IAP give 15 mg/kg three times a day.
- Zinc in diarrhoea: India 20 mg a day; WHO 2024 suggests 5 mg. The note teaches the Indian dose and explains the other.
- Oxygen under 32 weeks at birth: IAP 2022 21 to 30%; AHA 2025 accepts 30 to 100%. The note gives both.
