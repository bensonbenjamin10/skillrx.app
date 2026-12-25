# Media plan: laparoscopy and hysteroscopy (Williams Gynecology, chapters 41 and 44)

- `h-mis-entry`: none. No open-licence port map was found; tables and a numbered list carry it.
- `h-mis-energy`: none. Tables.
- `h-mis-hyst`: none. No suitable hysteroscopic view was found.
- `h-mis-perf`: `b-mis-ct`, CT of bowel perforation after hysteroscopy; perforation algorithm `b-mis-perfalgo`.

No active lesson: tables, lists and any algorithm carry the decisions.

## Coverage map

Written from knowledge of the subject, not from the book's text.

| Teaching point | Where |
| --- | --- |
| Physiology, entry methods, pressures, Palmer point, ports | `h-mis-entry` |
| Energy, stray current | `b-mis-energy`, `b-mis-stray` |
| Vessel, gas, bowel, bladder complications; late bowel injury | `b-mis-comp`, `b-mis-late`, `b-mis-rule` |
| Robotics | `b-mis-robot` |
| Office hysteroscopy, media, deficit limits, hyponatraemia | `h-mis-hyst` |
| Perforation, adhesions | `h-mis-perf` |
| Laparoscopic hysterectomy, cystectomy, myomectomy, tubal steps | `gynop-hysterectomy-benign-operations` and `pelvmass-fibroids-torsion-cysts` |
| Hysteroscopic septum incision | `mullanom-uterine-vaginal-anomalies` |
| Endometrial ablation technique, tubal cannulation | left out: named in `aub-palm-coein` and `infert-evaluation-couple`; rarely examined as steps |

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
| --- | --- | --- | --- | --- |
| gynmis-perforation-ct | https://pmc-oa-opendata.s3.amazonaws.com/PMC13794857.1/cureus-0018-00000118558-i01.webp | Small bowel perforation after operative hysteroscopy, CT (Figure 1) | CT: Cureus 2026;18(10):e118558, CC BY 4.0, via PMC | 3b50db50d1604c68df899162efaecfc818d1931a196273718c2b82ddf1e5a201 |

## Verify

Builder's check, 25 Dec 2026. "Read" means the source, its abstract or a passage was read (some through a page summary).

1. Read (page summary of the RCOG 49 PDF, bsge.org.uk): start below 8 mmHg, trocar 20 to 25, operate 12 to 15; Palmer 3 cm; two failed tries; closure over 7 and 10 mm; aorta under 2.5 cm; major vessel 0.2 in 1,000; 11 to 16 cm at 45 degrees. This is the 2008 edition; a newer one was not looked for.
2. Read (abstract, PMID 26000512): bowel injury 1 in 769, 1 in 3,333, 1 in 256; 55% at access; 41% late; 1 in 31 deaths.
3. Read (abstract): Cochrane entry review 2019, fewer failed entries with direct trocar; no proven safest method.
4. Read: BSGE/ESGE limits and 10 mmol/L per litre (PMC5133285). Read (abstract summary, PMID 39160077): RCOG/BSGE 59, 2024.
5. Read (abstract): Cochrane 2023, robotic against laparoscopic, 3 trials, 296 women.
6. Read (search passage): perforation about 1% at operative hysteroscopy (PMC13525526, retained tissue). Case and picture: PMC13794857.
7. Recalled, not read: hyponatraemia bolus 150 mL of 3% saline over 20 minutes, 5 and 10 mmol/L targets (European guideline 2014); furosemide 20 to 40 mg; atropine 0.6 mg to 3 mg; vessel sealers to 7 mm; mannitol limit; timing and signs of thermal bowel injury; gas embolism steps; ibuprofen 400 mg.
8. Devika Biswas judgment (2016): three-year direction seen in headlines only (Business Standard, Down To Earth); the judgment was not read.

### Review (a different agent), 25 Dec 2026

- Confirmed: 150 mL of 3% saline over 20 minutes, repeated to a 5 mmol/L rise, then 10 mmol/L at most in 24 hours (European guideline, restated in PMC12887917 and PMC11453879; agrees with the medicine hyponatraemia note).
- Confirmed in full text (PMC5133285): 1,000 and 2,500 mL, 750 and 1,500 mL, glycine 10 mmol/L per litre. Added: the anaesthetist is told at 750 mL and 1,500 mL.
- Confirmed: RCOG/BSGE 59 (2024), abstract PMID 39160077. Corrected: a cervical block is to be considered, not always used.
- RCOG 49: no newer edition. The RCOG page says a second edition, joint with BSGE, is in development; recheck before each revision.
- Corrected: Devika Biswas. Directions 8 and 9 read in the judgment (indiankanoon 28938556): persuade states to halt camps; three years was the Union's own plan. The petition itself was about a 2012 camp in Bihar.
- Picture: downloaded, sha256 matches, all six panels match the caption, no patient or maker name. Licence CC BY confirmed in the PMC open-access record.
- UNCHECKED: mannitol limit, atropine and furosemide doses, vessel sealer 7 mm, gas embolism steps, timing of thermal bowel injury. All are standard teaching.

Fact check 25 Dec 2026: confirmed mannitol 1,000 mL (ACOG 2020, in PMC11460107), atropine to a maximum of 3 mg (Resuscitation Council UK 2025, in 0.5 mg steps; 0.6 mg itself was not seen in a source), furosemide 20 mg (PMC12825701) and 40 mg for lung oedema (PMC11506787), gas embolism steps (PMC12210366), late burns: found at a mean of 4.8 days in small and 10.4 in large bowel (PMC5870274).
