# Media plan: intracerebral haemorrhage (chapter 428, topic 1 of 1)

One line per level-1 section: what media it has, or none and why. 1 picture placed, no video, 1 active lesson
(the chapter's only lesson).

- `h-ich-causes`: one picture, placed after `b-ich-causes-table`: plain CT of a hypertensive left putaminal
  haemorrhage (kind: scan). Teaches that fresh blood is bright on CT and what a deep hypertensive site looks like.
  A spot-sign CTA and a cerebellar haematoma were wanted too; Europe PMC search was failing (HTTP 503) during the
  build, so none placed. Add one at review if found.
- `h-ich-bundle`: none. Targets and a checklist; the table is the teaching, a picture would be decorative.
- `h-ich-reversal`: none. Drug choices are a table; no image teaches reversal. Active lesson `b-ich-lesson`
  (apixaban-associated ICH: BP target, reversal agent, bundle orders, hydrocephalus) closes this section.
- `h-ich-surgery`: none. A cerebellar haematoma CT would help (see above); prose and question carry it for now.

## Pictures to import

| Library id | S3 file URL | Title | Credit | sha256 |
|---|---|---|---|---|
| ich-putaminal-ct | https://pmc-oa-opendata.s3.amazonaws.com/PMC13507820.1/cureus-0018-00000113433-i01.webp | Non-contrast CT of a hypertensive left putaminal haemorrhage (Figure 1) | CT: Cureus 2026;18(7):e113433, CC BY 4.0, via PMC | 9af35564a3603981df26058c3717b560ab4661fb1bd0ef77d8bc7163f1f298bd |

## Drafting notes (builder, 15 Dec 2026)

- Source: Harrison's 21e, chapter 428; `source.pages` is the whole chapter, 3348 to 3352. Original wording; guidelines
  cited by name. One topic: the chapter is 5 pages.
- Cross-refers to stroke-recognition, stroke-acute-treatment, stroke-secondary-prevention and sah-aneurysmal.
- Tuning: 4 sections, 41 blocks, 9 questions (2, 2, 3, 2 per section), 17 cards (5, 4, 5, 3), 1 picture, 1 lesson.

## Verify

1. ICH share of stroke "about one in eight" in high-income countries and "about a fifth to a third" in Indian series;
   30-day case fatality "about four in ten".
2. ICMR-INDIAB (Anjana RM, Lancet Diabetes Endocrinol 2023): hypertension in about a third of adults (35.5%?).
3. AHA/ASA 2022 BP wording: SBP 150 to 220, target 140 with range 130 to 150; initial drop below 130 potentially
   harmful; start within 2 hours, target within 1 hour.
4. INTERACT3 bundle targets (glucose 6.1 to 7.8 / 7.8 to 10.0 mmol/L, antipyretic at 37.5 °C, INR below 1.5 within
   1 hour), 121 hospitals, common OR about 0.86, start within 6 hours.
5. INTERACT4 (NEJM 2024): prehospital BP lowering, no overall benefit; benefit in ICH, harm in ischaemic stroke.
6. ANNEXA-I numbers (haemostatic efficacy about 67% vs 53%; thrombotic events about 10% vs 6%; ischaemic stroke
   about 6.5% vs 1.5%; no difference in mRS or death). Current US and Indian availability of andexanet (reports of
   withdrawal or restricted supply); whether andexanet and idarucizumab are CDSCO-approved, which the India block
   source line assumes.
7. 4F-PCC doses (25 to 50 IU/kg by INR; about 50 IU/kg for Xa inhibitors); protamine 1 mg per 100 units in 2 to 3
   hours, max 50 mg.
8. Cerebellar evacuation threshold "about 15 mL or more" (AHA 2022); ENRICH inclusion (30 to 80 mL, within 24 hours,
   benefit driven by lobar).
9. Anticoagulation restart in AF "about 7 to 8 weeks" (AHA 2022, 2b); RESTART result.
10. Indian Stroke Association guideline title and the ICMR Standard Treatment Workflow for stroke (year 2019?).
11. NP-NCD screening of adults over 30 at Ayushman Arogya Mandirs (programme name, NP-NCD from 2023).

## Review (reviewer agent, 15 Dec 2026)

Confirmed or fixed against sources:
- 3: AHA/ASA 2022 confirmed (SBP 150 to 220, target 140, range 130 to 150, 2b; below 130 potentially harmful, 3:
  harm). FIXED: start within 2 hours of ICH *onset* (the note said "of arrival"). IPC from day of diagnosis; low-dose
  heparin 24 to 48 hours (2b). Factor Xa: andexanet 2a, 4F-PCC 2b.
- 4: INTERACT3 targets, 121 hospitals, common OR 0.86, within 6 hours confirmed (Ma L, Lancet 2023).
- 6: ANNEXA-I numbers match NEJM 2024. FIXED: andexanet withdrawn from the US market in December 2025 after an FDA
  safety communication (thrombosis 14.6% vs 6.9%); note now presents 4F-PCC as the usual choice. India: CDSCO
  permission to import and market andexanet alfa, January 2024 (AstraZeneca Pharma India). Idarucizumab CDSCO status
  not confirmed, so removed from the source line.
- 8: cerebellar 15 mL or more (AHA 2022 class 1; ESO/EANS 2025 weak, over 15 mL); ENRICH 30 to 80 mL, 24 hours,
  benefit lobar. ESO/EANS 2025 ICH guideline (Steiner, Eur Stroke J 2025) added to sources; it also gives weak
  support to a care bundle and weak advice against seizure prophylaxis, consistent with the note.
- 10: the Indian Stroke Association consensus covers acute *ischaemic* stroke only, so removed as a source for ICH;
  ICMR STW Stroke confirmed as October 2019.
- 2 (ICMR-INDIAB hypertension 35.5%) and 11 (NP-NCD, Ayushman Arogya Mandir) consistent with Anjana 2023 and MoHFW.
- Consistent with stroke-acute-treatment, stroke-recognition and af-stroke-prevention (reversal table).

Still uncertain: 1 (exact Indian ICH share, quoted as a range); 9 (7 to 8 week restart is AHA 2022 2b; PRESTIGE-AF
and other 2025 trials not added).
