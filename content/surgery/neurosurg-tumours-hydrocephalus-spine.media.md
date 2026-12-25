# Media plan: neurosurg-tumours-hydrocephalus-spine

- `h-nsx-icp`: none. Signs and steps; head injury scans are in the chapter 28 note.
- `h-nsx-tumour`: none. Two meningioma scans were looked at and rejected (faint contrast; software text burned in).
- `h-nsx-hydro`: none. The colloid cyst scan found carried spectroscopy panels and scan dates. The next section's CT shows early hydrocephalus.
- `h-nsx-sah`: `b-nsx-sah-image`, blood in the cisterns with open temporal horns (same file as the medicine note `sah-aneurysmal`).
- `h-nsx-spine`: none. Tables and rules; no clean cauda equina MRI was found in the time allowed.

No active lesson: the shunt algorithm does that work.

## Coverage map (chapter 48, from general knowledge of the subject)

- Raised pressure, herniation, medical treatment, external drain -> `h-nsx-icp`
- Tumours in adults and children, pituitary, apoplexy, craniotomy, abscess, subdural empyema -> `h-nsx-tumour`
- Hydrocephalus, third ventriculostomy, shunts and their failure, normal pressure hydrocephalus, tuberculous meningitis -> `h-nsx-hydro`
- Subarachnoid haemorrhage, intracerebral haemorrhage, arteriovenous malformation -> `h-nsx-sah`
- Spina bifida, disc and root, cauda equina, cord compression -> `h-nsx-spine` (part of this sits in the book's spine chapters; asked for here)
- Left out: head injury (chapter 28 note), spinal injury (chapter 30), epilepsy, pain and movement disorder surgery, trigeminal neuralgia, carotid disease, craniosynostosis (length).

## Verify

Checked while building (Europe PMC, 25 Dec 2026):
- BASICS 6% standard, 2% antibiotic, 6% silver: PMC6999649. Shunt failure 30 to 40% in year 1 in children: PMC13862584, PMC13437215.
- PENS trial, gait at 3 months, no clear effect on cognition: PMC12682072. Tap of 30 to 50 mL and Evans index above 0.3: PMC13888582, PMC13871564.
- MOMS 82% to 40%, 19 to 25+6 weeks: PMC13731810. Closure within 24 to 48 hours: PMC12861609.
- Folic acid 0.4 mg, and 4 to 5 mg at high risk: PMC12943769.
- ESCMID 2024: aspiration within 24 hours, 6 to 8 weeks: PMC10972965. 2.5 cm surgical threshold: PMC13678490.
- Pituitary apoplexy hydrocortisone 100 to 200 mg: PMC13823896. Cabergoline first line: PMC13639568.
- Cauda equina: MRI within 4 hours of request (GIRFT) PMC12121611; residual of 200 mL PMC12993798; early surgery debated PMC13265969, PMC13863496.
- Kocher's point: PMC11380819, PMC12333769. Vestibular schwannoma by size (EANO): PMC10322218.
- Tuberculous hydrocephalus, medical and surgical treatment: PMC8706600.
- Subarachnoid haemorrhage, intracerebral haemorrhage, glioma, abscess regimens and cord compression agree with the medicine notes `sah-aneurysmal`, `ich-intracerebral-haemorrhage`, `cnstum-glioma-meningioma-mets`, `brainabscess-empyema`, `cord-syndromes-compression`; pressure treatment agrees with `trauma-head-injury`.

Reviewed 25 Dec 2026 (second agent):
- Corrected: steroid in spinal metastases. NICE NG234 (read direct, 1.5.2, 1.5.3, 1.8.1, 1.8.3): 16 mg a day with neurological symptoms or signs, MRI within 24 hours; pain alone, MRI within 1 week, steroid considered only for severe pain or blood cancer. The summary had told the reader to give it for new back pain.
- Corrected: most shunt infections within 6 months (PMC13862584), which now agrees with the algorithm.
- Corrected: heparin after craniotomy from 24 hours (Neurocritical Care Society, in PMC9833649), with pneumatic compression first.
- Confirmed: WFNS table (PMC10985495, PMC6775829). Metronidazole 500 mg every 8 hours with ceftriaxone 2 g every 12 hours in brain abscess (PMC13549786, PMC12918422). Dexamethasone 10 mg then 4 mg every 6 hours (PMC12672262, PMC9630032); short course in abscess with severe oedema (ESCMID, PMC10972965).
- Tuberculous hydrocephalus: medical treatment for communicating block, surgery for obstructive (PMC7605837); external drain first in the deepest coma is some units' practice (PMC8706600), and direct shunting is also reported (PMC4862286). Index-TB could not be opened, so it is no longer named as the source. 9 to 12 months of drugs: PMC13455802.
- Added: idiopathic intracranial hypertension (venography first: PMC11911662), immunosuppressed abscess patient.
- Picture: downloaded, sha256 and CC BY licence match, looked at; no name or maker text.

UNCHECKED: Index-TB wording on hydrocephalus; timing of diabetes insipidus and low sodium after pituitary surgery; craniospinal radiation only over 3 years of age; Spetzler-Martin management by grade; disc surgery after about 6 weeks; ETV age limit of 1 year.

- Fact check 25 Dec 2026: confirmed diabetes insipidus 1 to 3 days after pituitary surgery (PMC8407907); low sodium at about 1 week (PMC13078946); craniospinal radiation for patients over 3 years, avoided or delayed below that (PMC13024765, PMC13453439).
- Book check 26 Dec 2026 (Bailey & Love 28e ch 48, pp 702-723): confirmed CSF volume and rate, EVD site, nimodipine dose, no fluid restriction, abscess drainage and 6 weeks or more of drugs, prolactinoma drugs first, steroid first in apoplexy, early diabetes insipidus; corrected nothing; added opening pressure in idiopathic intracranial hypertension, ETV floor site and fornix risk, aneurysm risk factors and perimesencephalic bleed, consent figures and CJD check, Chiari I; book differs on CT timing before lumbar puncture, WFNS grade V range, shunt revision rate, seizure prophylaxis in abscess (note kept). Not in this chapter: disc and cauda equina, cord compression, Spetzler-Martin, ETV age limit, craniospinal age limit.

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
|---|---|---|---|---|
| already in the library (medicine note `sah-aneurysmal`): same file, title and credit | see `content/medicine/sah-aneurysmal.media.md` (PMC13766403, Figure 1) | Non-contrast CT showing diffuse subarachnoid haemorrhage in the basal cisterns with acute hydrocephalus (Figure 1) | CT: Cureus 2026;18(10):e117936, CC BY 4.0, via PMC | f7ba976810c39cea6cea199cc5a64488000f49c1fa74eb0bde3807fc32135c80 |
