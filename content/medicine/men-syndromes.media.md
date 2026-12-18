# Media plan: multiple endocrine neoplasia (ch. 388, topic 1 of 1)

One line per level-1 section: the media it has, or none and why. No pictures. One active lesson (`b-men-lesson`, a
woman with MTC and a phaeochromocytoma: metanephrines first, adrenal before neck, RET result and the children's plans
by codon). It is the only active lesson in chapter 388.

- `h-men-what`: none. The syndromes are a table; a pedigree drawing would add little.
- `h-men-1`: none. Facial angiofibromas or a duodenal gastrinoma would be marginal; the teaching is the pattern.
- `h-men-2`: the active lesson, and picture `b-men2b-neuroma-img` after `b-men2b` (picture pass, 18 Dec 2026): MEN2B
  mucosal neuromas, glossy nodules on the tongue edges with bumpy lips; lower face only, no eyes (Endocr J 2025, CC
  BY-NC-ND 4.0, so licence agreement, LEGAL-PENDING). Earlier rejects: PMC10066753 Fig 1 (eye panel, identifiable),
  PMC11758192 Fig 1 (too small).
- `h-men-4`: none. Tables.

## Pictures to import

| Library id | S3 file URL | Title | Credit | sha256 |
| --- | --- | --- | --- | --- |
| men2b-tongue-neuromas | https://pmc-oa-opendata.s3.amazonaws.com/PMC12260187.1/72_EJ24-0412_1.jpg | Mucosal neuromas of the tongue in MEN2B, multiple glossy nodules (Figure 1) | Photo: Endocr J 2025;72(7):839-845, CC BY-NC-ND 4.0, via PMC (licence agreement, LEGAL-PENDING) | aaee45e105abd2f2a795b7fc886a4d8ead94684296208e56a264a00c78113cd1 |

Licence read from the PMC S3 .json: license_code "CC BY-NC-ND" (4.0), so the agreement route (LEGAL-PENDING). Size 644 x 479. Nose to chin only; no eyes, no brand name.

## Drafting notes (builder, 17 Dec 2026)

- Source: Harrison's 21e ch. 388; `source.pages` 2983 to 2991. No block-level pages, figure numbers or quotations.
- Tuning: 4 sections, 32 blocks, 6 questions (1, 2, 2, 1), 16 cards (3, 5, 5, 3), 0 pictures, 1 lesson.
- Cross-references in text: the notes on gut and pancreatic neuroendocrine tumours (net-gep-neuroendocrine), thyroid
  cancer (thyroca-cancer), phaeochromocytoma (phaeo-paraganglioma). The hyperparathyroidism note
  (calcium-hyperparathyroidism) is not named in text; its gene list (MEN1, RET, CDKN1B, CDC73) agrees with this note.
- ATA 2015 timing matches thyroca-cancer `b-tc-proph` (M918T first year; C634/A883F at or before 5; moderate by
  calcitonin; phaeo screening from 11 high risk, 16 moderate).

## Verify

1. MEN1 penetrance figures: parathyroid about 95% by 50; pancreatic/duodenal NET 30 to 80%; pituitary 30 to 40%.
2. "A third of all Zollinger-Ellison patients have MEN1 in some series" (commonly quoted 20 to 30%; consider "about a
   quarter").
3. MEN1 screening table ages (Thakker 2012): calcium/PTH from 8; insulin/glucose from 5; gastrin from 20; pancreatic
   imaging yearly from under 10; prolactin/IGF-1 from 5; pituitary MRI 3-yearly from 5; chest CT/MRI every 1 to 2 years
   from 15.
4. Gastrin above 10 times normal with gastric pH below 2 is diagnostic of ZES.
5. MEN2A: phaeo up to half; PHPT 20 to 30% (634); Hirschsprung with exon 10 codons; lichen amyloidosis with 634.
6. MEN2B: M918T about 95%; phaeo about half; A883F as the other highest/high-risk codon (ATA 2015 places A883F in high).
7. Selpercatinib as the selective RET inhibitor for advanced MTC (pralsetinib's US MTC indication was withdrawn 2023;
   left out deliberately).
8. MEN4 phenotype (PHPT commonest, then pituitary; later onset).
9. India block: Indian PHPT registry (Bhadada SK, PGIMER) citation form; availability of MEN1/RET testing in India.

## Review (reviewer agent, 17 Dec 2026)

Checked every block, question, lesson step and card against Thakker 2012 (MEN1), ATA 2015 (Wells, MTC), Endocrine
Society 2014 (PPGL) and the CDKN1B/MEN4 literature. Fixed:
- `b-men1-pnet`: "a third of ZES patients have MEN1" changed to "about a quarter (20 to 25%)".
- `b-men2-ret`, `r-men2a`, `c-men2a`: MEN2A hyperparathyroidism now "up to 20 to 30%, mainly codon 634" (ATA 2015:
  20 to 30% with 634, lower with other codons).
Confirmed: Verify 1, 3 (Thakker screening ages exactly as tabled), 4, 5, 6 (ATA 2015: M918T highest, year 1;
C634/A883F high, at or before 5 by calcitonin, phaeo/PTH screening from 11; moderate from 5 with screening from 16),
7, 8. Alpha-blockade 7 to 14 days (ES 2014). Consistent with thyroca-cancer, phaeo-paraganglioma, net-gep-neuroendocrine
(gastrin >10x with pH <2; duodenal, multiple) and calcium-hyperparathyroidism (gene list, subtotal/total operation).
Still uncertain: India block's registry sentence is general (no figure quoted); left as is. No pictures to check.
