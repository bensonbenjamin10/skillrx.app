# Media plan: nmo-nmosd-mogad (chapter 445, one topic)

One line per level-1 section: what media it has, or none and why (`docs/agents/content-media.md` §1). 1 picture
placed, no video. This topic holds chapter 445's one active lesson (`b-nmo-lesson`: area postrema syndrome, then a
longitudinally extensive myelitis, taken through testing, attack treatment, prevention and C5 safety), in `h-nmo-attack`.

- `h-nmo-disease`: one picture. `b-nmo-ap-image`, after the in-note question: sagittal and axial T2 MRI with a dorsal
  medullary (area postrema) lesion, arrows. Teaches where the "vomiting" lesion sits. Kind `scan`. The LETM picture
  is not repeated here: it is already in `msclerosis-diagnosis` (`b-mscd-letm-image`).
- `h-nmo-criteria`: none placed. A MOG optic neuritis MRI with perineural enhancement would teach; the candidate
  seen (PMC8115188 Fig 1, coronal and axial optic nerve enhancement) is 750 x 218, too small and too thin to read.
- `h-nmo-attack`: none. Decisions, carried by the active lesson; a plasma exchange machine photo would be decorative.
- `h-nmo-prevent`: none. Drugs and targets are a table; molecule pictures would be decorative.

Cross-references, not repeated: the MS / NMOSD / MOGAD comparison table, the "test AQP4" pearl and the MS-drug trap
live in `msclerosis-diagnosis`; plasma exchange for MS relapses in `msclerosis-treatment`; LETM work-up in
`cord-myelopathies`. (The task named `ms-diagnosis` and `ms-management`; in this repo those slugs are mitral
stenosis, so the multiple sclerosis notes `msclerosis-*` are the ones referred to, by name in prose.)

## Pictures to import

| Library id | S3 file URL | Title | Credit | sha256 |
|---|---|---|---|---|
| nmo-area-postrema-mri | https://pmc-oa-opendata.s3.amazonaws.com/PMC9798654.1/40001_2022_949_Fig4_HTML.jpg | Sagittal and axial T2 MRI showing a dorsal medullary lesion in area postrema syndrome of NMOSD (Figure 4) | MRI: Eur J Med Res 2022;27:315, CC BY 4.0, via PMC | 113a7003d6021b69193fa8e1f82a793b865f32dafb2049a552cbe3f294093c35 |

Licence read from the S3 `.json` (`license_code` "CC BY"). Size 1533 x 740. No face, no brand. Not used by any other
note (sha256 grep, 17 Dec 2026). Europe PMC returned 503; found through OpenAlex.

## Drafting notes (builder, 17 Dec 2026)

- Source: Harrison's 21e, chapter 445; `source.pages` is the whole chapter, 3477 to 3479. No block-level pages,
  figure numbers or quotations. Guidelines and trials cited by name.
- One topic for a 3-page chapter. Tuning: 4 sections, 37 blocks, 7 questions (1, 2, 1, 3), 16 cards
  (5, 5, 1, 5 by section), 1 picture, 1 lesson (4 steps, 6 minutes). Warm-up: `q-nmo-aps`, `q-nmo-drug`.

## Verify

1. AQP4-IgG in about 70 to 80% of NMOSD; female to male about 9 to 1; mean onset late 30s.
2. IPND 2015: wording of the six core characteristics; AQP4-negative requirements (two core characteristics, one of
   ON, LETM myelitis or APS; dissemination in space; MRI requirements as tabled, including "over half the optic
   nerve or chiasm" and "3 or more segments of focal atrophy").
3. MOGAD 2023 (Banwell): list of core events; supporting features as tabled; the rule that low positive, positive
   without titre, or CSF-only positive need AQP4 negative plus one supporting feature.
4. "About half of MOGAD is monophasic" (adult series vary, roughly 40 to 60% relapse with long follow-up).
5. Plasma exchange 5 to 7 exchanges over 10 to 14 days; earlier exchange linked to better outcome (Bonnan; Kleiter
   NEMOS series).
6. PREVENT: 94% relative risk reduction ("over 90%"); eculizumab every 2 weeks maintenance.
7. CHAMPION-NMOSD: zero adjudicated relapses, external placebo from PREVENT; ravulizumab every 8 weeks; publication
   year and journal (Ann Neurol 2023 assumed). FDA approval for NMOSD March 2024.
8. Inebilizumab dosing (300 mg IV days 1 and 15, then every 6 months). Satralizumab SC every 4 weeks after loading
   at weeks 0, 2, 4.
9. RIN-1 rituximab trial (Tahara et al., Lancet Neurol 2020).
10. NEMOS 2024 recommendations (Kümpfel et al., J Neurol 2024): citation and that they place the biologics and
    rituximab ahead of azathioprine and mycophenolate.
11. MOGAD maintenance IVIg best observational data; rituximab less effective than in NMOSD. Running trials
    (satralizumab METEOROID, rozanolixizumab cosMOG) not named in text.
12. Postpartum relapse clustering in AQP4 NMOSD.
13. India block: "lakhs of rupees a year" for the biologics; Indian lab availability of cell-based assays; the Pandit
    2015 Mult Scler review citation (exact title and authorship).
14. Alemtuzumab and dimethyl fumarate "not used" in NMOSD (case reports of worsening).

## Review (reviewer agent, 17 Dec 2026)

Picture checked: S3 file sha256 matches; `license_code` "CC BY"; 1533 x 740; source Fig. 4 caption (case 4, T2,
medulla oblongata, arrows, panels g and h) matches alt and caption. No face, no brand.

Confirmed: items 1, 2 (IPND 2015 core characteristics and MRI table, Wingerchuk Neurology 2015), 3 (Banwell Lancet
Neurol 2023: core events, supporting features, low-titre rule), 5, 6 (PREVENT HR 0.06), 7 (CHAMPION-NMOSD, Pittock
Ann Neurol 2023; ravulizumab q8w; FDA March 2024), 8, 9 (RIN-1, Tahara Lancet Neurol 2020), 10 (Kümpfel J Neurol
2024), 12, 13 (Pandit et al., Mult Scler 2015;21:845, title confirmed on PubMed 25921037), 14. Consistent with
`msclerosis-diagnosis` (drug trap, atypical syndromes) and `msclerosis-treatment` (early exchange in NMOSD).

Fixed:
- Lesson case: sensory level "below the umbilicus" (T10) did not fit a T2 to T9 lesion; now "from the nipples down".
- `b-nmo-choose`: "approvals cover adults only" was wrong for satralizumab (EMA: from 12 years); reworded.
- `b-nmo-mog-long`: METEOROID (satralizumab in MOGAD) was positive (Roche, April 2026; 68% relapse risk reduction);
  FDA priority review, decision expected 10 Jan 2027 (roche.com release 10 Sep 2026). Text now says no drug is yet
  approved for MOGAD and satralizumab is under review. Recheck after January 2027.

Still uncertain: item 4 (MOGAD monophasic share varies by series and follow-up; "about half" kept).
