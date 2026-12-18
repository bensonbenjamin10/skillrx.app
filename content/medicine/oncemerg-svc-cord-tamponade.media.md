# Media plan: oncologic emergencies, SVC obstruction, cord compression and tamponade (topic 1 of 2, Harrison's 21e ch. 75)

One line per level-1 section: the media it carries, or none and why. One picture placed, no video, no active lesson
(the chapter's one lesson is in `oncemerg-neutropenia-viscosity`).

- `h-oesc-svc`: one picture, `b-oesc-svc-ct` after `b-oesc-svc-tx`: coronal contrast CT of a small cell lung cancer
  in the right upper mediastinum compressing the SVC and right pulmonary artery, arrowed. Teaches what "level and
  cause on contrast CT" looks like, and links SVC syndrome to small cell cancer.
- `h-oesc-mscc`: one picture wanted, none placed. A sagittal T2 MRI of epidural metastasis indenting the cord was
  searched twice; the hits were gout, augmentation and cervical CT, none showing a clear epidural compression.
  Left for a later pass.
- `h-oesc-mscc-tx`: none. The decision is a table (`b-oesc-mscc-table`); a picture of surgery or a radiotherapy plan
  would be decorative.
- `h-oesc-tamp`: one picture wanted, none placed. The CC BY "water-bottle" chest films found were either neonatal
  or not convincingly globular; an echo of RV diastolic collapse would teach better. Left for a later pass.

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
|---|---|---|---|---|
| oncemerg-svc-ct-sclc | https://pmc-oa-opendata.s3.amazonaws.com/PMC13863866.1/omag243f1.webp | Coronal chest CT: right upper mediastinal mass compressing the superior vena cava (Figure 1) | CT: Oxf Med Case Reports 2026;2026(12):omag243, CC BY 4.0, via PMC | 54c8c63b277fd121fe555f8bc286e61c3ed179325ecaf27c19cf03d96f468760 |

1000 × 569 px. Licence checked in the PMC open-data JSON: `license_code` "CC BY". Source caption: "Chest CT showing
a large right upper mediastinal mass (red arrow) compressing the right upper pulmonary artery (yellow arrow, panel
A) and superior vena cava (blue arrow, panel B)." No faces, no brand names.

## Drafting notes (builder, 15 Dec 2026)

- Source: Harrison's 21e ch. 75, pages 565 to 577 (whole chapter). Original writing; guidelines by name only.
- Tuning: 4 sections, 37 blocks, 8 questions (2, 2, 2, 2), 19 cards (5, 5, 4, 5), 1 picture, no lesson.
- Consistency: the cord compression facts (dexamethasone 16 mg a day per NICE NG234, 10 mg then 4 mg six-hourly,
  Patchell 2005, SCORAD III 8 Gy, MRI within 24 hours) match `cord-syndromes-compression` (ch. 442).
- Not covered here: raised intracranial pressure from brain metastases, neoplastic meningitis, airway obstruction,
  intestinal obstruction, urinary obstruction and haemorrhagic cystitis, which the chapter also lists. Metabolic and
  treatment-related emergencies are in topic 2.

## Verify

1. SVC syndrome cause shares: malignancy majority, lung cancer first, then NHL; rising share from intravascular
   devices (Harrison's quotes roughly 60 to 85% malignant; worded qualitatively here).
2. Pemberton sign also positive with retrosternal goitre.
3. Stenting relief "often within a day or two"; steroids helpful mainly for lymphoma and thymoma.
4. Metastatic cord compression "about 5% of people with cancer"; "back pain in over 90%"; "about two thirds
   thoracic".
5. Patchell 2005 (Lancet 366:643-8): 101 patients; inclusion of paraplegia for under 48 hours; outcome direction.
6. SCORAD III (JAMA 2019): 8 Gy single versus 20 Gy in 5, ambulation at 8 weeks non-inferiority margin narrowly met.
7. NICE NG234 (2023): dexamethasone 16 mg a day; MRI within 24 hours with neurology, within 1 week for pain alone;
   8 Gy single fraction as default.
8. Tamponade echo: RV early diastolic collapse more specific, RA late diastolic collapse more sensitive; pulsus
   paradoxus absent with ASD or severe hypotension.
9. Malignant pericardial effusion cytology "positive in most" (often quoted around 70 to 90%).
10. Spinal TB versus metastasis MRI features (disc destruction, paraspinal abscess) per Index-TB 2016.

## Review (reviewer agent, 15 Dec 2026)

No content changes needed. Checked against the Verify list:
1–3. SVC causes, Pemberton sign (also retrosternal goitre), stent-first for stridor or confusion and tissue before
   steroids or radiotherapy: consistent with ESMO oncological emergencies guidance; worded qualitatively. Confirmed.
4. MSCC about 5%, pain first in over 90%, about two thirds thoracic: standard figures. Confirmed.
5. Patchell (Lancet 2005;366:643-8): 101 randomised, single level, not paraplegic over 48 h, radiosensitive tumours
   excluded; surgery plus RT better for walking. Confirmed.
6. SCORAD III (JAMA 2019): 8 Gy x1 vs 20 Gy/5, ambulation at 8 weeks 69% vs 73%; the lower CI bound (-11.5%) did
   NOT clear the -11% non-inferiority margin. The note says only "close to", which is accurate; the builder's
   "margin narrowly met" was wrong but never reached the text.
7. NICE NG234 (nice.org.uk/guidance/ng234/chapter/recommendations): MRI "as soon as possible (and always within 24
   hours)" for suspected MSCC, within 1 week for suspected spinal metastases without MSCC; 16 mg dexamethasone;
   rec 1.10.5 "8 Gy single fraction ... unless high risk of side effects". Confirmed.
8. RV early diastolic collapse more specific, RA collapse more sensitive; pulsus absent with ASD or severe
   hypotension (ESC 2015). Confirmed.
9. Cytology "positive in most" malignant effusions: acceptable qualitative wording.
10. Spinal TB vs metastasis MRI pattern (Index-TB 2016): confirmed.
Consistency: steroid, MRI and 8 Gy facts agree with `cord-syndromes-compression`.
