# Media plan: neuroendocrine tumours of the gut and pancreas (topic 1 of 1, ch. 84)

One line per level-1 section: what media it has, or none and why (`docs/agents/content-media.md` §1). 2 pictures, no
video, 1 active lesson (the chapter's only lesson).

- `h-net-grade`: none. Grading and sites are tables; a salt-and-pepper histology slide would teach, but the one
  candidate found (PMC13297895 Fig 6, bone marrow H&E and chromogranin) is 749 x 291 px with two small panels.
  Candidate for later.
- `h-net-syndrome`: picture after `b-net-heart`: **carcinoid heart disease on echo**, immobile tricuspid leaflets and
  torrential tricuspid regurgitation (`b-net-echo-image`).
- `h-net-imaging`: picture after `b-net-pet`: **somatostatin receptor PET-CT** lighting up a small pancreatic body NET
  that is hard to see on CT (`b-net-pet-image`).
- `h-net-pnet`: active lesson `b-net-lesson` (insulinoma: 72-hour fast, sort insulin and C-peptide patterns, order of
  localisation, enucleation). Functioning syndromes are a table; a necrolytic migratory erythema photo would teach but
  was not searched within the time cap.
- `h-net-treat`: none. Drug and PRRT choices are decisions and trial results; no picture teaches them better.

## Pictures to import

| Library id | S3 file URL | Title | Credit | sha256 |
|---|---|---|---|---|
| net-carcinoid-heart-echo | https://pmc-oa-opendata.s3.amazonaws.com/PMC13297895.1/diagnostics-16-01942-g001.jpg | Transthoracic echocardiogram showing immobile tricuspid leaflets and torrential tricuspid regurgitation in carcinoid heart disease (Figure 1) | Echo: Diagnostics (Basel) 2026;16(12):1942, CC BY 4.0, via PMC | 2496f2fe7053bf6342f5d67565ad543ec3ef4121b521e0196c2c1f6fd0962a3e |
| net-sstr-pet-pancreas | https://pmc-oa-opendata.s3.amazonaws.com/PMC13297895.1/diagnostics-16-01942-g005.jpg | Somatostatin receptor PET/CT showing a pancreatic body neuroendocrine tumour (Figure 5) | PET-CT: Diagnostics (Basel) 2026;16(12):1942, CC BY 4.0, via PMC | d16f336d4a1912416ba12b08452b9fb8b3de1bf0861b7e2268f3a3cc2510760b |

Licence checked on the PMC open-data JSON: `license_code` "CC BY". Sizes 717 x 502 and 744 x 466. No faces or names;
the PET image carries small scanner measurement text (SUV values), no patient identifiers. Both from one case report
(multivalvular carcinoid heart disease from a pancreatic NET). Europe PMC returned 503; found through OpenAlex as the
brief allows. The source caption names the PET tracer only as "somatostatin receptor"; our caption does not name
Ga-68 DOTATATE for this image.

## Drafting notes (author, 17 Dec 2026)

- Source: Harrison's 21e, ch. 84, pages 663-672 (whole chapter). No book PDF; written from knowledge of the chapter
  and the named guidelines.
- Tuning: 9 questions (at most 3 per section), 21 cards (at most 5 per section), 2 pictures, 1 lesson.
- Cross-references in text: Hypoglycaemia: prove it, find the cause, treat it (`hypogly-approach`); Ulcer bleeding,
  perforation, gastrinoma and stress ulcers (`pud-complications`); Primary hyperparathyroidism and other parathyroid
  excess (`calcium-hyperparathyroidism`, for MEN1); Gallstones and acute cholecystitis
  (`biliary-gallstones-cholecystitis`, SSA gallstones). No `men-` note exists in content/medicine/ yet; MEN1 is
  described in text. Pancreatic adenocarcinoma is `pancca-adenocarcinoma` (ch. 83).

## Verify

1. WHO 2019 and 2022 thresholds: Ki-67 under 3 / 3-20 / over 20%; mitoses under 2 / 2-20 / over 20 per 2 mm²; MiNEN
   each part at least 30%; "higher of the two wins".
2. Gastric NET types and their proportions (type 1 the majority); appendix cut-offs 1 cm and 2 cm; rectal under 1 cm.
3. Carcinoid heart disease frequency "a fifth to a half" of patients with the syndrome; NT-proBNP and echo screening
   yearly (ENETS 2023).
4. Carcinoid crisis: avoid catecholamines first; octreotide before and during procedures (no dose given on purpose).
5. 5-HIAA diet restriction 2 to 3 days; food list.
6. Chromogranin A false positives (PPI, atrophic gastritis, renal, heart and liver failure).
7. SSTR PET sensitivity "over 90%"; PRRT uptake bar "at least as high as normal liver" (Krenning 3 or more).
8. India block: BRIT/BARC production of Lu-177; Radiation Medicine Centre (BARC) Mumbai PRRT experience; cost
   statements.
9. MEN1: "about one in five gastrinomas" and "a few percent of insulinomas"; pancreatic NETs the main cause of death
   in MEN1.
10. Insulinoma: under 10% malignant; usually under 2 cm; 72-hour fast criteria (Endocrine Society 2009: glucose under
    55 mg/dL, insulin 3 µU/mL or more, C-peptide 0.6 ng/mL or more, proinsulin 5 pmol/L or more).
11. Gastrinoma: over 10 times ULN with pH under 2; secretin rise 120 pg/mL or more; 60 to 90% malignant; duodenum
    most common.
12. SSA doses: octreotide LAR 30 mg, lanreotide 120 mg every 4 weeks; CLARINET Ki-67 under 10%.
13. PRRT schedule 7.4 GBq x 4 every 8 weeks; MDS or leukaemia about 2%.
14. NETTER-1 final OS (48.0 vs 36.3 months, not significant). NETTER-2: PFS 22.8 vs 8.5 months; Ki-67 10 to 55%.
15. CABINET (Chan et al, N Engl J Med 2025) and its FDA approval in 2025; sunitinib pNET (Raymond 2011);
    CAPTEM E2211 (Kunz, J Clin Oncol 2023).
16. Non-functioning G1 pancreatic NET under 2 cm can be watched (ENETS 2023, NCCN).

## Review (reviewer agent, 17 Dec 2026)

Checked every block, question, lesson step and card against WHO 2019/2022, ENETS 2022-2023 guidance, NCCN
Neuroendocrine 2025, Endocrine Society 2009 and the named trials.

Fixed:
- Echo caption: said "the left-sided chambers and valves look normal" and "thickened leaflets that cannot meet";
  neither is shown, and the source case is multivalvular carcinoid heart disease. Caption now describes only what is
  visible (immobile tricuspid valve, large right heart, torrential TR).
- Carcinoid heart screening: "at diagnosis and yearly" reworded to NT-proBNP and echo when the syndrome is diagnosed,
  then regularly; ENETS 2022 advises yearly echo for non-severe disease.
- Gastrinoma: high-dose PPI controls acid in "almost every" case, not every case.
- India block: "one of the largest PRRT experiences in the world" softened to "a large, long-running PRRT experience".

Pictures: opened both originals (sha256 match 2496f2fe... and d16f336d...), PMC13297895 open-data JSON
licence_code "CC BY", 717 x 502 and 744 x 466. PET panel: red circle on a focal uptake in the pancreatic body,
CT / PET / fused columns, scanner SUV text only. Captions now match.

Verify list, confirmed: 1, 2, 7 (NETTER-1 entry bar: uptake at least liver), 9, 10 (Cryer 2009 thresholds),
11 (gastrin over 10x ULN with pH under 2; secretin rise 120 pg/mL or more), 12, 13, 14 (NETTER-1 OS 48.0 vs 36.3,
NS; NETTER-2 PFS 22.8 vs 8.5, Ki-67 10 to 55%), 15 (CABINET NEJM 2025; FDA approval 26 Mar 2025 for previously
treated pNET and epNET; Raymond 2011; E2211), 16 (ENETS 2023: watch asymptomatic G1 NF-pNET 2 cm or less).
Still uncertain (kept general): 3 (CHD frequency a fifth to a half), 5, 8 (cost statements).
Consistency: matches hypogly-approach (fast criteria), pud-complications (gastrinoma), calcium-hyperparathyroidism
(MEN1: duodenopancreatic NETs, gastrinoma, insulinoma), pancca-adenocarcinoma (CA 19-9 option D wording).
