# Media plan: paraneoplastic neurological syndromes (topic 1 of 1, Harrison's 21e ch. 94)

Wave 3 light note. One line per level-1 section: the media it carries, or none and why. 0 pictures, no video, no
active lesson.

- `h-pns-two`: none. The mechanism contrast is a table.
- `h-pns-patterns`: one picture, `b-pns-lems-ncs` (kind scan), after `b-pns-lems`: ulnar CMAP that more than doubles after 10 s of exercise in Lambert-Eaton. Added in the picture pass, 18 Dec 2026; licence agreement, LEGAL-PENDING (CC BY-NC-ND). Opsoclonus still needs video; none sought.
- `h-pns-hunt`: none. The tumour search is a table; a PET image would be decorative.

## Pictures to import

| Library id | S3 file URL | Title | Credit | sha256 |
| --- | --- | --- | --- | --- |
| lems-post-exercise-cmap | https://pmc-oa-opendata.s3.amazonaws.com/PMC12968433.1/ACN3-13-641-g001.jpg | Ulnar motor nerve study: small CMAP that more than doubles after 10 s of exercise (Figure 1) | Nerve study: Ann Clin Transl Neurol 2026;13(3):641-2, CC BY-NC-ND 4.0, via PMC (licence agreement, LEGAL-PENDING) | 4329a50c24d020f89ad44a71d012baccb4582b51d69e6b95de08c55411ecce5a |

## Drafting notes (builder, 17 Dec 2026)

- Source: Harrison's 21e ch. 94, pages 728 to 735. Original writing; guidelines named only.
- Tuning: 3 sections, 21 blocks (18 non-heading), 5 questions (1, 2, 2), 10 cards (2, 4, 4), 0 pictures, 0 lessons.
  Warm-up: `q-pns-lems`, `q-pns-ici`.
- Not repeated (cross-referred by exact title): the antibody-syndrome-tumour table, PNS-Care 2021 scoring and the
  repeat-screening interval are in "Paraneoplastic syndromes: hormones, blood and the neurological picture"; Graus
  2016 criteria, NMDA receptor, LGI1 and CASPR2 encephalitis and their treatment are in "Autoimmune encephalitis and
  acute encephalitis syndrome in India". This note adds the bedside patterns, Lambert-Eaton, the tumour search by
  antibody and checkpoint-inhibitor neurotoxicity.

## Verify

1. VGCC Lambert-Eaton: SCLC in about half of patients (50 to 60%).
2. Post-exercise CMAP increment over 100% (some labs use over 60%) after 10 seconds of exercise.
3. Amifampridine availability in India (may be unavailable; 3,4-DAP imported).
4. KLHL11 rhombencephalitis with testicular seminoma (Mandel-Brehm 2019; PNS-Care 2021 high-risk antibody).
5. Tr (DNER) and Hodgkin lymphoma; recoverin and SCLC in cancer-associated retinopathy.
6. Checkpoint-inhibitor myasthenia: overlap with myositis and myocarditis, onset usually within the first 3 months
   (ASCO 2021).
7. EFNS 2011 tumour screening guideline (Titulaer et al.).
8. India block: Kannoth S, Ann Indian Acad Neurol 2012 reference title and year; false-positive line blot results
   for Yo and Hu at low intensity (reported in several series, e.g. Déchelotte 2020 for blot specificity).

## Review (reviewer agent, 17 Dec 2026)

Checked against PNS-Care 2021 (Graus et al., Neurol Neuroimmunol Neuroinflamm 2021), Graus 2016, ASCO irAE 2021, and
for consistency with "Paraneoplastic syndromes: hormones, blood and the neurological picture" and "Autoimmune
encephalitis and acute encephalitis syndrome in India".

- Confirmed: Verify 1 (VGCC LEMS with SCLC in about half; PNS-Care intermediate risk, matching the paraneo note); 2
  (post-exercise increment over 100% classic, over 60% used by some labs); 4 (KLHL11 is a PNS-Care high-risk antibody,
  seminoma); 5 (Tr/DNER with Hodgkin; recoverin with SCLC); 6 (checkpoint myasthenia with myositis and myocarditis,
  usually within weeks to 3 months); 8 (Kannoth S. Paraneoplastic neurologic syndrome: a practical approach. Ann Indian
  Acad Neurol 2012;15:6-12, PMC3299076).
- Fixed: `b-pns-kinds` called GABA-B and AMPA "high" cancer risk; PNS-Care puts them at intermediate risk and the
  sister notes say "about half". Now "GABA-B and AMPA in about half (PNS-Care intermediate risk); LGI1 rarely".
- Still uncertain: Verify 3 (amifampridine availability in India) is not stated in the note, so nothing to fix.
  Verify 7 (EFNS 2011) is cited only as a guideline name and is correct.
