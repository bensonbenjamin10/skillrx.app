# Media plan: ra-biologics-jak (topic 3 of 3: Rheumatoid arthritis, biologics, JAK inhibitors and starting them safely)

Harrison's 21e ch. 358, pages 2751-2765. 1 picture placed. This topic holds the chapter's one active lesson
(`b-rab-lesson`, "Starting a biologic safely in India": drug choice against ORAL Surveillance risks, screening, latent TB,
vaccines, TB on anti-TNF; 5 steps, 7 minutes).

- `h-rab-drugs`: none. A class table teaches it; a mechanism schematic would need redrawing and adds little.
- `h-rab-screen`: one picture. `b-rab-miliary-image`, after `b-rab-tb`: chest X-ray of miliary TB in a patient on
  infliximab whose pre-treatment IGRA was negative. Why: shows the disseminated TB that anti-TNF drugs unmask, and that a
  negative screen does not remove the risk. The patient had ulcerative colitis, not RA; the caption says so.
- `h-rab-jak`: none. A herpes zoster photograph on a JAK inhibitor was searched for (Europe PMC, CC BY) and not found; the
  trial result is numbers, carried in text and a table.
- `h-rab-special`: none. Biosimilars, pregnancy and surgery are rules; tables carry them.

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
|---|---|---|---|---|
| ra-miliary-tb-infliximab | https://pmc-oa-opendata.s3.amazonaws.com/PMC13741322.1/cureus-0018-00000117581-i01.webp | Chest X-ray: miliary pulmonary tuberculosis during infliximab therapy (Figure 1) | X-ray: Cureus 2026;18(10):e117581, CC BY 4.0, via PMC | 533f24642d7a3aa74c5ca7442a6b7b85c4301d529f8e4af70991a679ffe8c66e |

Licence checked in the article's S3 .json (`license_code` "CC BY"). Size 1600x1412. No faces or brand names. The sha256
is not used by another note.

## Drafting notes (builder, 15 Dec 2026)

- Own words, from knowledge of the chapter and the named guidelines; no block-level pages. Cross-refers to the
  tuberculosis notes (`tb-diagnosis` latent TB section, `tb-treatment-prevention`) in text.
- Tuning: 8 questions (2 per section), 17 cards (5, 5, 3, 4), 1 picture, 1 lesson of 5 steps and 7 minutes. Warm-up
  `q-rab-latent`, `q-rab-oral`.

## Verify

1. ORAL Surveillance (Ytterberg, NEJM 2022;386:316-26): about 4,362 patients, 50 or older with at least one CV risk
   factor; MACE HR 1.33 (95% CI 0.91 to 1.94), cancer HR 1.48 (1.04 to 2.09); excess concentrated in 65 or older and
   smokers (post hoc analyses); higher PE and mortality at 10 mg.
2. FDA September 2021 boxed warning and restriction to patients after one or more TNF blockers; EMA PRAC 2022 wording
   (65 or older, current or past long-time smokers, CV or cancer risk: only if no suitable alternatives).
3. TB: reactivation usually in the first 3 to 6 months; risk ranking (monoclonal TNF > etanercept > abatacept, IL-6,
   rituximab); start biologic after at least one month of TPT (various guidelines say 1 month; some allow earlier).
4. NTEP 2021 TPT guidelines: "patients initiating anti-TNF treatment" among groups to test for TBI and treat; regimens
   6H, 3HP (and 4R in some settings). Indian biologic registry TB reports (stated generally).
5. HBV: anti-HBc positive on rituximab needs prophylaxis; with other drugs monitoring is an alternative (AASLD/EASL and
   ACR 2021).
6. ACR 2022 vaccination guideline: recombinant zoster for adults 18 or older on immunosuppression; live vaccines at least
   4 weeks before; vaccinate before rituximab.
7. JAK zoster about twice biologics, highest in Asian (Japanese, Korean) patients.
8. NOR-SWITCH (Jørgensen, Lancet 2017) single switch from originator infliximab to CT-P13.
9. India's first adalimumab biosimilar approved and launched in 2014; Jani RH et al., Int J Rheum Dis 2016 citation;
   CDSCO/DBT Guidelines on Similar Biologics 2016 (a revised version may have been issued; check).
10. Pregnancy: TNF inhibitors can continue (ACR 2020), certolizumab throughout; rituximab, tocilizumab, abatacept stopped
    at conception; JAK avoid. Infants exposed in the third trimester: no live vaccines (BCG) for 6 months, certolizumab
    apart.
11. ACR/AAHKS 2022 perioperative: continue csDMARDs; biologics timed to end of cycle; JAK inhibitors held 3 days; restart
    about 14 days; usual daily steroid dose rather than stress dose.

## Review (reviewer agent, 15 Dec 2026)

- Confirmed: ORAL Surveillance (Ytterberg, NEJM 2022; 4,362 patients; MACE HR 1.33, cancer HR 1.48); FDA Sept 2021 (after one or more TNF blockers); EMA PRAC Oct 2022, binding EC decision 2023 (65 or older, long-time smokers, CV or cancer risk: only if no suitable alternative; caution in VTE risk; lower dose); EULAR 2022 JAK wording; NTEP 2021 TPT (anti-TNF among groups tested and treated; 6H, 3HP); TB consistency with tuberculosis, tb-diagnosis, tb-treatment-prevention (anti-TNF screening, TPT regimens) checked, no contradiction; ACR 2021 HBV (anti-HBc on rituximab: prophylaxis); ACR 2022 vaccines (RZV 18 or older, live vaccines 4 weeks before); ACR 2020 pregnancy and 6-month live-vaccine rule; ACR/AAHKS 2022 (JAK 3 days, restart about 14 days); NOR-SWITCH; Zydus adalimumab biosimilar 2014; Jani, Int J Rheum Dis 2016.
- Fixed: EMA row dated "2022 to 2023" (PRAC 2022, EC decision 2023).
- Uncertain: CDSCO issued a revised similar-biologics guideline in 2025 (draft status unclear); the note cites the 2016 version only.
