# Media plan: af-mechanisms-rhythm (topic 1 of 2: AF mechanisms, diagnosis, rate and rhythm)

One line per level-1 section: what media it has, or none and why (`docs/agents/content-media.md` §1). 2 pictures
placed (open licence, CC BY), no video. This topic holds the chapter's one active lesson (`b-afr-lesson`, fast AF in
the emergency department: stable or not, rate drug, cardioversion rule, the order of TOE-guided cardioversion, and
long-term anticoagulation by score), closing the cardioversion section.

- `h-afr-what`: none. Mechanisms (triggers, substrate, remodelling) are clear in prose; a schematic of pulmonary vein
  triggers would be nice to have but no open-licence picture that teaches it better was found in the time cap.
- `h-afr-eval`: one picture. `b-afr-ecg-image`, after `b-afr-ecg`: four 12-lead ECGs from one patient, sinus rhythm
  then new AF with a fast irregular narrow-complex rhythm and no P waves. Why: reading "no P waves, irregularly
  irregular RR" is a visual skill, and the sinus tracing beside it makes the contrast.
- `h-afr-rate`: none. Drug choice is a table and a trap; a picture would be decorative.
- `h-afr-cv`: one picture. `b-afr-wpw-image`, after `b-afr-wpw`: pre-excited AF (fast, irregular, broad QRS of
  changing shape) and the post-cardioversion ECG with delta waves. Why: recognising pre-excited AF on sight is what
  stops the fatal adenosine or verapamil. Panel C (an electroanatomical map) is incidental; the caption says so.

## Pictures to import

| Library id | S3 file URL | Title | Credit | sha256 |
|---|---|---|---|---|
| af-new-onset-ecg-series | https://pmc-oa-opendata.s3.amazonaws.com/PMC13502879.1/medi-105-e50388-g002.webp | Serial ECGs: sinus rhythm, then new atrial fibrillation with a rapid ventricular rate (Figure 1) | ECG: Medicine (Baltimore) 2026;105(34):e50388, CC BY 4.0, via PMC | 5bd74fc5c905640f898c3044f0760f08a831e7e3c2a1fa5c6187ebd834a2ce8f |
| af-pre-excited-ecg | https://pmc-oa-opendata.s3.amazonaws.com/PMC12461249.1/ytaf424f7.jpg | Pre-excited atrial fibrillation and the post-cardioversion ECG with delta waves (Figure 7) | ECG and map: Eur Heart J Case Rep 2025;9(9):ytaf424, CC BY 4.0, via PMC | 7ddde22a513d485e7cfb806099ef5a01715f2bfe621f57e6dad1480664844d42 |

Licences checked on the PMC open-data JSON: both `license_code` "CC BY". Sizes 1600 x 1002 and 760 x 417. No names,
brands or faces visible. Rejected: PMC13135417 AF ECG (406 px wide, below 640).

## Drafting notes (author, 14 Dec 2026)

- Source: Harrison's 21e, chapter 251 (pages 1903 to 1909, the whole chapter range). Written in our own words; no
  block-level pages, figures or quotations. Guidelines: ESC 2024 AF; 2023 ACC/AHA/ACCP/HRS AF.
- Split: topic 1 here (mechanisms, classification, evaluation, rate vs rhythm, antiarrhythmics, cardioversion,
  ablation); topic 2 `af-stroke-prevention` (CHA2DS2-VA, HAS-BLED, DOAC vs VKA, rheumatic MS and mechanical valves,
  AF with PCI, LAAO, AF in India). Topic 1 names CHA2DS2-VA only as "the score decides" after cardioversion and
  ablation; the score itself is taught in topic 2.
- Tuning: 4 sections, 50 blocks, 11 questions (2, 3, 3, 3), 19 cards (5, 5, 5, 4), one lesson of 5 steps, 6 minutes.
  Warm-up: `q-afr-ratedrug`, `q-afr-cv`.

## Verify

1. Lifetime risk "about one in three" (ESC 2024 cites 1 in 3 for European-ancestry adults at 55); and "about fivefold"
   stroke risk; atrial rate "350 to 600".
2. Classification: ESC 2024 still lists long-standing persistent (12 months or more)? ACC/AHA 2023 stages 1 to 4
   with 3A to 3D as written in the table row.
