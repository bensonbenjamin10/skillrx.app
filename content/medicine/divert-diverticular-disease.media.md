# Media plan: divert-diverticular-disease (ch. 328, topic 1 of 2)

1 picture placed (picture pass, 18 Dec 2026), no video. This topic holds the chapter's one active lesson (`b-dv-lesson`, left iliac fossa pain
from CT to follow-up clinic).

- `h-dv-what`: none. The spectrum and risk factors read best as tables; a schematic of a pulsion diverticulum at the
  vasa recta would help in a later pass (own Decode-style drawing).
- `h-dv-acute`: `b-dv-hinchey-ct`, after the Hinchey table: four CT panels of colonic diverticulitis staged Hinchey 0,
  1a and 1b (wall thickening, phlegmon, small pericolic abscesses). It shows what each CT-based stage looks like
  before the questions test it. Picture pass 18 Dec 2026; CC BY 4.0 (S3 .json license_code "CC BY", article states
  4.0), 750 x 613, no face or brand name.
- `h-dv-treat`: none. The decisions are taught by the active lesson; a picture would add nothing.
- `h-dv-bleed`: none. The algorithm carries it; a CT angiogram with extravasation would be a later option.

## Pictures to import

| Library id | S3 file URL | Title | Credit | sha256 |
| --- | --- | --- | --- | --- |
| divert-hinchey-ct | https://pmc-oa-opendata.s3.amazonaws.com/PMC12857236.1/cureus-0017-00000100480-i01.jpg | CT stages of acute colonic diverticulitis, Hinchey 0 to 1b (Figure 1) | CT: Cureus 2025;17(12):e100480, CC BY 4.0, via PMC | 7d0bae0e4a69453582ff44db99515918102edb93047fe3c83cef51683986a698 |

## Drafting notes (builder, 17 Dec 2026)

- Source: Harrison's 21e ch. 328, `source.pages` = whole chapter 2497-2505. Written in our own words from knowledge of
  the chapter and the guidelines in `source.guidelines`; no page or figure references, no quotations.
- Counts: 4 sections, 35 blocks, 7 questions (1, 2, 3, 1), 16 cards (4, 4, 5, 3), lesson of 4 steps, 5 minutes.
  Warm-up: q-dv-ct, q-dv-abx. Picture search: Europe PMC returned 503; OpenAlex fallback used.
- Cross-references: colorectal cancer screening and polyps note (crc-polyps-screening-genetics); SCAD vs IBD
  (ibd-diagnosis).

## Verify

1. Prevalence wording: "uncommon under 40, present in most people over 80" in Western countries.
2. "Fewer than 5 in 100 with diverticulosis develop diverticulitis over a decade" (Shahedi et al, Clin Gastroenterol
   Hepatol 2013: about 4% over 11 years).
3. About 90% of diverticula in the sigmoid/descending colon in the West.
4. Nuts, seeds and popcorn: Strate LL et al, JAMA 2008 (no increase; inverse association for nuts and popcorn).
5. Cancer after CT-proven diverticulitis: about 1 in 10 after complicated, under 1 in 100 after uncomplicated
   (Sharma PV et al, Ann Surg 2014 meta-analysis).
6. Abscess drainage cut-off "about 3 cm" (ASCRS 2020 says 3 cm; WSES 2020 says 4 to 5 cm).
7. Antibiotic duration 4 to 7 days and regimens (AGA 2021).
8. LADIES and DIVERTI trial conclusions as stated (primary anastomosis vs Hartmann's; lavage more reoperations).
9. Diverticular bleeding: about 3 in 4 stop spontaneously; about a fifth rebleed.
10. ACG 2023: continue aspirin for secondary prevention; colonoscopy timing (not necessarily within 24 h; ACG 2023
    softened urgent colonoscopy). Transfusion thresholds 7 and 8 g/dL.
11. India block: higher share of right-sided disease in Indian series (no specific Indian study cited; Imaeda and Hibi,
    Inflamm Intest Dis 2018, for East versus West); title and year of ICMR-NIN Dietary Guidelines for Indians (2024).
12. Colovesical fistula more common in men; hysterectomy in most affected women.

## Review (reviewer agent, 17 Dec 2026)

Verify list, checked:
- 2, 4, 5, 6, 8: consistent with Shahedi 2013, Strate 2008, Sharma 2014, ASCRS 2020 (drain abscess over 3 cm; WSES uses 4 to 5 cm), LADIES/DIVERTI. Kept.
- 7: confirmed against AGA 2021 (Peery et al, Gastroenterology 2021; PMC7878331): selective antibiotics; treat if comorbid/frail, vomiting, CRP over 140 mg/L, WBC over 15 x 10^9/L, fluid collection or long segment on CT; oral amoxicillin-clavulanate or fluoroquinolone plus metronidazole, 4 to 7 days, 10 to 14 if immunosuppressed; no mesalazine, rifaximin or probiotics; nuts and seeds safe; no count-based resection; colonoscopy 6 to 8 weeks, deferred if a good colonoscopy in the past year. FIXED: dropped "cephalosporin" from the oral list, added the AGA CRP/WBC cut-offs and the 10 to 14 day course, "recently" made "in the past year".
- AVOD (Chabok 2012) and DIABOLO (Daniels 2017): antibiotics did not speed recovery or prevent complications. Confirmed.
- 10: ACG 2023 (Sengupta et al): colonoscopy in the first 24 hours does not improve outcomes; restrictive transfusion 7 g/dL, 8 with cardiovascular disease. FIXED: algorithm said "colonoscopy within about 24 hours"; now "during the admission, rushing it into 24 hours does not help".
- 1, 3, 9, 11, 12: textbook-level; left as worded. 11 (Indian right-sided share) has no specific Indian study cited: still uncertain.
- Consistency with crc-polyps-screening-genetics and ibd-diagnosis (SCAD): no contradiction.
