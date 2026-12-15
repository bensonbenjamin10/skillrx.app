# Media plan: osteomyelitis (Harrison's 21e ch. 131, topic 1 of 1)

One line per level-1 section: what media it has, or none and why. 1 picture placed, no video, 1 active lesson.

- `h-om-how`: none found. Wanted: a plain film of chronic osteomyelitis showing sequestrum and involucrum. Candidates
  seen (a clavicle CT, a photographed femur CT film) were too hard to read to teach.
- `h-om-dx`: none. An MRI of marrow oedema would help; the candidate seen (calcaneal MRI, PMC12967787) was too dark to
  show the sign.
- `h-om-vert`: one picture and the chapter's active lesson.
  1. `b-om-pott-ct` after `b-om-vert-table`: coronal and sagittal CT of T10-T11 tuberculous spondylodiscitis
     (kind: scan). Teaches destruction of two adjacent bodies around one disc at the commonest TB level.
  2. `b-om-lesson`: back pain with fever on dialysis: blood cultures and MRI first, sort pyogenic versus TB features,
     biopsy before antibiotics, 6 weeks.
- `h-om-foot`: none. Probe-to-bone is a bedside act; a photo would add little; the diabetic foot note has the foot.
- `h-om-rx`: none. OVIVA is a trial result.

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
|---|---|---|---|---|
| pott-spine-t10-t11-ct | https://pmc-oa-opendata.s3.amazonaws.com/PMC8465804.1/pathogens-10-01158-g001.jpg | CT of tuberculous spondylodiscitis at T10-T11 (Figure 1) | CT: Pathogens 2021;10(9):1158, CC BY 4.0, via PMC | b3b5345760d4bdc9b52ac5368c484b26045faa0e50f362618e7da257fba07316 |

790 × 417 px. Licence checked in the PMC open-data JSON: `license_code` "CC BY". sha256 not already used in
content/medicine. Source caption: "Computed-tomography scan of chest showing T10–T11 discitis and osteomyelitis.
(A) Coronal view with red, interrupted circle highlighting destructive changes to vertebral bodies. (B) Sagittal
view." (article: "Pott Disease: A Tale of Two Cases").

## Drafting notes (builder, 15 Dec 2026)

- Source: Harrison's 21e, chapter 131; `source.pages` 1046 to 1053 (whole chapter). No block-level pages, figures or
  quotations. Diabetic foot grading cross-referred to `dmc-nerve-foot-heart` (consistent: 6 weeks without resection,
  about 3 weeks after minor amputation with infected margin); TB regimens to the TB treatment note; PJI to
  `septicarthritis-joint-infection`.
- Tuning: 5 sections, 37 blocks, 8 questions (1, 2, 2, 1, 2), 17 cards (5, 2, 5, 2, 3), 1 picture, 1 active lesson.

## Verify

1. X-ray lag 10 to 14 days and 30 to 50% mineral loss.
2. Children's acute haematogenous osteomyelitis total duration "about 3 to 4 weeks" with early oral switch.
3. IDSA 2015 vertebral osteomyelitis: blood cultures, ESR/CRP, MRI; no biopsy if S. aureus, S. lugdunensis or Brucella
   bacteraemia; hold antibiotics if stable and neurologically intact; 6 weeks (Bernard, Lancet 2015, 6 vs 12 weeks).
   S. aureus "about half" of pyogenic cases; fever absent in about half.
4. TB versus pyogenic imaging table (disc, levels, abscess wall, posterior elements).
5. Spinal TB duration "commonly about 12 months" (Index-TB 2016 and NTEP extension of continuation phase); check the
   TB treatment note for consistency.
6. IWGDF/IDSA 2023: ulcer size over 2 cm², ESR above about 70 mm/h, antibiotics-alone criteria, durations.
7. OVIVA figures: 1,054 patients, failure 13.2% oral versus 14.6% IV at one year.
8. Linezolid blood count monitoring after 2 weeks; ICMR AMRSN fluoroquinolone resistance in gram-negative rods.

## Review (reviewer agent, 15 Dec 2026)

Confirmed: IDSA 2015 native vertebral osteomyelitis (Berbari, CID 2015): blood cultures, ESR/CRP, MRI; no biopsy with
S. aureus, S. lugdunensis or Brucella in blood and a fitting MRI; hold antibiotics if stable and neurologically intact;
6 weeks (Bernard, Lancet 2015, 6 vs 12 weeks non-inferior). PIDS/IDSA 2021 paediatric AHO: short IV then oral, about
3 to 4 weeks in all. IWGDF/IDSA 2023: probe-to-bone plus X-ray, ESR above 70 supports, MRI if doubt, antibiotics alone
for selected forefoot DFO, 6 weeks without resection, about 3 weeks with a positive margin, days if fully resected;
consistent with dmc-nerve-foot-heart. OVIVA (Li, NEJM 2019): 1,054 patients, failure 13.2% oral vs 14.6% IV.
Pyogenic vs TB imaging features (disc, levels, thin smooth abscess wall, posterior elements, thoracolumbar level)
match Indian series and Index-TB 2016.

Fixed:
- Spinal TB duration: aligned with tb-treatment-prevention (continuation phase lengthened, about 9 to 12 months in all),
  noting 12 months is common in India.

Still uncertain: X-ray mineral-loss figure (30 to 50%; some texts say 50 to 75%); linezolid count monitoring "after
2 weeks" (many advise weekly from the start); a few questions cite IDSA 2015 vertebral or OVIVA as reference for
non-vertebral facts (harmless, left).
