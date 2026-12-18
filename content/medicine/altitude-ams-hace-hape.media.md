# Media plan: altitude illness (topic 1 of 1, Harrison's 21e ch. 462)

Wave 3 light note. One line per level-1 section: the media it carries, or none and why. 1 picture, no video, no
active lesson (the decisions are short and covered by questions).

- `h-alt-why`: none. Physiology is short text; the three illnesses are a table.
- `h-alt-ams`: none. Lake Louise is a score (table); an MRI of HACE would not change bedside action.
- `h-alt-hape`: `b-alt-hape-xray`, a chest film of HAPE. It teaches that HAPE looks like pneumonia or heart failure on
  film (patchy bilateral shadows, normal heart, no effusion), which is the mistake the pearl warns about.
- `h-alt-india`: none. Advice and programmes are text.

## Pictures to import

| Library id | S3 file URL | Title | Credit | sha256 |
| --- | --- | --- | --- | --- |
| hape-chest-xray | https://pmc-oa-opendata.s3.amazonaws.com/PMC6110567.1/PAMJ-30-43-g001.jpg | Chest X-ray in high-altitude pulmonary oedema, bilateral patchy infiltrates (Figure 1) | Radiograph: Pan Afr Med J 2018;30:43, CC BY 2.0, via PMC (licence agreement, LEGAL-PENDING) | 8151dbde0a8cf8acab786db306b98137eb2d0220f82a3e03b2676bd2aa8698d2 |

Licence read from the PMC S3 .json: license_code "CC BY"; the article text gives version 2.0 (see Review). Size 711 x 546. No face, no brand name, no patient
identifier (side marker "R" only). Not used by any other note (sha256 grep). A 600 px HAPE film (PMC3984695) was
rejected as under 640 px.

## Drafting notes (builder, 17 Dec 2026)

- Source: Harrison's 21e ch. 462, pages 3617 to 3622. Original writing; guidelines named only.
- Tuning: 4 sections, 22 blocks, 4 questions (0, 2, 1, 1), 11 cards (3, 4, 2, 2). Warm-up: `q-alt-prevent`,
  `q-alt-hape`.
- Not repeated here: frostbite and hypothermia at altitude, in "Hypothermia and frostbite: staging, rewarming, ECLS and
  saving the fingers".

## Verify

1. WMS 2024 update: acetazolamide prophylaxis 125 mg twice daily (started the day before); treatment 250 mg twice
   daily; dexamethasone 4 mg 6-hourly for AMS, 8 mg then 4 mg 6-hourly for HACE; nifedipine 30 mg ER 12-hourly for
   HAPE treatment and prevention; tadalafil 10 mg twice daily for prevention; risk categories and 500 m/day rule
   above 3,000 m with a rest day every 3 to 4 days.
2. Lake Louise 2018: four items (headache, GI, fatigue, dizziness), score 3 or more with headache; 3 to 5 mild, 6 to
   9 moderate, 10 to 12 severe; sleep item removed.
3. HACE MRI: T2 signal in the splenium of the corpus callosum; microhaemorrhages on SWI.
4. HAPE descent target "at least 1,000 m" (WMS says descend 300 to 1,000 m or until symptoms resolve?). Adjust.
5. Indian Army staged acclimatisation: stage I 2,700 to 3,600 m for 6 days, stage II 3,600 to 4,500 m for 4 days,
   stage III above 4,500 m (figures not stated in the note; check the description).
6. Ladakh health department advisory: rest 48 hours (some sources say 36 to 48 hours) after flying into Leh.
7. Kailash Mansarovar Yatra: medical screening in Delhi (DHLI and ITBP base hospital) and en route (Gunji); Dolma La
   pass about 5,600 m.
8. Amarnath cave about 3,880 m; compulsory health certificate from authorised doctors.
9. Re-entry HAPE described in Ladakhi residents returning from lower altitude.
10. Leh altitude about 3,500 m.

## Review (reviewer agent, 17 Dec 2026)

1. WMS 2024 update (Luks et al., Wilderness Environ Med 2024; summary in PMC11855094): acetazolamide 125 mg 12-hourly
   prevention, 250 mg 12-hourly treatment; dexamethasone 4 mg 6-hourly (AMS), 8 mg then 4 mg 6-hourly (HACE);
   nifedipine 30 mg ER 12-hourly; tadalafil for prevention; acetazolamide no longer advised for HAPE; oxygen first,
   nifedipine only when oxygen is unavailable. Consistent with the note.
2. Lake Louise 2018 (Roach et al., High Alt Med Biol 2018): four items, score 3 or more with headache, severity bands,
   sleep item removed. Confirmed.
3. HACE MRI (splenium T2, SWI microbleeds): standard; kept.
4. FIXED. HAPE descent now "300 to 1,000 m, or until symptoms resolve", oxygen first; a patient improving on oxygen
   with close follow-up may not need descent (WMS).
5. Army staging (about 2,700-3,600 m, then 3,600-4,500 m): consistent with Indian military literature; kept generic.
6. FIXED. 48-hour acclimatisation in Leh is mandatory for tourists (leh.nic.in; The Wire), not just advised.
   India block, its source line and q-alt-leh updated.
7-10. Kailash and Amarnath screening, re-entry HAPE, Leh 3,500 m: kept as stated.
Picture: LOOKED at it (bilateral patchy nodular shadows, mid and lower zones, normal heart, "R" marker only; alt and
caption match). LICENCE FIXED: the article text states CC BY 2.0 (creativecommons.org/licenses/by/2.0), not 4.0;
2.0 is not on our licence list, so per the image register rule the block is now licence "agreement", agreement
"LEGAL-PENDING", credit "Radiograph: Pan Afr Med J 2018;30:43, CC BY 2.0, via PMC". The import step must import it
that way. The image-register row for hape-chest-xray still says CC BY 4.0 / Stated open and needs correcting to
CC BY 2.0 / Needs clearance (not edited by the reviewer).
