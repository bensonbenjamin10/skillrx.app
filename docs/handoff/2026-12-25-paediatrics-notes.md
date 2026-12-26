# Paediatrics notes: status, 25 Dec 2026

- **What:** notes for Nelson Textbook of Pediatrics 22e (`content/paediatrics`), written without the book, on Benson's request of
  25 Dec 2026 to do the departments with the most seats next. The coordinator chose the book; Benson may change it.
- **Done:** the contents file (33 parts, 63 sections, 770 chapters, from the publisher's page) and wave 1, 8 notes over 19 chapters.
  Each was built, then reviewed and source-checked by a different agent.
- **Second set, 26 Dec 2026 IST:** 30 more notes (newborn, growth and nutrition, chest and heart, infections), written by ten agents and reviewed by ten others.
  With the first 8 that is 38 notes over 157 of the 770 chapters. Unconfirmed facts for these 30 are in each note's `.media.md`, under Reviewer.
  Benson chose on 26 Dec 2026 to have the other 91 written too.
- **Plan:** 129 notes in 10 waves cover all 770 chapters. Plan, brief, dose sheet and tools are in the project's shared files,
  `content/chapter-maps/paediatrics-run/` (`PLAN.md`, `BRIEF.md`, `DOSES.md`, `build.py`).
- **Before the notes can be loaded:** the Paediatrics specialty (R1-299, PR 291) must be merged and deployed. Then the book is
  created with `pagesVerified: false`, and Benson presses the contents import on SkillRx's own card.
- **Nothing is loaded or live.** Benson reads the notes and publishes.

<!-- run-state -->
## Where the run stands (updated with each save)

- Reviewed: 47 of 129.
- Written, review still to do (12): respfail-ards-oxygen, hf-myocarditis-cardiomyopathy, arrhythmia-svt-syncope, htn-child, fever-without-focus-fuo, polio-afp-rabies, rickettsia-scrub-typhus, worms-filaria-hydatid, staph-strep-skin-bone, antibiotics-stewardship, bact-other-dysentery-cholera, bact-rare.
- Still to write (70): spiro-atypical, virus-herpes-ebv, fungal-child, travel-pandemic, chronic-diarrhoea-coeliac-malabsorption, ger-vomiting-pain-constipation, surgabdo-pyloric-intussusception-appendix, ibd-gi-bleed-pancreatitis, hepatitis-alf, cholestasis-biliary-atresia-metabolic-liver, portal-htn-ascites-transplant, nephrotic, gn-haematuria-iga-hsp, aki-ckd-hus, uti-vur-puv, tubular-rta-ndi, urol-genital-child, oral-dental, oeso-rest, ida-nutritional-anaemia, thal-sickle, haemolysis-g6pd-spherocytosis, bleeding-itp-haemophilia, marrow-failure, transfusion-spleen-nodes, thrombosis, leukaemia-all-aml, lymphoma-histiocytosis, solid-wilms-neuroblastoma-rb, cnstum-child, pid-immune-deficiency, hsct, allergy-anaphylaxis-food-urticaria, jia-sle-jdm, kawasaki-vasculitis, t1dm-dka, hypothyroid-thyroid, cah-dsd-adrenal, puberty-precocious-delayed, di-pituitary-calcium, iem-approach-aminoacid, iem-storage-gsd-mps, genetics-basics-dysmorphology, neuro-cp-motor-delay, cns-malform-hydrocephalus-ntd, raisedicp-headache-stroke, neurocut-movement-demyel, floppy-dmd-sma-gbs, eye-child, eye-rop-orbit-injury, ear-hearing, skin-newborn-birthmarks, skin-common, skin-appendages, ortho-hip-foot-spine, ortho-fracture-sport, dysplasia-oi-marfan, rehab-disability, poison-child, envenom-bites, trauma-burn-drown-cold, sedation-pain-anaesthesia, emergency-systems, bruesids, lung-rest, adol-health-contraception-sti, gynae-child, community-screening-health, palliative-integrative, environment-disaster-lab.
- To carry on: read `WRITER.md`, `REVIEWER.md`, `BRIEF.md`, `DOSES.md` and `PLAN.md` in the shared folder `content/chapter-maps/paediatrics-run/`. Give a writer
  agent three notes, then a different agent the review. Save to the branch after each group; open a pull request when a batch is reviewed.
<!-- /run-state -->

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