3. ESC 2024 diagnosis: 12-lead, or single/multi-lead trace of 30 seconds or more, reviewed by a physician.
4. ALCOHOL-AF (Voskoboinik, NEJM 2020) abstinence reduced recurrence; weight loss of 10% or more (LEGACY).
5. RACE II lenient target below 110; ESC 2024 keeps "below 110 initially".
6. EAST-AFNET 4: about 21% relative reduction (HR 0.79) in the composite; "within one year of diagnosis".
7. Dronedarone contraindications (NYHA III-IV or recently decompensated HF; permanent AF).
8. Cardioversion thresholds: ESC 2024 24 hours; ACC/AHA 2023 48 hours, and anticoagulation before cardioversion under
   48 hours when CHA2DS2-VASc is 2 or more in men, 3 or more in women (class 2a?); 4 weeks after in all.
9. RACE 7 ACWAS wait-and-see; electrical cardioversion success "about 9 of 10".
10. ACC/AHA 2023: IV amiodarone listed as potentially harmful in pre-excited AF.
11. ESC 2024 ablation recommendations: first-line option in paroxysmal AF (class I); HFrEF with likely
    tachycardiomyopathy (class I). ACC/AHA 2023 first-line in selected younger patients (class 1).
12. Anticoagulation for at least two months after ablation in everyone (ESC 2024 wording).
13. India block: "about a decade younger" in Indian registries (RE-LY AF registry, KERALA-AF): check the size of the
    age gap and the RHD share before sign-off; the KERALA-AF citation needs its journal reference.

## Review (reviewer agent, 14 Dec 2026)

Checked against ESC 2024 AF (with EACTS) and 2023 ACC/AHA/ACCP/HRS AF. Verify items:

1. Lifetime risk: ESC 2024 gives 1 in 3 for European-ancestry adults from 55; text now says so. Fivefold stroke risk and
   350 to 600 atrial rate kept (standard teaching).
2. Confirmed: ESC 2024 keeps long-standing persistent (continuous 12 months or more, rhythm control still pursued);
   ACC/AHA 2023 stages 1, 2, 3A to 3D, 4 as tabled.
3. Confirmed: ECG confirmation class I; 12-lead, or 30 seconds or more of single/multi-lead trace (consensus).
4. Confirmed: ALCOHOL-AF (Voskoboinik, NEJM 2020); ESC 2024 weight loss target 10% or more.
5. Confirmed: lenient rate below 110 as the initial target (ESC 2024 IIa; RACE II).
6. Confirmed: EAST-AFNET 4 HR 0.79, AF diagnosed within 1 year, median 5.1 years.
7. Confirmed: dronedarone not in NYHA III-IV / recent decompensation (ANDROMEDA) or permanent AF (PALLAS).
8. Confirmed ESC 2024 24-hour cut-off (class III for early cardioversion beyond 24 h without OAC or TOE). FIXED:
   ACC/AHA 2023 makes the 4 weeks after cardioversion optional when AF is under 48 hours and stroke risk is low
   (2b); table cell and prose now say so.
9. RACE 7 ACWAS (Pluymaekers, NEJM 2019) delayed cardioversion non-inferior; about 9 in 10 DC success kept.
10. ACC/AHA 2023 lists IV amiodarone among potentially harmful drugs in pre-excited AF: kept.
11. Confirmed: ESC 2024 ablation class I first-line in paroxysmal AF, class I in HFrEF with likely tachycardiomyopathy
    (IIa in selected HFrEF otherwise); ACC/AHA 2023 class 1 first-line in selected younger patients.
12. ESC 2024: OAC at least 2 months after ablation in all patients: kept.
13. FIXED: India block. "About a decade younger" and about a third with rheumatic heart disease are from the RE-LY AF
    registry (Oldgren J et al., Circulation 2014;129:1568-76: Indian patients 10 to 12 years younger; RHD 32% in
    India), not KERALA-AF (median age 65). KERALA-AF now cited as Gopalan BC et al., BMJ Open 2019;9:e025901
    (3421 patients, 53 Kerala hospitals); OAC at baseline 38.6% (Bahuleyan CG et al., Indian Heart J 2021, 1-year
    outcomes, nonvalvular AF).
