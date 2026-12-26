# Media plan: The unborn patient: growth, warning signs and treatment before birth

- `h-fet-dev`: none. Milestones and exposures are tables.
- `h-fet-well`: none. Causes, biophysical profile and Doppler are tables, with one algorithm.
- `h-fet-treat`: none. Drugs and procedures are tables.
- `h-fet-birth`: none. Birth planning and newborn care are tables.

## Coverage map

- Chapter 21 (fetal growth and development): periods, body and behaviour, cell growth phases, hormones, exposures: `b-fet-clocks` to `b-fet-terat`; later-life effects: `b-fet-later`
- Chapter 117 (the fetus): size and restriction, causes, wellbeing tests, Doppler, timing of birth, treatment through the mother: `b-fet-sga` to `b-fet-plan`, `b-fet-drugs`
- Chapter 118 (intervention and surgery): rules, procedures, trial results, new treatments: `b-fet-rules`, `b-fet-ops`, `b-fet-new`; birth planning: `b-fet-room`
- Left out: full obstetric management of FGR, red cell disease, hydrops and twins (obstetrics notes); newborn repair of gut defects ("nnec-gut-surgical"); genetics of dysmorphism ("genetics-basics-dysmorphology").

## Verify

Confirmed while building:
- Biophysical profile items and scores: ACOG summary in Am Fam Physician 2000;62:1184, read.
- MOMS 19+0 to 25+6 weeks: PMC13731810. TOTAL severe 40% against 15%: PMC13695672, PMC12279325. PLUTO survival gain not proven, kidneys often fail: PMC12805601, PMC11849326.
- Risdiplam before birth, one case: PMC12383597, PMC12404777. All-or-none and organ-forming weeks: PMC13455100.
- Thin-fat Indian baby: PMC10305862.
- Copied so that notes agree: birth timing, Doppler, MOMS shunt 40 against 82%, twin laser, arrhythmia drugs, adrenal hyperplasia, MTP and PCPNDT from the obstetrics notes "fgr-macrosomia-doppler", "fetdis-rhesus-hydrops-therapy", "twins-chorionicity-ttts", "embryo-development-milestones" and "teratol-drugs-in-pregnancy"; glucose times and thresholds from "nmet-idm-hypoglycaemia"; hernia and gastroschisis care from "nnec-gut-surgical"; catch-up growth from "growth-assessment-short-stature".

Reviewer (26 Dec 2026):
- Corrected: first kidney scan from "after the first 3 days" to after 48 hours, most units day 3 to 7; sooner for suspected outlet block or severe disease on both sides, PMC13551443. IAP 2022 only says to wait for good hydration.
- Corrected: spina bifida repair from "first 2 to 3 days" to within 48 to 72 hours, PMC13726821; the CNS guideline page is titled closure within 48 hours (title seen, text not opened).
- Walking at L4: wording softened (braces, wheelchair for distance, may fade in the teens). UNCHECKED, standard teaching.
- Confirmed: folic acid 4 to 5 mg after an affected pregnancy, to 12 weeks, PMC13893368. CMV test within 21 days, PMC13692381.
- Confirmed by arithmetic: 7 in 8 gain nothing from dexamethasone in adrenal hyperplasia.
- Added: `b-fet-liquor`. Lines for low and high liquor (2 cm or 5 cm; 8 cm or 24 cm) are UNCHECKED, standard teaching.
- UNCHECKED, standard teaching: order in which biophysical items are lost; fetal sleep of 20 to 40 minutes; response to sound and voice; phenytoin, tobacco and ACE inhibitor effects.
- AHA 2014 and ESC statements are still background only, not opened.

## Pictures to import

Added 26 Dec 2026 (this replaces "none" in the section lines above).

| Library id | S3 file | Title | Credit | sha256 | Where and why |
|---|---|---|---|---|---|
| paed-fgr-doppler-stages | https://pmc-oa-opendata.s3.amazonaws.com/PMC12984162.1/diagnostics-16-00806-g002.jpg | Doppler changes in fetal growth restriction, three vessels (Figure 2) | Doppler: Diagnostics (Basel) 2026;16(5):806, CC BY 4.0, via PMC | b4672ce90bcfb31e22ee7d2db3a02058c2cc86fff452f5ea75b58f0a27f93437 | after `b-fet-dop`: All the Doppler stages side by side |
| paed-iut-ascites-before-after | https://pmc-oa-opendata.s3.amazonaws.com/PMC12734964.1/life-15-01875-g003.jpg | Fetal ascites before and after transfusion in the womb (Figure 3) | Ultrasound: Life (Basel) 2025;15(12):1875, CC BY 4.0, via PMC | b5bea5e06ee07ed2739d235d71d05ee62c6db41090fbd6e0f4691cf19eb2b043 | after `b-fet-ops`: What a fetal transfusion can reverse |
| paed-mmc-repair-posterior-fossa | https://pmc-oa-opendata.s3.amazonaws.com/PMC13731810.1/cureus-0018-00000117452-i02.webp | Fetal posterior fossa before and after open repair of spina bifida (Figure 2) | Ultrasound: Cureus 2026;18(10):e117452, CC BY 4.0, via PMC | bd44bc35fcb770eb7298bcca80ee2f3dfd74a0231fa81eb318adea3e52f28fbc | after `b-fet-ops`: The hindbrain sign of spina bifida, and what repair before birth can change |
