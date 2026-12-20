# Media plan: ards-definition (topic 1 of 2, Harrison's 21e ch. 301: acute respiratory distress syndrome)

One line per level-1 section: what media it has, or none and why. 2 pictures placed. No active lesson (the chapter's
one lesson is in ards-management, where the ventilator decisions teach best by doing).

- `h-ardsd-what`: none. Causes and epidemiology are a table and short prose; no picture would teach more.
- `h-ardsd-def`: one picture. `b-ardsd-cxr-image` after `b-ardsd-imaging`: real day 1 and day 7 chest films of ARDS
  after aspiration (diffuse bilateral air-space opacities with a normal heart, then near-clearing). Why: recognising
  the bilateral pattern on a film is a visual skill exams test.
- `h-ardsd-path`: one picture. `b-ardsd-dad-image` after `b-ardsd-exud`: H&E micrographs of diffuse alveolar damage
  (hyaline membranes; proliferative phase). Why: hyaline membranes are recognised by sight and are a classic
  pathology viva and MCQ image.
- `h-ardsd-dx`: none. Mimics and tropical causes are comparison tables; an eschar photo belongs to the scrub typhus note.

Cross-references: cardiogenic vs non-cardiogenic oedema in cshock-pulmonary-oedema (named in `b-ardsd-wedge-trap`);
ventilation, prone, steroids and ECMO in ards-management.

## Pictures to import

| Library id | S3 file URL | Title | Credit | sha256 |
|---|---|---|---|---|
| ards-aspiration-cxr-day1-day7 | https://pmc-oa-opendata.s3.amazonaws.com/PMC12928926.1/medi-105-e47816-g001.jpg | Sequential chest radiographs in aspiration pneumonitis with ARDS, day 1 and day 7 (Figure 1) | Radiographs: Medicine (Baltimore) 2026;105(8):e47816, CC BY 4.0, via PMC | 56cd8fdd3e1dc47e41d3bebdc2fba05ebd38a10bb2addea9f821cb0a020ece63 |
| dad-hyaline-membranes-proliferative-he | https://pmc-oa-opendata.s3.amazonaws.com/PMC11943367.1/jcm-14-01871-g003.jpg | Diffuse alveolar damage: hyaline membranes and proliferative phase (Figure 3) | Micrograph: J Clin Med 2025;14(6):1871, CC BY 4.0, via PMC | 476fcff210a08db953612114e6fad71c50be5421ed07baf178a62e17c2554bd6 |

Both licences checked in the PMC open-data JSON (`license_code` "CC BY"). Sizes 800 x 380 and 715 x 527. Neither shows
a face or a brand. The films are from a postpartum aspiration case; the micrograph is from a post-transplant case
(bile and light-chain deposits are not visible in this figure). Neither sha256 was already used in content/medicine.

## Verify

1. 2023 global definition (Matthay, AJRCCM 2024): non-intubated P/F 300 or less or S/F 315 or less on HFNO 30 L/min
   or more or NIV/CPAP 5 cmH2O or more; intubated S/F cut-offs 315 / 235 / 148; resource-limited: S/F only, no PEEP
   or flow minimum; ultrasound accepted; heart failure may coexist.
2. LUNG SAFE (Bellani, JAMA 2016): 10.4% of ICU admissions, 23% of ventilated patients, clinician recognition about
   60%, hospital mortality about 40% (34.9 / 40.3 / 46.1% by severity).
3. Most ARDS within 72 hours of the trigger.
4. Phase timing: exudative about 7 days, proliferative about days 7 to 21, fibrosis after 3 to 4 weeks in some.
5. Acute cor pulmonale in about a fifth (20 to 25%) of moderate to severe ARDS.
6. Acute eosinophilic pneumonia: BAL eosinophils above 25%, blood eosinophils often normal early; new smokers.
7. Tropical fevers: ISCCM guidance on empirical doxycycline or azithromycin with ceftriaxone in fever with organ
   failure pending tests (exact wording and year of the ISCCM guideline).
8. INTREST (Varghese, NEJM 2023): IV doxycycline plus IV azithromycin better than either alone in severe scrub typhus.
9. Malaria ARDS can develop after starting treatment, as parasites clear; leptospirosis pulmonary haemorrhage features.
10. Risk modifiers: chronic alcohol misuse, active smoking, many transfusions.

### Reviewer check (15 Dec 2026)

- 1 confirmed: Matthay et al., AJRCCM 2024 (non-intubated HFNO 30 L/min or more or NIV/CPAP EEP 5 or more; S/F 315/235/148 with SpO2 97% or less; resource-limited version; coexisting heart failure allowed). Grades also agree with cshock-pulmonary-oedema (201 to 300 / 101 to 200 / 100 or below).
- 2 confirmed: LUNG SAFE (Bellani, JAMA 2016): 10.4% of ICU admissions, 23.4% of ventilated, recognition 60.2%, mortality 34.9/40.3/46.1%.
- 3, 4, 6, 9, 10 confirmed against standard sources (Berlin 2012; Harrison's phases).
- 5 corrected: acute cor pulmonale about 22% in moderate to severe ARDS (Mekontso Dessap, ICM 2016); text and card said "severe".
- 7: ISCCM "Tropical fevers: management guidelines" (Singhi et al., IJCCM 2014, PMC3943129) uses a syndromic approach with early empirical therapy; fever with ARDS lists scrub typhus, falciparum, H1N1, leptospirosis. The exact empirical combination is in its flow chart (not text-searchable); wording kept general. Artesunate wording changed to "when malaria is confirmed or cannot be excluded quickly" (WHO practice).
- 8 confirmed: INTREST (Varghese, NEJM 2023): IV doxycycline plus IV azithromycin beat either alone on the composite outcome.
