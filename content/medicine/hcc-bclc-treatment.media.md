# Media plan: hcc-bclc-treatment (topic 2 of 3, ch. 82 Tumors of the Liver and Biliary Tree)

One line per level-1 section: what media it has, or none and why (`docs/agents/content-media.md` §1). 1 picture placed (picture pass, 18 Dec 2026), no video. This topic holds chapter 82's one active lesson (`b-hccb-lesson`: score Child-Pugh, place a single
4 cm tumour in BCLC, choose resection, then sort four patients to transplant, TACE, systemic therapy or supportive
care), closing `h-hccb-bclc`.

- `h-hccb-bclc`: none; the lesson and the table carry it. A BCLC flowchart would be a redraw of the published figure,
  so it is not drawn.
- `h-hccb-cure`: none. Criteria are text and a mnemonic.
- `h-hccb-loco`: `b-hccb-tace-image`, after `b-hccb-tace`: a selective angiogram with a tumour blush fed by a segment
  5 artery, and a CT a day after TACE with the lipiodol cast in the same lesion. It shows what TACE does. Picture pass
  18 Dec 2026; CC BY 4.0, 933 x 386.
- `h-hccb-systemic`: none. Regimens are a table; nothing visual.

## Pictures to import

| Library id | S3 file URL | Title | Credit | sha256 |
| --- | --- | --- | --- | --- |
| hcc-tace-blush-lipiodol | https://pmc-oa-opendata.s3.amazonaws.com/PMC13553004.1/omag171f6.webp | Selective TACE in hepatocellular carcinoma, tumour blush on angiography and lipiodol on CT (Figure 6) | Angiogram and CT: Oxf Med Case Reports 2026;2026(9):omag171, CC BY 4.0, via PMC | bccce5a25b671d5fa6ee27d49d6a5d74ee06e3f22e764a36b7feb6ed4945811c |

## Drafting notes (builder, 15 Dec 2026)

- Source: Harrison's 21e, chapter 82 (pages 643 to 656, the whole chapter range). No block-level pages, figure numbers
  or quotations. Written from knowledge of the chapter and the named guidelines; no book PDF.
- Scope: BCLC 2022, resection, Milan and transplant, ablation, TACE and contraindications, TARE and SBRT, first and
  second-line systemic therapy, safety (varices before bevacizumab, HBV antiviral cover, transplant and checkpoint
  inhibitors). Child-Pugh scoring matches `cirrhosis-complications` lesson wording.
- Tuning: 6 questions (at most 3 per section), 16 cards (3 to 5 per section), 1 lesson (4 steps, 6 minutes).

## Verify

1. BCLC 2022 (Reig et al, J Hepatol 2022) details: stage 0 treatment wording (ablation; resection if suitable), stage
   B three subgroups, ECOG 1-2 for C, treatment stage migration.
2. Resection outcomes (5-year survival 60-70%, recurrence about 70% at 5 years) and HVPG <10 mmHg threshold.
3. "No adjuvant drug has been shown to prolong survival": IMbrave050 RFS benefit was not sustained at later analysis.
4. Milan (Mazzaferro 1996), transplant 5-year survival about 70%; AFP >1,000 ng/mL as an exclusion is used in several
   allocation systems.
5. Systemic: IMbrave150 median OS about 19 months; HIMALAYA STRIDE; CheckMate 9DW (Lancet 2025) nivolumab-ipilimumab
   first-line; ramucirumab only with AFP >=400; regorafenib after tolerated sorafenib.
6. Endoscopy within 6 months before atezolizumab-bevacizumab (IMbrave150 entry criterion).
7. India: "most transplants from living donors" (NOTTO reports); PM-JAY covers TACE.

## Review (reviewer agent, 15 Dec 2026)

Fixed: India source "INASL Puri III (2014)" corrected to the 2023 Puri III update on intermediate and advanced HCC
(J Clin Exp Hepatol 2024).
Confirmed: BCLC 2022 (Reig, J Hepatol 2022): stage definitions, B subgroups (extended LT criteria / TACE / systemic),
ECOG 1-2 for C, treatment stage migration. Milan; AFP >1,000 exclusion. IMbrave150 median OS ~19 months, EGD within
6 months entry rule; HIMALAYA STRIDE; CheckMate 9DW (Lancet 2025) vs lenvatinib/sorafenib; REACH-2 AFP >=400;
RESORCE after tolerated sorafenib; IMbrave050 RFS benefit not sustained. Child-Pugh lesson matches
`cirrhosis-complications`. Resection/transplant survival figures are rounded and acceptable.
