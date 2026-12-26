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
  **Dose corrections loaded 26 Dec, 12:36 IST:** the 10 notes changed by PR 319 replaced their old drafts (now draft v2), on Benson's choice "Yes, swap all 10". Still 129 drafts, 0 live.
  **Morphine corrections loaded 26 Dec, 14:32 IST:** the 5 notes changed by PR 331 replaced their old drafts the same way. Still 129 drafts, 0 live.
- **Nothing is live. Next:** Benson reads the notes and publishes (`publish_topics`, up to 50 a card, so three cards).
- **To correct a note** (merge the correction first): while its draft is open, use `replace_topic_draft` with the whole document. Once it is
  published, redeploy `core`, then use `load_topic_drafts` with its slug; that tool never overwrites an open draft.
  For several notes: once `core` runs the merged build, `discard_topic_draft` for each, then `load_topic_drafts` with their slugs. Match the content hashes before and after.

## Dose check, 26 Dec 2026 (Benson: "research the doses and confirm it from standard sources")

- Read: the Dutch national children's formulary (Kinderformularium), Perth Children's Hospital monographs, Royal Children's Hospital Melbourne, US product labels,
  CDC, NICE, Resuscitation Council UK 2025, the Government of India snake bite guideline and the national leprosy guideline. BNF for Children and the New Zealand
  formulary are closed to readers here. Each note's `.media.md` names its source under "Dose check".
- **Changed:** F-100 under 6 months (WHO 2023); first breaths in drowning; diazepam 40 mg a day in spasticity; indomethacin 150 mg a day and amiloride 10 mg a day;
  first naloxone dose at most 0.4 mg (two notes). From the review: morphine in sickle pain (first dose at most 5 mg, and a stated repeat dose); linezolid 12-hourly from
  12 years; amikacin gaps in preterm babies to day 14; aciclovir 20 mg/kg named first in the febrile status question. Differences left as they are, with both figures in the
  media file: griseofulvin 20 to 25 mg/kg (Perth and Dutch 10 to 20), newborn glucagon 300 microgram/kg (Sydney 200), enalapril to 0.5 mg/kg (Dutch 0.3 in heart failure).

- **Children's IV morphine lowered on Benson's yes (26 Dec):** over 1 year, 25 to 50 microgram/kg, at most 2 mg a dose, in sedation, GI bleed and pancreatitis, fractures,
  surgical abdomen, and trauma and burns. **For Benson to check:** sickle pain and tet spells stay at 0.1 mg/kg.
  Babies of 1 to 12 months: 10 to 25 microgram/kg in the sedation note (was 50), also on Benson's yes, same as the Anaesthesiology note.

## Still not confirmed after the dose check

- **Our own cautious ceilings; no source prints a child limit:** prednisolone 60 mg in immune haemolysis and anti-factor H disease, and 40 mg in urticaria and serum sickness;
  prazosin 0.5 mg; neostigmine 1.5 mg and atropine 0.6 mg (Indian adult doses, for snake bite); propranolol 40 mg a dose in thyroid disease; aspirin 4 g a day in rheumatic fever;
  ibuprofen 600 mg in pericarditis; acetazolamide 1 g in periodic paralysis; DEC 300 mg a day; dapsone 100 mg.
- **No limit in mg found, and none stated:** vinblastine, prednisolone, dexamethasone and etoposide in LCH and HLH; trihexyphenidyl.
- **Weak source:** WHO 2025 contraceptive age table (read through the US version); dexamethasone for swelling round a brain tumour (one UK series; the Dutch formulary gives far more in acute brain swelling).
- **Text not open to us:** ISPAD 2026 ketoacidosis (subscribers only; abstract fits), ISPGHAN 2024 liver failure (subscribers only), the 2019 rabies guideline, the 2026 surveillance guideline.
- **Not found in print:** halving the feed and furosemide 1 mg/kg in refeeding; 30-minute magnesium load in tetanus; 12% more fluid for each degree of fever; mannitol 0.5 g/kg
  as the upper figure in dengue and encephalitis; plasma 10 to 15 mL/kg in vitamin K bleeding; folinic acid for 1 week after toxoplasmosis treatment; 5 mL/kg exchange portions,
  late anaemia plan and G6PD repeat in jaundice; tracheal adrenaline lower limit; vaccine gaps (3 months after immunoglobulin, CD4 below 15%, 2 weeks before splenectomy).
- **India supply and law:** dolutegravir 10 mg under 20 kg; adrenaline auto-injectors; children's wording of brain-death Form 10; no Supreme Court ruling on genital cutting that we could find.
- **Not doses, not searched again:** laboratory normals, ammonia by age, CSF cut-offs and the teaching points listed UNCHECKED in each `.media.md`.

## Settled on 26 Dec 2026

Phenytoin limit 1,500 mg, KCl at most 0.5 mmol/kg an hour, hydrocortisone in shock, ceftriaxone limit 4 g a day, hepatitis B immunoglobulin
0.5 mL, and live vaccines 4 weeks after high-dose steroid. Sources are in each `.media.md`.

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
