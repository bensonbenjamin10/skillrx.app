# Media plan: pancreatic adenocarcinoma (topic 1 of 1, ch. 83)

One line per level-1 section: what media it has, or none and why (`docs/agents/content-media.md` §1). 1 picture, no
video, 1 active lesson (the chapter's only lesson).

- `h-pca-risk`: none. Risk factors and IPMN features are lists and a table; an IPMN MRCP picture would add little over
  the Kyoto table.
- `h-pca-dx`: picture after `b-pca-ct`: **hypoenhancing pancreatic adenocarcinoma with a dilated upstream duct on
  contrast CT** (`b-pca-ct-image`), the film every learner must recognise.
- `h-pca-stage`: none found in time. A CT showing SMA encasement over 180° would teach resectability; the one candidate
  (PMC11462047 Fig 1, SMV encasement) is 714 x 311 px with small panels. Candidate for a Decode-style schematic of
  vessel contact in degrees later. Adjuvant and neoadjuvant treatment sit here too: decisions, no picture.
- `h-pca-treat`: no picture; active lesson `b-pca-lesson` (painless jaundice: CT before stent, borderline staging, EUS biopsy and
  metal stent, neoadjuvant chemotherapy, germline testing). Treatment choices are decisions, not pictures.

## Pictures to import

| Library id | S3 file URL | Title | Credit | sha256 |
|---|---|---|---|---|
| pancca-pdac-ct | https://pmc-oa-opendata.s3.amazonaws.com/PMC9689396.1/diagnostics-12-02709-g002.jpg | Contrast-enhanced CT showing poorly enhancing pancreatic head and tail adenocarcinomas with a dilated pancreatic duct (Figure 2) | CT: Diagnostics (Basel) 2022;12(11):2709, CC BY 4.0, via PMC | 70b1c87c349d3c16b0c8bbfb855769794f328ce4750cc11282827bec03ac279d |

Licence checked on the PMC open-data JSON: `license_code` "CC BY". Size 762 x 527. No faces or names. The case is a
rare synchronous head and tail PDAC; the caption says so, and the teaching point (hypoenhancing mass, dilated duct)
holds for any PDAC. Europe PMC returned 503; found through OpenAlex as the brief allows.

## Drafting notes (author, 17 Dec 2026)

- Source: Harrison's 21e, ch. 83, pages 657-662 (whole chapter). No book PDF; written from knowledge of the chapter
  and the named guidelines.
- Tuning: 9 questions (at most 3 per section), 17 cards (at most 5 per section), 1 picture, 1 lesson.
- Cross-references in text: Acute pancreatitis (`panc-acute`), Chronic pancreatitis, tropical and autoimmune
  (`panc-chronic`), Gallstones and acute cholecystitis (`biliary-gallstones-cholecystitis`), Bile duct stones,
  cholangitis and gallbladder cancer (`biliary-cbd-cholangitis-cancer`). Neuroendocrine tumours are in
  `net-gep-neuroendocrine` (ch. 84).

## Verify

1. Five-year survival "around one in eight" (SEER 2014-2020 about 13%).
2. Germline variant in "roughly one in ten" unselected patients; "about half of carriers have no telling family
   history" (lesson and question q-pca-germline).
3. Indian incidence "roughly 1 to 2 per 100,000", higher in some north-eastern registries (NCRP 2020).
4. Tropical calcific pancreatitis cancer risk "many-fold" (Chari 1994 reported a very high relative risk; no figure
   given on purpose).
5. New-onset diabetes after 50: about 1% diagnosed with PDAC within 3 years (Chari, Gastroenterology 2005: 0.85%).
6. KRAS about 90%; G12C 1 to 2%.
7. Kyoto IPMN guideline (consensus meeting 2023, Pancreatology 2024): exact list of high-risk stigmata and worrisome
   features, including "growth 2.5 mm or more a year" and "new or worse diabetes".
8. CAPS 2020 surveillance ages: 50 (or 10 years before youngest case) for familial and BRCA/PALB2/ATM/Lynch carriers;
   40 for CDKN2A and Peutz-Jeghers; hereditary pancreatitis start age (stated "about 40").
9. CA 19-9 upper limit 37 U/mL; Lewis-negative 5 to 10%.
10. NCCN resectability table wording (head and uncinate), including "first jejunal SMA branch" for locally advanced.
11. "15 to 20% resectable at diagnosis".
12. PRODIGE 24 median OS 54.4 vs 35.0 months; adjuvant start within 12 weeks.
13. PRODIGE 4 (11.1 vs 6.8 months), NAPOLI-3 (11.1 vs 9.2 months), MPACT (8.5 vs 6.7), POLO PFS (7.4 vs 3.8), no OS
    benefit.
14. Zenocutuzumab FDA approval for NRG1 fusion-positive pancreatic cancer (December 2024).
15. MSI-high in about 1% of PDAC.
16. Courvoisier: palpable gallbladder found in only a minority of pancreatic head cancers.

## Review (reviewer agent, 17 Dec 2026)

Checked every block, question, lesson step and card against NCCN Pancreatic Adenocarcinoma 2.2025, ESMO 2023, Kyoto
IPMN (Ohtsuka, Pancreatology 2024), CAPS 2020 and the named trials.

Fixed:
- Resectability table: removed "first jejunal SMA branch" from locally advanced (not in NCCN 2.2025 head/uncinate
  criteria); venous locally advanced now "not reconstructable (tumour involvement or occlusion)", as NCCN words it.
- Second line and tumour profiling: daraxonrasib (RAS(ON) inhibitor) added. RASolute 302 (NEJM 2026): median OS
  13.2 vs 6.7 months over chemotherapy after one prior line; FDA approval 26 Aug 2026 for previously treated
  metastatic PDAC. The old "pan-RAS drugs are in phase 3 trials" was out of date.
- Olaparib restricted to germline BRCA1/2 in the BRCA/PALB2 row and the germline pearl (POLO enrolled gBRCA only;
  PALB2 is not an olaparib indication).
- "Fusions" wording widened to "fusions and mutations" (BRAF V600E is a mutation).
- CAPS surveillance: carriers need an affected first-degree relative.
- India block: removed the unverified "higher rates in some north-eastern registries" (NCRP 2020 brief does not
  single out pancreas there).

Picture: opened the original (sha256 matches 70b1c87c...), PMC9689396 open-data JSON licence_code "CC BY",
762 x 527; panels show hypoenhancing head and tail masses and a dilated duct (yellow arrow). Caption and alt
match what is visible.

Verify list, confirmed: 1 (SEER about 13%), 5 (Chari 2005), 6, 7 (Kyoto HRS: jaundice with head cyst, enhancing
nodule 5 mm or more, MPD 10 mm or more, suspicious or positive cytology; WF list incl. growth 2.5 mm/year, new or
worse diabetes within a year), 9 (37 U/mL; Lewis-negative 5 to 10%), 10 (after fixes), 11, 12 (54.4 vs 35.0),
13 (PRODIGE 4, NAPOLI-3, MPACT, POLO figures), 14 (zenocutuzumab FDA 4 Dec 2024), 15, 16. NCCN high-risk
features for neoadjuvant therapy in resectable disease match the text.
Still uncertain (left as worded, general): 2 (germline yield about 1 in 10; "about half without family history"),
3 (Indian incidence 1 to 2 per 100,000), 8 (CAPS start ages: familial 50 or 55, carriers 45 or 50; text says
"usually from 50"; hereditary pancreatitis age 40 is from AGA 2022, not CAPS).
Consistency: matches panc-chronic (tropical and PRSS1 cancer risk, CA 19-9 and cholestasis), panc-acute (IPMN as a
cause), biliary-cbd-cholangitis-cancer (CA 19-9 not diagnostic; no percutaneous biopsy of resectable mass).
