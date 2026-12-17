# Media plan: The eye for physicians (topic 1 of 1, Harrison's 21e ch. 32, pages 215-231)

Wave 3 light note. One picture (CRAO cherry-red spot), no video, no active lesson: the decisions (red-eye triage,
CRAO as a stroke, steroids before biopsy in GCA, image before LP) are taught by the question cases.

- `h-eye-red`: none, why: a picture of a red eye does not separate the causes as well as the clue table; no
  open-licence angle-closure photo was searched (20-minute cap).
- `h-eye-loss`: image `b-eye-crao-image`, colour fundus photograph of central retinal artery occlusion with a
  cherry-red spot and cilioretinal sparing. The sign is visual and is the lesson.
- `h-eye-fundus`: none, why: diabetic and hypertensive fundus pictures already sit in "Diabetic retinopathy and diabetic
  kidney disease" and "Hypertension: measure it right, then find the damage"; this note cross-refers.
- `h-eye-india`: none, why: programme facts are not visual.

## Pictures to import

| Library id | S3 file URL | Title | Credit | sha256 |
|---|---|---|---|---|
| crao-cherry-red-spot | https://pmc-oa-opendata.s3.amazonaws.com/PMC8437635.1/CRIOPM2021-2006271.001.jpg | Fundus photograph and retinal imaging in central retinal artery occlusion (Figure 1) | Fundus photograph: Case Rep Ophthalmol Med 2021;2021:2006271, CC BY 4.0, via PMC | 29ba9f476f2c2b087970367c5ac9482c8a09142d4cbca03786d19f7de3ab282e |

Licence checked on the PMC open-data JSON: `license_code` "CC BY". 730 x 550 JPEG, four panels (a colour fundus,
b autofluorescence, c and d OCT). No names, faces or brand names visible. Not used by any other note (sha256 grep,
17 Dec 2026). Rejected: PMC11240730 Figure 1 (classic cherry-red spot but a device brand logo in the corner),
PMC4764311 (grey angiograms, too small), PMC10031973 (fundus plus lab table), PMC11306586 Figure 1 (panels too small).

## Drafting notes (builder, 17 Dec 2026)

- Source: Harrison's 21e ch. 32 (Disorders of the Eye). Original writing.
- Tuning: 4 sections, 23 blocks, 6 questions (1, 2, 2, 1), 12 cards, 1 picture, 0 lessons.
  Warm-up: `q-eye-angle`, `q-eye-papill`.
- Cross-refers by exact title to the large-vessel vasculitis, multiple sclerosis diagnosis, NMOSD/MOGAD, diabetic
  retinopathy and hypertension diagnosis notes.

## Verify

1. CRAO: IV thrombolysis within 4.5 h "considered in some centres" (AHA 2021 statement; TenCRAOS/THEIA trials);
   conservative measures unproven.
2. GCA: EULAR 2018 prednisolone 40-60 mg/day; IV methylprednisolone (250-1000 mg/day for 3 days) with visual loss;
   biopsy stays positive for 1-2 weeks or more after starting steroids; ultrasound halo first-line (EULAR 2023 imaging).
3. Acute angle closure treatment sequence (acetazolamide IV 500 mg, timolol, pilocarpine once IOP falls, laser
   peripheral iridotomy both eyes). Topiramate bilateral angle closure.
4. Diabetic retinopathy screening: type 2 at diagnosis, type 1 within 5 years of onset, then yearly (ADA).
5. CMV retinitis at CD4 under 50; sea-fan neovascularisation commoner in HbSC.
6. Hydroxychloroquine: 5 mg/kg real weight per day or less; baseline, annual after 5 years (AAO 2016).
7. Ethambutol optic neuropathy: dose-related, worse in renal failure; red-green colour loss.
8. Cataract surgery: antiplatelets and anticoagulants usually continued under topical/local anaesthesia; MSICS
   outcomes comparable to phaco.
9. National Blindness and Visual Impairment Survey 2015-19: blindness about 1.99% in age 50 and over; cataract
   about 66% of blindness.
10. WHO validated India's elimination of trachoma as a public health problem: October 2024.
11. NPCB renamed NPCBVI (2017); its listed components.

## Review (reviewer agent, 17 Dec 2026)

Picture checked: re-downloaded, sha256 matches, 730 x 550, licence CC BY (PMC open-data JSON). FIXED alt text: panel b
is a red-free photograph per the article legend, not autofluorescence. The cherry-red spot and cilioretinal sparing
are visible in panel a; no names, faces or brands.
1: FIXED. Thrombolysis is no longer "settling": THEIA (alteplase, Lancet Neurol 2025;24:909-919) and TenCRAOS
(tenecteplase vs aspirin, N Engl J Med 2026: 20% vs 24% vision recovery, P = 0.69) were both negative. Text now says
thrombolysis is not routine; the stroke pathway (AHA 2021, AAO PPP) is kept for the source work-up. Question
explanation updated and TenCRAOS added as a reference.
2: confirmed (EULAR 2018 40-60 mg; IV pulse with visual loss; ultrasound first-line, EULAR 2023 imaging;
ACR/EULAR 2022 classification not needed here). 3: pilocarpine moved to "once the pressure starts to fall".
4: FIXED, ADA allows every 1-2 years when repeatedly normal. 5-8, 10 confirmed (trachoma validated by WHO, 8 Oct
2024). 9: NBVIS 2015-19, blindness 1.99% at 50+, cataract 66.2%, confirmed. 11: renamed NPCBVI 2017, components as
listed.
