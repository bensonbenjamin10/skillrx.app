# Media plan: pulmonic-ps-pr (chapter 267, topic 1 of 1)

One line per level-1 section: what media it has, or none and why (`docs/agents/content-media.md` §1). 1 picture
placed, no video, no active lesson. The chapter is a single page, so the topic is short on purpose (3 sections,
20 blocks, below the brief's usual 30): proportionate, as the task asked.

- `h-pul-ps`: one picture, `b-pul-cxr-image` after `b-pul-signs` (kind scan): a PA chest X-ray of severe valvar PS
  with the dilated pulmonary trunk dotted and the enlarged left pulmonary artery arrowed. Teaches post-stenotic
  dilatation with a normal heart size.
- `h-pul-balloon`: none. A balloon waist on angiography would help residents; none found within the time cap.
- `h-pul-pr`: none. The teaching is MRI volumes and murmur physiology; repaired-Fallot imaging is discussed in
  `achd-adult-congenital`.

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
| --- | --- | --- | --- | --- |
| pulmonary-stenosis-cxr-dilated-trunk | https://pmc-oa-opendata.s3.amazonaws.com/PMC11051131.1/jpm-14-00397-g019.jpg | Chest radiograph of severe pulmonary stenosis: enlarged pulmonary trunk and left pulmonary artery (Figure 19) | Chest X-ray: J Pers Med 2024;14(4):397, CC BY 4.0, via PMC | bb6d8981896d15a47d2e52791c11a8631a02b68aaeb537354135529ddb3d4af4 |

Licence read from the S3 article JSON: `license_code` "CC BY". 740 x 768 px. No faces or brand names.

## Drafting notes (builder, 17 Dec 2026)

- Source: Harrison's 21e chapter 267; `source.pages` is the single page 2004.
- Consistency: the pulmonary valve replacement thresholds after Fallot repair are stated once in
  `achd-adult-congenital` (table `b-achd-tof-pvr`) and repeated here in the same words and numbers.
- Tuning: 3 sections, 20 blocks, 6 questions (1, 3, 2), 12 cards (5, 3, 4), 1 picture. Warm-up `q-pul-click`,
  `q-pul-pr`. `highYield` false: a one-page chapter, less often examined than the left-sided valves.

## Verify

1. PS grading: mild under 3 m/s (under 36 mmHg), moderate 3 to 4 m/s (36 to 64), severe over 4 m/s (over 64 mmHg)
   (ESC 2021 VHD / ESC 2020 ACHD).
2. ESC 2020 ACHD: intervention for RVOTO at any level with peak gradient over 64 mmHg regardless of symptoms when RV
   function is normal (I); balloon valvuloplasty is the intervention of choice for valvar PS if anatomically
   suitable; lower gradients with symptoms, RV dysfunction, arrhythmia or R-L shunt.
3. Pulmonary ejection click softens on inspiration (mechanism as written).
4. "Suicide RV" after relief of severe PS: dynamic infundibular obstruction, beta-blocker.
5. Indian consensus (Saxena, Indian Pediatr 2019) on balloon valvotomy first for valvar PS; PM-JAY coverage stated
   generally.

## Review (reviewer agent, 17 Dec 2026)

Picture: viewed; PA film of a 31-year-old woman (PMC11051131 Fig 19): normal CTR, pulmonary trunk outlined by blue dots, enlarged left PA at red arrows. Alt and caption accurate. CC BY confirmed; sha256 and 740 x 768 re-checked.

No errors found. Confirmed: 1 (ESC 2020 ACHD grading); 2 (ESC 2020: intervene at peak gradient over 64 mmHg whatever the symptoms with normal RV function, I; balloon the intervention of choice; lower gradients with symptoms, RV dysfunction, arrhythmia or R-L shunt, IIa); 3; 4; 5. PVR thresholds after Fallot repair match `achd-adult-congenital` (RVEDVi 160, RVESVi 80 mL/m²); the ACHD table additionally lists RVSP above 80 mmHg, which does not contradict this note.
