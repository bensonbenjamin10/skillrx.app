Covers ch. 71, 72 (Cancer Genetics; Cancer Cell Biology), pages 498 to 528.

# Media plan: cancer genetics for the clinician (grouped note, Harrison's 21e ch. 71 and 72, topic 1 of 1)

One line per level-1 section: the media it carries, or none and why. 0 pictures, no video, no active lesson.

- `h-oncgen-hallmarks`: none. A hallmarks wheel is the obvious figure, but it is the publisher's and others'
  copyrighted diagram; the table, which pairs each hallmark with its drug, teaches more. A Decode-style redraw is
  optional later.
- `h-oncgen-genes`: none. Concepts, taught by the comparison table and two questions.
- `h-oncgen-syndromes`: none. A pedigree schematic could help; not needed to ship.
- `h-oncgen-testing`: none.

## Drafting notes (builder, 17 Dec 2026)

- Wave 3 basic-science note, framed by bedside questions (which drug hits which hallmark, why bilateral
  retinoblastoma, why PARP works, whom to test, what to do with a VUS). 4 sections, 22 blocks, 5 questions
  (1, 2, 1, 1), 12 cards (2, 4, 4, 2). Warm-up: `q-oncgen-twohit`, `q-oncgen-whotest`.
- `source.pages` is 498 to 507 (ch. 71 only): `content:validate` and import hold pages inside `topic.chapter`'s
  range, and ch. 72 is not in book.json. Content head to decide.
- Cross-refers: Breast cancer: risk, BRCA, screening and the breast lump; Colorectal cancer: polyps, inherited
  syndromes and screening; Thyroid cancer: differentiated, medullary and anaplastic.

## Verify

1. Germline variant share among all cancer patients "roughly 5 to 10%" (panel studies now suggest 8 to 13% in
   unselected patients; consider widening).
2. NCCN germline testing criteria: all epithelial ovarian, all pancreatic adenocarcinoma, metastatic or high-risk
   prostate, breast cancer at 50 or under, triple-negative breast cancer at any age (NCCN 2024 wording; the note says
   "young age or triple-negative").
3. Universal mismatch repair (IHC or MSI) testing of all colorectal and endometrial cancers.
4. RRSO timing: BRCA1 35 to 40; BRCA2 40 to 45. Breast MRI from 25 (NCCN 25 to 29 MRI).
5. Lynch colonoscopy every 1 to 2 years from 20 to 25 (gene-dependent; later for MSH6/PMS2). Aspirin (CAPP2).
6. Hallmarks list (2011 ten hallmarks and enabling characteristics; 2022 additions not listed in the table).
7. Drug-name stems: -ciclib, -clax, -parib as used by INN.
8. ICMR consensus documents (breast, epithelial ovarian) and what they say on BRCA testing; titles as cited.
9. Indian BRCA prevalence ("substantial minority" of selected patients); Fanconi anaemia and consanguinity.
10. Most VUS reclassified are downgraded to benign (about 90% of reclassifications).

## Review (reviewer agent, 17 Dec 2026)

Confirmed: hallmark table matches Hanahan and Weinberg 2011 (eight hallmarks plus two enabling characteristics);
INN stems -ciclib (CDK inhibitors), -clax (BCL-2 inhibitors), -parib (PARP inhibitors); universal MMR testing of
colorectal and endometrial cancers; RRSO BRCA1 35 to 40, BRCA2 40 to 45 (NCCN); Lynch colonoscopy every 1 to 2 years
from 20 to 25 for MLH1/MSH2, later for MSH6/PMS2 (NCCN; matches `crc-polyps-screening-genetics`); ICMR ovarian cancer
consensus document (2019): germline BRCA1/2 for all newly diagnosed ovarian cancer regardless of family history.
Fixed:
- Germline share "roughly 5 to 10%" changed to "about 1 in 10" (unselected panel studies 8 to 13%).
- Testing criteria now "breast cancer at 50 or under, triple-negative at any age, or male" and "metastatic or
  high-risk prostate" (NCCN; ASCO-SSO 2024; matches `breastca-risk-screening`), in pearl, summary and card.
- Breast surveillance now "yearly MRI from 25, adding mammography from 30" (matches breastca note); aspirin
  "consider" (NCCN).
- VUS: "most VUS that are reclassified turn out benign" (about 90% of reclassifications are downgrades).
- Table caption marks the last two rows as enabling characteristics; pearl names the four 2022 additions
  (Hanahan, Cancer Discov 2022).
- Two-hit question distractor C explanation tightened (homozygous germline RB1 loss is embryonic lethal).
- India block: the ICMR claim narrowed to the ovarian document, which I could read; the breast consensus source
  removed because I could not confirm it advises BRCA testing.
Still open: Indian BRCA prevalence kept as "a substantial minority" (no single figure). `source.pages` ch. 71 only.
