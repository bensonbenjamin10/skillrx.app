# Media plan: cranial-trigeminal (chapter 441, topic 1 of 2: trigeminal neuralgia and other facial pain)

One line per level-1 section: what media it has, or none and why (`docs/agents/content-media.md` §1). 1 picture
(picture pass, 18 Dec 2026), no video, no active lesson (the chapter's one lesson is in `cranial-facial`).

- `h-crt-tn`: none. The disease is a history; a diagram of the three divisions would be decorative for this audience.
- `h-crt-workup`: `b-crt-nvc-image` after `b-crt-mri` (picture pass, 18 Dec 2026): axial and sagittal CISS of a
  superior cerebellar artery loop deforming the trigeminal root entry zone; teaches what "displacement" means.
  Earlier pass: Searched in the cap: PMC13800671 Fig 1 (Brain Sci 2026) rejected (a 3D
  rendering beside an operating-theatre photo; does not teach the MRI).
- `h-crt-drugs`: none. Drugs and side effects are tables.
- `h-crt-surgery`: none. Operations are a table; an operative photo would not teach a non-surgeon.

## Pictures to import

| Library id | S3 file URL | Title | Credit | sha256 |
| --- | --- | --- | --- | --- |
| tn-ciss-sca-loop | https://pmc-oa-opendata.s3.amazonaws.com/PMC5750829.1/jiufd-051-s062-e002.jpg | CISS MRI, superior cerebellar artery loop deforming the trigeminal root entry zone (Figure 2) | MRI: J Istanb Univ Fac Dent 2017;51(3 Suppl 1):S62-8, CC BY-NC-ND 4.0, via PMC (licence agreement, LEGAL-PENDING) | c4b61cede359f8dfa47acec12542428578bd2fd80a921bc3768e36fe67e00d0f |

Licence from the PMC S3 .json and XML: CC BY-NC-ND 4.0, so the agreement route (LEGAL-PENDING). Size 800 x 400. LOOKED at it: no face, no brand name, no identifier. Not used by another note (sha256 grep). Rejected: PMC7359280 Fig 1 (CC BY; boxed crops too small to read the contact).

## Drafting notes (builder, 15 Dec 2026)

- Source: Harrison's 21e, chapter 441; `source.pages` is the whole chapter, 3436 to 3444. No block-level pages,
  figure numbers or quotations. Guidelines cited by name.
- Chapter split (9 pages, 2 topics): this topic (trigeminal neuralgia, trigeminal neuropathy, glossopharyngeal
  neuralgia); `cranial-facial` (facial nerve, Bell's palsy, Ramsay Hunt, hemifacial spasm, lower cranial nerves,
  multiple cranial neuropathies).
- Tuning: 4 sections, 30 blocks, 6 questions (1, 2, 2, 1), 18 cards (5, 5, 5, 3). Warm-up: `q-crt-dx`, `q-crt-cbz`.

## Verify

1. ICHD-3 13.1 criteria: paroxysms lasting a fraction of a second to 2 minutes; classical, secondary, idiopathic
   definitions; "with concomitant continuous pain".
2. EAN 2019 (Bendtsen et al., Eur J Neurol 2019;26:831-849): MRI for all with 3D T2, 3D TOF MRA and 3D T1 with
   gadolinium; CBZ/OXC first line; listed second-line agents; IV fosphenytoin or lidocaine for exacerbation; MVD
   first choice in classical TN with morphological root changes.
3. Doses: carbamazepine 200 to 1,200 mg a day; oxcarbazepine 300 to 1,800 mg a day.
4. India block: Mehta TY et al., Indian J Dermatol Venereol Leprol 2009;75(6):579-582 (check citation and that most
   CBZ-SJS patients carried HLA-B*15:02); CPIC 2017 update wording on which ancestries to test.
5. The 34-year-old in `q-crt-hla` is of Han Chinese descent so the answer does not depend on Indian prevalence.
6. TN in MS: "many times commoner" (published relative risk about 20); bilateral more often.
7. SUNCT/SUNA attack duration 1 to 600 seconds (ICHD-3); PIFP more than 2 hours a day.

## Review (reviewer agent, 15 Dec 2026)

- 1, 7: confirmed against ICHD-3 (2018): 13.1 paroxysms a fraction of a second to 2 min; classical/secondary/idiopathic
  definitions; SUNCT/SUNA 1 to 600 s; PIFP over 2 h a day for over 3 months.
- 2, 3: confirmed against EAN 2019 (Bendtsen et al., Eur J Neurol 2019;26:831-849): MRI (3D T2, 3D TOF MRA, 3D T1
  gadolinium) in work-up; CBZ 200 to 1,200 mg and OXC 300 to 1,800 mg a day first line; lamotrigine, gabapentin,
  pregabalin, botulinum toxin A, baclofen, phenytoin as add-on or alone; IV fosphenytoin or lidocaine for
  exacerbations; MVD first-line surgery in classical TN.
- 4: citation confirmed (Mehta TY et al., IJDVL 2009;75(6):579-582; most Indian CBZ-SJS cases carried HLA-B*1502).
  CPIC 2017: positive and drug-naive, avoid CBZ, and avoid OXC.
- 5, 6: accepted (MS relative risk about 20 in published series; "many times commoner" kept vague on purpose).
- No errors found in this topic; no changes made. No contradiction with `cranial-facial`.
