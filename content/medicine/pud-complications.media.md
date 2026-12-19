# Media plan: ulcer bleeding, perforation, gastrinoma and stress ulcers (ch. 324, topic 3 of 3)

One picture placed, no video, and the chapter's one active lesson (`b-cx-bleed-lesson`: score a Glasgow-Blatchford,
choose pre-endoscopy care, sort Forrest stigmata, plan the 72 hours after haemostasis).

- `h-cx-bleed`: none. GBS is a table; the lesson (next section) does the scoring by hand.
- `h-cx-scope`: active lesson. Wanted later: an open-licence endoscopy photo of a non-bleeding visible vessel
  (Forrest IIa). The candidate found (PMC13724970, Forrest Ib in a transplant patient) was a photograph of a screen, poor
  quality, and not a typical peptic ulcer; rejected.
- `h-cx-perf`: picture `b-cx-pneumo-image` after `b-cx-perf`: erect chest X-ray with free air under the right
  hemidiaphragm. Teaches the sign and the gastric bubble pitfall.
- `h-cx-zes`: none. The diagnostic path is an algorithm block; a gastrinoma triangle schematic would help later.
- `h-cx-sup`: none. Text and a list; nothing to see.

## Pictures to import

| Library id | S3 file URL | Title | Credit | sha256 |
|---|---|---|---|---|
| pud-pneumoperitoneum-cxr | https://pmc-oa-opendata.s3.amazonaws.com/PMC11026102.1/cureus-0016-00000056491-i01.jpg | Upright chest X-ray showing pneumoperitoneum (Figure 1) | Chest X-ray: Cureus 2024;16(3):e56491, CC BY 4.0, via PMC | 5a5d35ded1c4195c1a23079b666b8b6c8fff47293d0df2578a992fa08e0fb70c |

From a CC BY case report (conservative management of a perforated peptic ulcer); licence_code "CC BY" read from the S3
.json. 750 x 1205 px. Checked by eye: no face, no brand, only an "R" marker, a red arrow and a scale ruler.

## Drafting notes (builder, 15 Dec 2026)

- Source: Harrison's 21e ch. 324, whole chapter range. No book PDF. Counts: 47 blocks, 10 questions, 21 cards.
  Warm-up: q-cx-gbs, q-cx-zes.

## Verify

1. GBS item points as tabulated (urea bands 6.5/8/10/25 mmol/L; Hb bands by sex; SBP; pulse, melaena, syncope, liver,
   heart failure) and the GBS 0-1 outpatient cut-off in ESGE 2021 and ACG 2021.
2. ESGE 2021 transfusion: threshold 7 (target 7 to 9); CVD threshold 8 (target 10 or more).
3. ESGE 2021 aspirin: low-risk stigmata resume immediately; high-risk by day 3.
4. Lau et al, NEJM 2020: endoscopy within 6 h vs 6-24 h in GBS 12 or more, no mortality difference; "within 12 h if
   unstable despite resuscitation".
5. Forrest rebleed rates (Laine and Peterson 1994): active 55%, NBVV 43%, clot 22%, flat spot 10%, clean base 5%.
6. Erythromycin 250 mg IV 30 to 120 minutes before endoscopy; HALT-IT (Lancet 2020) tranexamic acid.
7. Rebleeding "about one in ten" after endoscopic therapy; TAE preferred to surgery after failed repeat endoscopy.
8. Free air on erect CXR in about 75%.
9. India block: Jhobta RS et al, World J Emerg Surg 2006 (504 cases; duodenal ulcer perforation the leading cause);
   Boey 1987 cited as a source for risk factors; the "young man who smokes, late presentation" profile is from Indian
   series in general.
10. ZES: under 1% of ulcer patients; about a quarter MEN1; secretin criterion rise of 120 pg/mL or more; omeprazole
    60 mg a day or more; MEN1 surgery for pancreatic tumours above about 2 cm. Source named as NANETS 2020; confirm.
11. REVISE (Cook et al, NEJM 2024): about 4,800 patients; bleeding about 1.0% vs 3.5%; no 90-day mortality difference;
    no difference in VAP or C. difficile.
12. SCCM/ASHP 2024 SUP guideline risk factors (coagulopathy, shock, chronic liver disease) and the PPI-over-H2RA
    suggestion.

## Reviewer verification (15 Dec 2026, separate agent)

- Confirmed: GBS item points and 0-1 outpatient cut-off (ESGE 2021, ACG 2021); ESGE transfusion 7 (target 7-9) and 8
  (target 10 or more) with CVD; erythromycin 250 mg 30-120 min; no tranexamic acid (HALT-IT); Lau NEJM 2020; Forrest
  rebleed rates (Laine and Peterson 1994); 72 h high-dose PPI then bd to day 14; aspirin restart immediately for low-risk
  and by day 3 for high-risk stigmata; TAE after failed repeat endoscopy; ZES criteria (gastrin >10x ULN with pH 2 or less;
  secretin rise 120 pg/mL or more), MEN1 about a quarter, surgery for MEN1 pancreatic tumours above 2 cm.
- REVISE (NEJM 2024): 4,821 patients; bleeding 1.0% vs 3.5%; 90-day mortality not different; no VAP or C. difficile
  difference. Confirmed.
- SCCM/ASHP 2024 (sccm.org): risk factors are coagulopathy, shock and chronic liver disease; it found no firm evidence
  that ventilation alone is a risk factor; PPI or H2RA both acceptable (PPIs reduce bleeding more). The draft attributed
  ventilation to the guideline and said "advises against for all without risk factors"; corrected in b-cx-sup-who,
  b-cx-revise and q-cx-sup.
- Jhobta RS et al, World J Emerg Surg 2006;1:26 confirmed: duodenal 289/504 (57%), appendix 12%, gastric 8%, typhoid 41;
  84% men, mean age 36.8; 53% presented after 24 h; age and delay predicted death. Unsourced "smoker, OTC painkillers,
  alcohol" profile removed and replaced with these figures.
