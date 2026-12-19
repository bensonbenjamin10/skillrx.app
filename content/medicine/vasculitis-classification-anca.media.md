# Media plan: vasculitis-classification-anca (topic 1 of 3: classification, approach and ANCA-associated vasculitis)

Harrison's 21e ch. 363, The Vasculitis Syndromes, pages 2802 to 2816. One line per level-1 section: what media it has,
or none and why (`docs/agents/content-media.md` §1). 1 picture placed, no video, no lesson (the chapter's one lesson is
in `vasculitis-large-vessel`; the ANCA kidney case already has a lesson in `gn-rpgn`).

- `h-vca-classify`: none. Chapel Hill is a naming scheme; the table teaches it better than any picture.
- `h-vca-approach`: none. The mimics are a list; no single picture teaches "exclude endocarditis".
- `h-vca-anca`: one picture.
  1. `b-vca-gpa-image`, after `b-vca-gpa`: axial CT chest, multiple bilateral thick-walled cavitating nodules in GPA.
     A septal perforation photo from the same paper was not used (endoscopic view adds little over the words).
- `h-vca-anca-tx`: none. Treatment is a table of trials.

## Pictures to import

| Library id | S3 file URL | Title | Credit | sha256 |
|---|---|---|---|---|
| gpa-cavitating-nodules-ct | https://pmc-oa-opendata.s3.amazonaws.com/PMC13571760.1/cureus-0018-00000114445-i03.webp | CT chest showing multiple bilateral cavitary pulmonary nodules in granulomatosis with polyangiitis (Figure 3) | CT: Cureus 2026;18(8):e114445, CC BY 4.0, via PMC | c11c2e109063781afa67e4fdd3f062fe7dd994386486c071d17d0522c4c43c7d |

licence_code "CC BY" read from the S3 .json. 1600 x 1234 px. Checked by eye: no text, no face. sha256 not used by any
other note (grepped).

## Drafting notes (builder, 15 Dec 2026)

- Tuning: 4 sections, 38 blocks, 7 questions (1, 2, 2, 2), 16 cards (4, 3, 4, 5), 1 picture, 0 lessons.
  Warm-up: `q-vca-size`, `q-vca-gpa`.
- Cross-reference: `b-vca-induce` points in words to the note on rapidly progressive GN (`gn-rpgn`, ch. 314), which
  carries the KDIGO 2024 kidney view. Kept consistent with it: rituximab-preferred groups, PEXIVAS reduced-dose
  steroid, plasma exchange "consider" above creatinine 3.4 mg/dL (300 micromol/L), MAINRITSAN.

## Verify

1. EULAR 2022 AAV update: rituximab with GC preferred for non-severe GPA/MPA (methotrexate or mycophenolate as
   alternatives); maintenance 24 to 48 months; plasma exchange "may be considered" for creatinine above 300 micromol/L;
   EULAR does not recommend routine PLEX for alveolar haemorrhage (note text gives the KDIGO DAH wording only).
2. Cyclophosphamide "or the two together" for very high creatinine: KDIGO 2024 practice point; exact threshold left out.
3. Avacopan dose 30 mg twice daily; ADVOCATE non-inferior 26 weeks, superior 52 weeks.
4. Rituximab regimens (375 mg/m2 weekly x4, or 1 g x2 two weeks apart); RAVE better in relapsing disease; CYCLOPS.
5. EGPA: MPO-ANCA in about a third; eosinophils "often above 1,500 per microlitre"; mepolizumab 300 mg every 4 weeks
   (MIRRA); MANDARA 2024 benralizumab non-inferior.
6. "Relapses in up to half of GPA within five years": from memory.
7. ACR/EULAR 2022 GPA items as summarised in words (PR3 +5, nasal, cartilage, nodules/cavity, granuloma; MPO and
   eosinophilia subtract).
8. India block: claim that biosimilar rituximab lowered costs and IV cyclophosphamide remains the commonest induction
   in Indian centres is general knowledge, no study cited; reviewer to soften if needed.
9. q-vca-suspect: PR3-ANCA positivity in endocarditis (reported, usually PR3; falls with treatment).

## Review (reviewer agent, 15 Dec 2026)

Confirmed: CHCC 2012 groups and single-organ/probable-cause categories; ACR/EULAR 2022 GPA items (PR3 +5, nasal +3,
cartilage +2, nodules/cavity +2, granuloma +2, MPO -1, eosinophils -4); EULAR 2022 AAV (RTX for non-severe, MTX/MMF
alternatives; maintenance 24 to 48 months; PLEX "may be considered" above 300 micromol/L); KDIGO 2024 (RTX-preferred
groups, PLEX for creatinine above 3.4 mg/dL, dialysis, DAH with hypoxaemia); PEXIVAS; ADVOCATE (30 mg bd, non-inferior
26 wk, superior 52 wk); RAVE, RITUXVAS, CYCLOPS, MAINRITSAN; MIRRA mepolizumab 300 mg q4w; MANDARA 2024. Guillevin L
et al. Medicine (Baltimore) 2005;84:313-22 confirmed (PubMed 16148731). Consistent with gn-rpgn. Items 6 and 8 kept
as general statements (no number beyond "up to half"). No changes needed.
