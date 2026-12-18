# Media plan: oncologic emergencies, febrile neutropenia, hyperviscosity and metabolic crises (topic 2 of 2, Harrison's 21e ch. 75)

One line per level-1 section: the media it carries, or none and why. 1 picture (picture pass), no video, one active lesson
(the only one in the chapter).

- `h-oenv-fn`: none. Definition and risk are rules and a table; a thermometer or blood count picture is decorative.
- `h-oenv-fn-tx`: the active lesson `b-oenv-lesson` walks one patient from triage through the first dose, the MASCC
  score, the outpatient route and a resistant culture. No picture: antibiotic choices do not show.
- `h-oenv-hvs`: 1 picture (picture pass, 18 Dec 2026): `b-oenv-hvs-img` after `b-oenv-hvs-fundus`, fundus photographs
  with dilated, tortuous retinal veins and blot haemorrhages in hyperviscosity (polycythaemia case; the caption says
  so).
- `h-oenv-metabolic`: none. Pointer section; the pictures belong to `calcium-hypercalcaemia` and
  `aml-apl-emergencies`.

## Pictures to import

| Library id | S3 file URL | Title | Credit | sha256 |
| --- | --- | --- | --- | --- |
| hyperviscosity-fundus-veins | https://pmc-oa-opendata.s3.amazonaws.com/PMC13446108.1/fmed-13-1891683-g003.jpg | Fundus photographs: retinal venous dilation, tortuosity and haemorrhages in hyperviscosity (Figure 3) | Photo: Front Med (Lausanne) 2026;13:1891683, CC BY 4.0, via PMC | 9ddf59dbfe491c4753790e0e5b6a9ebbb512cc0cff05bd599c09d7dff7d17702 |

## Drafting notes (builder, 15 Dec 2026)

- Source: Harrison's 21e ch. 75, pages 565 to 577 (whole chapter). Original writing; guidelines by name only.
- Tuning: 4 sections, 33 blocks, 7 questions (2, 2, 1, 2), 19 cards (5, 5, 4, 5), no picture, 1 active lesson.
- Pointers: hypercalcaemia (`calcium-hypercalcaemia`, ch. 410) and tumour lysis (`aml-apl-emergencies`, ch. 104)
  are named in text only; facts checked against those notes (PTHrP about 80%, rasburicase and G6PD, no
  alkalinisation, calcium only for symptoms). SIADH is pointed to lung cancer (`lungca-` topics, ch. 78).
- The febrile neutropenia definition and the vancomycin and antifungal rules match `aml-apl-emergencies` (`b-apl-fn`).

## Verify

1. MASCC item weights (5/3, 5, 4, 4, 3, 3, 2; max 26; 21 or more low risk).
2. CISNE cut-off "below 3" for low risk and its use only in clinically stable solid tumour patients (ASCO/IDSA 2018).
3. ASCO/IDSA 2018: first dose within 1 hour; observation "about 4 hours"; outpatient criteria (phone, transport,
   within about an hour of hospital); no fluoroquinolone after fluoroquinolone prophylaxis.
4. Vancomycin stop at 48 to 72 hours without gram-positive evidence (IDSA 2010).
5. G-CSF primary prophylaxis thresholds (ASCO 2015: 20%; 10 to 20% with risk factors per EORTC/NCCN) and the
   statement that therapeutic G-CSF does not improve survival.
6. Hyperviscosity symptom threshold "about 4 to 5 cP", normal about 1.5 cP; IgA and IgG3 in myeloma.
7. Rituximab IgM flare in Waldenstrom (reason to lower IgM before rituximab).
8. ICMR 2019 febrile neutropenia regimen wording and ceftazidime-avibactam plus aztreonam for MBL producers.

## Review (reviewer agent, 15 Dec 2026)

No content changes needed. Checked against the Verify list:
1. MASCC weights (5/3, 5, 4, 4, 3, 3, 2; max 26; 21 or more low risk): confirmed; lesson arithmetic (26) correct.
2–3. ASCO/IDSA 2018 outpatient guideline (Taplitz et al., J Clin Oncol 2018;36:1443-53): first dose within 1 hour,
   CISNE for stable solid-tumour patients, observation about 4 hours, phone/transport/about 1 hour from hospital,
   no oral fluoroquinolone after fluoroquinolone prophylaxis. Confirmed. No 2024–26 ASCO/IDSA update to this
   guideline was found; 2018 remains current.
4. Vancomycin indications and stop at 48–72 h (IDSA 2010): confirmed. Antifungal at 4–7 days: confirmed.
5. G-CSF primary prophylaxis at about 20% risk, 10–20% with risk factors; therapeutic G-CSF not routine and without
   survival benefit (ASCO 2015): confirmed.
6–7. Hyperviscosity symptoms usually above about 4 cP (normal about 1.5); IgA/IgG3 in myeloma; rituximab IgM flare
   in Waldenstrom: standard IWWM teaching. Confirmed.
8. ICMR 2019 "unit antibiogram" approach and ceftazidime-avibactam plus aztreonam for MBL producers: consistent with
   ICMR guidance; worded as examples, kept.
Consistency: FN definition, vancomycin rules and "no leukapheresis in APL", "no urine alkalinisation" agree with
`aml-apl-emergencies`; PTHrP mechanism, saline, calcitonin 48 h, zoledronic acid or denosumab agree with
`calcium-hypercalcaemia`.
