# Media plan: acute pancreatitis (topic 1 of 2, ch. 348)

One line per level-1 section: what media it has, or none and why (`docs/agents/content-media.md` §1). 2 pictures, no
video, and the chapter's one active lesson (`b-pa-lesson`: diagnose without CT, sort first-day orders, grade by
Revised Atlanta at 48 hours, time the cholecystectomy).

- `h-pa-causes`: none. Causes and clues read best as a table; a gallstone ultrasound would be generic.
- `h-pa-dx`: picture after `b-pa-signs`: **Cullen sign** with the CT of its source (`b-pa-cullen-image`). Shows what
  periumbilical retroperitoneal bruising looks like. The source case is a haemorrhagic pseudocyst after trauma; the
  caption says so and that the sign is not specific.
- `h-pa-early`: the active lesson `b-pa-lesson`. No picture: fluids, feeding and ERCP timing are decisions, not sights.
- `h-pa-local`: picture after `b-pa-infected`: **infected walled-off necrosis on contrast CT** with gas bubbles
  (`b-pa-won-image`). Teaches what a WON and the gas sign of infection look like.
- `h-pa-after`: none. Prevention is a list of actions.

## Pictures to import

| Library id | S3 file URL | Title | Credit | sha256 |
|---|---|---|---|---|
| panc-cullen-sign | https://pmc-oa-opendata.s3.amazonaws.com/PMC12757181.1/PAMJ-52-78-g001.jpg | Periumbilical ecchymosis (Cullen sign) and CT of a haemorrhagic pancreatic cyst (Figure 1) | Photo and CT: Pan Afr Med J 2025;52:78, CC BY 4.0, via PMC | 7eea554ee8fa358227438d1d0e24b218b1d537cfa4e734e702a96237d67dcffc |
| panc-infected-won-ct | https://pmc-oa-opendata.s3.amazonaws.com/PMC13840718.1/cureus-0018-00000119226-i01.webp | Contrast-enhanced CT showing infected pancreatic walled-off necrosis (Figure 1) | CT: Cureus 2026;18(11):e119226, CC BY 4.0, via PMC | b4c5a8e371458bacfbd7e30e8f0be6d5b91434beb548df49eb8ff7506277a2b8 |

Licences checked on the PMC open-data JSON: both `license_code` "CC BY". Sizes 756 x 468 and 1600 x 1067. No faces or
names; the Cullen photo shows the abdomen and a belt with no legible brand. Considered and not used: PMC12509936
(Cullen sign from an iliac aneurysm), PMC13327824 Fig 2 (multi-panel CT series, small panels).

## Drafting notes (author, 15 Dec 2026)

- Source: Harrison's 21e, ch. 348, pages 2657-2670 (whole chapter). No book PDF; written from knowledge of the chapter
  and the named guidelines. No block-level pages or figure numbers.
- Scope: acute pancreatitis only. Chronic, tropical and autoimmune pancreatitis are topic 2 (`panc-chronic`); post-AP
  diabetes is mentioned here and type 3c diabetes is taught there.
- Tuning: 8 questions (at most 2 per section), 18 cards, 2 pictures, 1 active lesson (4 steps, 5 minutes).

## Verify

1. ACG 2024 (Tenner et al) wording on fluids ("moderately intensive", goal-directed) and WATERFALL regimens: moderate
   10 mL/kg bolus only if hypovolaemic then 1.5 mL/kg/h; aggressive 20 mL/kg then 3 mL/kg/h; stopped early for
   overload.
2. ALT above 150 U/L in the first 48 hours as the gallstone clue (PPV about 85%, Tenner 1994 meta-analysis).
3. Triglyceride threshold 1,000 mg/dL (11.3 mmol/L); long-term target "well below 500 mg/dL".
4. Revised Atlanta: severe AP mortality "about 30%"; creatinine 1.9 mg/dL (170 µmol/L) as Marshall 2.
5. BISAP items and BUN cut-off 25 mg/dL; BUN above 20 mg/dL as an early risk marker (ACG); CRP above 150 mg/L at 48 h;
   haematocrit above 44%.
6. "About a third" of necrotising pancreatitis becomes infected; antibiotic choice (carbapenem, or quinolone with
   metronidazole).
7. Abdominal compartment syndrome: IAP above 20 mmHg with new organ failure (WSACS).
8. PONCHO (da Costa, Lancet 2015) result as stated; necrotising: delay cholecystectomy until collections resolve or
   about 6 weeks.
9. Post-AP diabetes "about one in five within a few years" (Das et al, Clin Gastroenterol Hepatol 2014 meta-analysis).
10. Post-ERCP prophylaxis: rectal indomethacin or diclofenac 100 mg (ESGE 2020).
11. India block: alcohol leads among men and gallstone pancreatitis is common in north India are stated generally from
    Indian series; the Garg 2010 AIIMS conservative-treatment finding as worded; plastic stents and percutaneous
    drainage as common practice where LAMS cost is a barrier (no source cited for this line).
12. Early oral feeding within 24 hours (ACG 2024: within 24 to 48 hours?).

## Review (reviewer agent, 15 Dec 2026)

Confirmed or fixed against sources:
1. Confirmed: ACG 2024 (Tenner, Am J Gastroenterol 2024;119:419) moderately aggressive, goal-directed LR; WATERFALL arms (10 mL/kg if hypovolaemic then 1.5 mL/kg/h vs 20 then 3), halted for overload. IAP 2025 revised guidelines: LR 1.5 mL/kg/h with bolus for hypovolaemia. Added IAP 2025 to sources and question references.
2-3. ALT >150 and TG >1,000 / target <500 kept (IAP 2025 states TG <500 after discharge).
4. Fixed: severe AP mortality now "36 to 50% in the Atlanta source data" (Banks, Gut 2013); creatinine 171 µmol/L (Marshall score 2 = 171-299).
5. Kept; IAP 2025 notes BUN and haematocrit are not standalone predictors (list is framed as risk markers, consistent).
6. Confirmed (ACG 2024, IAP 2025: no routine FNA; delay intervention about 3-4 weeks).
7. Confirmed: ACS = sustained IAP >20 mmHg with new organ dysfunction (IAP 2025, WSACS).
8, 10. Confirmed (PONCHO; ESGE 2020 and ACG 2024 rectal indomethacin, PD stent in high risk).
11. India: reworded the Garg 2010 finding (conservative treatment, mortality comparable to surgery); early-surgery harm attributed to trials generally.
12. Fixed: ACG 2024 says early oral feeding within 24-48 h; text and card changed from "within 24 hours".
Still uncertain: "about a third" infected necrosis (range 20-40% in literature); SpO2 target above 95% (older AGA/Harrison's wording, not restated in 2024-2025 guidelines).
