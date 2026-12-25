# Chemotherapy, targeted drugs and radiotherapy for gynaecological cancer: media plan

No active lesson: a light note.

- `h-gc-drugs`: none. The drug table carries it.
- `h-gc-crises`: `b-gc-extimg`, an anthracycline leak over time.
- `h-gc-target`: none. Table and trap.
- `h-gc-rt`: none. A clean point A film without a maker name was not found in the time.

## Coverage map

Written from knowledge of the subject, not from the book's text.

| Teaching point | Where |
| --- | --- |
| Cell kill, combinations, timing words | `b-gc-principle` |
| Main drugs, limits, Calvert, pre-cycle checks, vomiting | `h-gc-drugs` |
| Neutropenic sepsis, extravasation, hypersensitivity | `h-gc-crises` |
| PARP, bevacizumab, checkpoint inhibitors, conjugates | `h-gc-target` |
| Radiobiology, external beam, brachytherapy, points A and B | `b-gc-rtbio`, `b-gc-rttypes`, `b-gc-points` |
| Tolerance and late effects | `b-gc-tol`, `b-gc-late` |
| Regimens by tumour | left out: the cancer notes, chapters 30 to 36 |
| Methotrexate and dactinomycin for GTN | left out: the obstetric trophoblastic disease note |
| Radiation physics | left out: beyond a gynaecologist’s need |

## Verify

Builder, 25 Dec 2026 (claude-opus-5-6).

1. Confirmed: doxorubicin heart failure 5% at 400 and 26% at 550 mg/m2 (PMC13492429, PMC13763315).
2. Confirmed: carboplatin allergy under 1% in fewer than 5 cycles, up to 27% with 7 or more (PMC12867667, PMC12639253).
3. Confirmed: 87% of paclitaxel reactions come with the first or second dose (PMC13599565).
4. Confirmed: dexrazoxane 1,000, 1,000 and 500 mg/m2, within 6 hours (PMC5045540).
5. Doubtful by design: warm packs with hyaluronidase for vinca are ESMO-EONS advice; the Japanese guideline finds the evidence weak (PMC11490930).
6. Confirmed: niraparib dose rule (PMC13809314). MDS/AML about 1 in 100; 8% at the final SOLO2 analysis for relapse (PMC13306488).
7. Confirmed: steroid doses for immune colitis (PMC13812788, PMC13659581). Grade 2 is 0.5 to 1 mg/kg in the note; one source says about 1 mg/kg.
8. Confirmed: PARCER 21.1 against 42.4% (PMC10954061). Insufficiency fractures about 12% (PMC13742277). Dilator 2 to 3 times a week from 2 to 4 weeks (PMC13365771, PMC12894005). Overall time over 56 days worsens results (PMC13745232).
9. Organ limits agree with the EMBRACE II limits in the radiation-oncology brachytherapy note.
10. Febrile neutropenia definitions and MASCC agree with the medicine note.
11. UNCHECKED: antibiotic doses (piperacillin-tazobactam 4.5 g every 6 hours, cefepime 2 g every 8 hours).
12. UNCHECKED: ovarian figures (2 Gy for half the eggs; about 14 Gy at 30, 6 Gy at 40), kidney mean 18 Gy, bowel space V45 under 195 cm3 (recalled from Wallace and QUANTEC).
13. UNCHECKED: antiemetic drugs by risk group; GFR cap 125 (recalled from the US guidance of 2010); no biopsy of the front rectal wall.

Reviewer, 25 Dec 2026 (claude-opus-5-6). Replaces the UNCHECKED marks above where a source is given.

- Confirmed: piperacillin-tazobactam 4.5 g every 6 hours, cefepime 2 g every 8 hours (SWAB guideline, PMC9669256; PMC10223690).
- Confirmed: ovary 2 Gy for half the eggs; sterilising dose 14.3 Gy at 30 and 6 Gy at 40 (PMC5762797, PMC6018069).
- Confirmed: bowel space V45 under 195 cm3 (PMC3816584). Corrected: both kidneys, mean 15 to 18 Gy (PMC3816584).
- Confirmed: GFR cap 125 and 750 mg for AUC 5 (ovarian trial protocol NCT03038100 quoting the US rule). Added: creatinine floor of 0.7 mg/dL used in gynaecology (PMC5805816), and the worked 490 mg in `q-gc-cap`.
- Confirmed: avoid rectal biopsy after radiation (PMC11750036, PMC11935203).
- Added: G-CSF prevention at 20% risk (PMC13857779, PMC13411306); myocarditis methylprednisolone 500 mg to 1 g a day (PMC13810398); weekly cisplatin 40 mg/m2 with radiotherapy (standard teaching); acute radiation effects.
- UNCHECKED: olanzapine as routine for cisplatin, and three drugs for carboplatin AUC 4 or more, against the MASCC/ESMO text itself. ICMR 2019 adds amikacin to piperacillin-tazobactam in its transplant table; local antibiogram decides.
- Pictures: files downloaded, sha256 match, CC BY 4.0 in the article, looked at against caption and alt text; no names or numbers in the margins.

Fact check 25 Dec 2026: confirmed four drugs with olanzapine for highly emetogenic treatment (Indian consensus PMC12163358; Japanese guideline PMC11196343), three drugs with an NK1 blocker for carboplatin AUC 4 or more (PMC11196343), beta-lactam with an aminoglycoside in selected high-risk febrile neutropenia (PMC13461475, PMC11487387: no survival gain as routine). The note says aminoglycoside, not amikacin by name.

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
| --- | --- | --- | --- | --- |
| gynchemo-anthracycline-extravasation | https://pmc-oa-opendata.s3.amazonaws.com/PMC12900700.1/fonc-16-1733621-g001.jpg | Anthracycline extravasation injury from day 0 to month 7 (Figure 1) | Photograph: Front Oncol 2026;16:1733621, CC BY 4.0, via PMC | 0ae420cde832179c7a99a7e73ebd1da91f3a134fa68007090ff5e0c99f756af9 |
