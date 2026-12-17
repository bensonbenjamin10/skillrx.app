# Media plan: Toxoplasmosis (Harrison's 21e ch. 228, topic 1 of 1)

Wave 3 light note, pages 1756 to 1762. One picture, no video, no lesson (the HIV opportunistic infections note
already carries the case lesson for that area).

- `h-toxo-basics`: none. Serology and the life cycle are text.
- `h-toxo-preg`: none. Treatment is a table; a congenital CT with calcifications was not sought within the cap.
- `h-toxo-eye`: `b-toxo-fundus`, a fundus photograph of active toxoplasma retinochoroiditis near the macula. It shows
  the yellow-white focus of retinal necrosis; it does not show an adjacent old scar, so the caption names the scar
  as the classic pairing rather than claiming it is visible.
- `h-toxo-hiv`: none. The ring-lesion MRI and the toxoplasma vs lymphoma vs PML table are in 'Opportunistic
  infections and cancers in HIV' (hiv-opportunistic-infections); cross-referred, not repeated.

Cross-refers: 'Opportunistic infections and cancers in HIV' (CD4 under 100, multiple ring lesions, 6 weeks,
biopsy if no response by 2 weeks: matched here); NACO co-trimoxazole prophylaxis thresholds match 'Pneumocystis
pneumonia: with and without HIV'.

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
| --- | --- | --- | --- | --- |
| toxo-retinochoroiditis-fundus | https://pmc-oa-opendata.s3.amazonaws.com/PMC6447139.1/cureus-0011-00000004001-i01.jpg | Active toxoplasma retinochoroiditis near the macula, fundus photograph (Figure 1) | Photo: Cureus 2019;11(2):e4001, CC BY 4.0, via PMC | 2358a35722eedb7d026dfdbca72b5ba03fb9e5a9bb462c45ec310607ebfd3100 |

Licence checked in the S3 copy's JSON: license_code "CC BY". 800 x 533 px. Looked at: fundus only, no face, no
brand.

## Drafting notes (builder, 17 Dec 2026)

- Source: Harrison's 21e ch. 228. Original writing; guidelines by name.
- Counts: 4 sections, 21 blocks, 5 questions (1, 1, 0, 3), 11 cards (3, 3, 1, 4 by section), 1 picture, no lesson.

## Verify

1. Transmission by trimester (about 15% first, over 60% third); amniotic fluid PCR from 18 weeks.
2. Spiramycin before about 18 weeks; pyrimethamine-sulfadiazine-folinic acid after, or once fetal infection is
   confirmed; pyrimethamine avoided in the first trimester; infant treatment 12 months.
3. High IgG avidity excludes infection in the previous 3 to 4 months (kit-dependent: 12 to 16 weeks).
4. NIH/CDC OI guideline doses: pyrimethamine 200 mg load then 50 mg (under 60 kg) or 75 mg (60 kg and over);
   sulfadiazine 1000 or 1500 mg every 6 hours; leucovorin 10 to 25 mg daily; TMP-SMX 5/25 mg/kg twice daily;
   at least 6 weeks; maintenance stopped at CD4 over 200 for over 6 months on ART.
5. Ocular toxoplasmosis: prednisolone started after 24 to 72 hours of antiparasitic cover; intravitreal clindamycin.
6. India: standalone pyrimethamine and sulfadiazine scarce; NACO 2021 wording on co-trimoxazole for toxoplasma
   encephalitis treatment; no routine antenatal toxoplasma screening in India (FOGSI/ICMR).
7. Singh S et al, PLoS Negl Trop Dis 2014: seroprevalence about 22% overall, highest in the south.

## Review (reviewer agent, 17 Dec 2026)

Read end to end: coherent. Picture looked at (/tmp/media-228 i01, sha256 matches the block, 800 x 533; S3 JSON
license_code "CC BY"; Cureus 2019;11(2):e4001, "Primary acquired toxoplasma retinochoroiditis", Fig 1 caption: active
retinitis of 2-3 disc diameters over the macula). Caption and alt corrected: lesion is over the macula, and this is a
primary acquired case, so no old scar is visible.

Verify list:
1-2. Transmission by trimester and spiramycin before about 14-18 weeks / pyrimethamine-sulfadiazine-folinic acid
   after or with fetal infection, amniotic PCR from 18 weeks, infant 12 months: consistent with CDC/ACOG and
   Montoya-Remington; kept.
3. Avidity: kit-dependent 12-16 weeks; "at least 3 to 4 months" kept.
4. NIH OI (Toxoplasma gondii, clinicalinfo.hiv.gov): pyrimethamine 200 mg then 50 / 75 mg by weight,
   sulfadiazine 1000 / 1500 mg q6h, TMP-SMX 5/25 mg/kg BID, 6+ weeks, stop maintenance CD4 >200 for >6 months:
   confirmed.
5. Prednisolone after 24-72 h; intravitreal clindamycin: standard; kept.
6. NACO 2021 PDF fetched but its toxoplasma table (4.2.8) was not readable: wording changed to "Indian ART centres
   commonly treat" with co-trimoxazole as "an accepted alternative in the NIH guideline". STILL UNCERTAIN: NACO's
   exact regimen. CPT threshold aligned to "CD4 below 350" as in the PCP note.
7. Singh S et al, PLoS Negl Trop Dis 2014;8(3):e2737: 22.4% overall, highest in the south: confirmed.
