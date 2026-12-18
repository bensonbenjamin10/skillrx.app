# Media plan: Meningococcal disease, meningococcaemia, contacts and vaccines (ch. 155, topic 1 of 1)

One line per level-1 section: what media it has, or none and why (`docs/agents/content-media.md` §1). 2 pictures
placed, no video, 1 active lesson (`b-mgc-lesson`, closing `h-mgc-contacts`): the student with meningococcaemia, his
first dose, the deferred tap, who of his contacts needs prophylaxis, and which drug. The chapter's only lesson.

- `h-mgc-organism`: none. A Gram stain of gram-negative diplococci is already in `mening-bacterial`
  (`mening-meningococcus-gram`); not repeated.
- `h-mgc-sepsis`: two pictures, one patient (same article, two figures).
  1. `b-mgc-pf-image`, after `b-mgc-pathophys`: retiform purpura over the trunk and all four limbs on day 1 of
     meningococcal sepsis (kind photo). Teaches what purpura fulminans looks like, beyond the petechial rash shown in
     `mening-bacterial`. Groin masked by the authors; no face; no brand readable.
  2. `b-mgc-necrosis-image`, after `b-mgc-management`: dry necrosis of the fingers and feet on days 18 to 19 (kind
     photo). Teaches the outcome and why amputation waits for demarcation.
- `h-mgc-contacts`: none. Who gets prophylaxis and which drug are a text, a table and the lesson.
- `h-mgc-vaccines`: none. Vaccines are text; nothing to see.

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
|---|---|---|---|---|
| meningococcal-purpura-fulminans-body | https://pmc-oa-opendata.s3.amazonaws.com/PMC12334115.1/cureus-0017-00000087617-i01.jpg | Purpura fulminans: retiform purpura over the trunk and limbs in meningococcal sepsis (Figure 1) | Photo: Cureus 2025;17(7):e87617, CC BY 4.0, via PMC | fd33b2117571266106dff994af77380df7aa3701c62bf045da6d8ec310d343a8 |
| meningococcal-purpura-fulminans-necrosis | https://pmc-oa-opendata.s3.amazonaws.com/PMC12334115.1/cureus-0017-00000087617-i02.jpg | Purpura fulminans: necrosis of the fingers and feet after meningococcal sepsis (Figure 2) | Photo: Cureus 2025;17(7):e87617, CC BY 4.0, via PMC | 7788837fb7a58208f550df8fbd6077155399d8fe59264cb1ff568b008563d14d |

750 × 947 px and 750 × 384 px. Licence checked in the PMC open-data JSON: `license_code` "CC BY" (article: meningococcal
purpura fulminans in an unvaccinated adult). Source captions: Fig 1, diffuse purpuric rash with violaceous macules
and patches in a reticular pattern, hospital day 1; Fig 2, necrosis of the digits of both hands and of the feet, days
18 to 19. The patient wears a wristwatch in Fig 1; no brand is legible.

## Drafting notes (builder, 17 Dec 2026)

- Source: Harrison's 21e, chapter 155; `source.pages` 1225 to 1233 (whole chapter). No block-level pages, figures
  or quotations.
- Cross-references, not repeated: CSF findings, empirical meningitis regimens and dexamethasone, and the short
  contact paragraph in `mening-bacterial`; sepsis bundles in `sepsis-management`. This note owns the detail of
  prophylaxis, vaccines, eculizumab and Hajj. Doses agree with `mening-bacterial` (ciprofloxacin 500 mg once,
  rifampicin 600 mg 12-hourly for 2 days, ceftriaxone 250 mg IM).
- Tuning: 4 sections, 38 blocks, 9 questions (2, 2, 2, 3), 18 cards (4, 5, 4, 5), 2 pictures, 1 lesson (4 steps).

## Verify

1. Complement inhibitor risk "about 1,000 to 2,000 times" (CDC/ACIP); MenACWY and MenB at least 2 weeks before the
   first dose; antibiotic prophylaxis if not; "many centres keep long-term penicillin" (UK practice).
2. CDC 2024 guidance on ciprofloxacin-resistant serogroup Y: avoid ciprofloxacin where at least 2 resistant cases
   and 20% or more of cases in a catchment over 12 months; azithromycin 500 mg once as an alternative; ceftriaxone
   preferred in pregnancy (CDC). UKHSA uses ciprofloxacin at all ages and in pregnancy.
3. CDC prophylaxis groups (childcare contacts; flights of 8 hours or more seated beside the patient). Ceftriaxone
   125 mg under 15 years per CDC.
4. NICE NG240 (2024) pre-hospital benzylpenicillin doses: 1.2 g adult, 600 mg 1 to 9 years, 300 mg under 1 year;
   7-day course for meningococcal disease.
5. Early-sign study: Thompson MJ et al. Lancet 2006 (leg pain, cold hands and feet, abnormal skin colour in the
   first 12 hours, children).
6. Blood culture yield "about half before antibiotics"; household risk "several hundred times".
7. ACIP schedules: MenACWY at 11 to 12 with a booster at 16; MenB 16 to 23 by shared decision; high-risk MenACWY 2
   doses 8 weeks apart with a booster every 5 years; MenABCWY licensed 2023 (Penbraya) and 2025 (Penmenvy).
8. Saudi Hajj rules: MenACWY for pilgrims 1 year and over, at least 10 days before arrival; conjugate valid 5
   years, polysaccharide 3 years (2024 requirements). CDC HAN May 2024 on serogroup W after Umrah.
9. India outbreaks: Delhi 2005 to 2006 (serogroup A), Meghalaya and Tripura 2008 to 2009. NCDC "CD Alert" source line
   is a best guess at title: confirm or replace. NmCV-5 (MenFive) WHO prequalification July 2023.
10. IAP ACVIP stance (high-risk, travel, outbreaks only): confirm current IAP guidebook wording.

## Review (reviewer agent, 17 Dec 2026)

Pictures: both Cureus figures looked at against captions; retiform purpura over trunk and limbs (day 1) and
digital and foot necrosis (days 18 to 19) match. No face, no legible brand. Kept.

Confirmed: 1. CDC: complement inhibitor risk 1,000 to 2,000-fold; MenACWY and MenB at least 2 weeks before the
first dose, antibiotic cover if not (ACIP 2020). 2. CDC 2024 ciprofloxacin-resistance threshold (2 or more
resistant cases and 20% or more in 12 months); azithromycin 500 mg alternative. 3. Ceftriaxone 125 mg under 15
years, rifampicin 10 mg/kg (5 mg/kg under 1 month), flights of 8 hours or more: CDC. Fixed: UKHSA ciprofloxacin
doses for children are by age, not weight. 4. NICE NG240 benzylpenicillin 1.2 g / 600 mg / 300 mg; 7 days.
5. Thompson, Lancet 2006. 7. ACIP schedules; Penbraya Oct 2023, Penmenvy Feb 2025. 8. Saudi MoH: MenACWY from age
1, at least 10 days before arrival, conjugate 5 years, polysaccharide 3 years; CDC HAN 2024 serogroup W after
Umrah. 9. Delhi 2005 (serogroup A), Meghalaya/Tripura 2008 to 2009; MenFive WHO PQ July 2023. Fixed: the
guessed "CD Alert" source title replaced by a plain outbreak-investigation source. 10. IAP stance: general,
kept.
Consistent with `mening-bacterial` doses (ciprofloxacin 500 mg, rifampicin 600 mg 12-hourly x2 days,
ceftriaxone 250 mg IM); duration "usually 7 days" sits within its 5 to 7 days.
Still uncertain: none material.
