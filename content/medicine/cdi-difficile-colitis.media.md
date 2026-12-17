# Media plan: C. difficile infection, testing, treatment and recurrence (ch. 134, topic 1 of 1)

One line per level-1 section: what media it has, or none and why (`docs/agents/content-media.md` §1). 1 picture
placed, no video, 1 active lesson (`b-cdi-lesson`, closing `h-cdi-treat`): an older woman after hip surgery, the
test, the first drug, what to stop, and her first recurrence. The chapter's only lesson.

- `h-cdi-how`: one picture.
  1. `b-cdi-pm-image`, after `b-cdi-clinical`: four colonoscopy views of yellow-white pseudomembranes on inflamed
     colonic mucosa (kind photo). Teaches the defining endoscopic sign named in the chapter title. Endoscope
     overlay text is partly masked by the authors; no brand legible.
- `h-cdi-testing`: none. The two-step test is an algorithm block; a CT with the accordion sign would help and can
  be added if a clear CC BY image is found (none found in the time cap).
- `h-cdi-treat`: none. Regimens are a table; the lesson does the case work.
- `h-cdi-fulminant`: none. A colectomy specimen photograph was not sought; the text carries it.

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
|---|---|---|---|---|
| cdi-pseudomembranes-colonoscopy | https://pmc-oa-opendata.s3.amazonaws.com/PMC9968510.1/cureus-0015-00000034285-i03.jpg | Colonoscopy: pseudomembranes in C. difficile colitis (Figure 3) | Endoscopy: Cureus 2023;15(1):e34285, CC BY 4.0, via PMC | 55cbf45be7ef74fb30b9c4d95d266e7427991dbebff626822da4d24819f73bad |

750 × 748 px. Licence checked in the PMC open-data JSON: `license_code` "CC BY". Source caption: colonoscopy showing
diffuse pseudomembrane formation; A and B transverse colon, C and D ascending colon.

## Drafting notes (builder, 17 Dec 2026)

- Source: Harrison's 21e, chapter 134; `source.pages` 1066 to 1069 (whole chapter). No block-level pages, figures
  or quotations.
- Cross-references, not repeated: hand hygiene, isolation and sporicidal cleaning in `hai-hospital-infections`
  (pointed to from `b-cdi-prevent`); acute diarrhoea work-up in `diarrhoea-acute-infectious`. `hai-hospital-infections`
  carries a short CDI regimen table and an India block on oral vancomycin and fidaxomicin cost; this note does not
  repeat that India point. Regimens here agree with that table (fidaxomicin first, vancomycin alternative,
  metronidazole fallback, FMT for multiple recurrences, fulminant regimen).
- Tuning: 4 sections, 38 blocks, 9 questions (2, 2, 3, 2), 18 cards (5, 4, 5, 4), 1 picture, 1 lesson (4 steps).

## Verify

1. IDSA/SHEA 2021 focused update (Johnson et al., CID 2021;73:e1029-44): fidaxomicin preferred for first episode
   and recurrence; extended-pulsed schedule (200 mg twice daily days 1 to 5, then once on alternate days 7 to 25);
   bezlotoxumab suggestions (recurrence within 6 months; first episode with age 65+, immunocompromise or severe CDI);
   heart-failure caution.
2. Bezlotoxumab (Zinplava) discontinued by Merck, effective January 31, 2025, for business reasons.
3. Severity cut-offs (IDSA 2017): severe = WBC 15,000 or more or creatinine above 1.5 mg/dL.
4. Recurrence rates: about 25% after vancomycin, about 15% after fidaxomicin (trials); "around half or more" after
   a recurrence.
5. Live biotherapeutics: Rebyota (fecal microbiota, live-jslm; rectal; FDA 30 Nov 2022); Vowst (fecal microbiota
   spores, live-brpk; oral; FDA 26 Apr 2023); both for adults after antibiotic treatment for recurrent CDI.
6. FMT success "about 80 to 90%"; FDA 2019 safety alert on ESBL E. coli transmission and death.
7. Fulminant: rectal vancomycin 500 mg in 100 mL saline 6-hourly; IV metronidazole 500 mg 8-hourly; surgery
   thresholds "lactate towards 5 mmol/L, WBC towards 50,000" (from IDSA 2017 surgical discussion).
8. Testing: no tests under 12 months; children 1 to 2 only if other causes excluded; no repeat within 7 days (IDSA 2017).
9. India block: "ribotype 027 rarely reported in India"; "licensed live biotherapeutics not available in India";
   "FMT in a few centres under ethics approval"; ICMR AMSP 2018 naming CDI. Confirm each or soften.
10. Antibiotic risk list includes carbapenems; tetracyclines low risk (q-cdi-risk distractor).
