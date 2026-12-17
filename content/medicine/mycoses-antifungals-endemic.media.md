Covers ch. 211, 212, 213, 214, 219, pages 1651-1666 and 1685-1689 (source.pages holds ch. 211 only: 1651-1656).

# Media plan: Fungal infections (topic 1 of 1, Harrison's 21e ch. 211, grouped with 212, 213, 214, 219)

Wave 3 light grouped note. One line per level-1 section: the media it carries, or none and why. 1 picture, no video,
no active lesson (no single stepwise decision worth one).

- `h-myc-think`: none. Host-to-fungus matching and test choice are taught best as a list.
- `h-myc-drugs`: none. The drug table is the teaching.
- `h-myc-endemic`: none. A talaromycosis skin photo would show a face (rejected by rule); an intracellular-yeast
  smear without labels teaches little over the text.
- `h-myc-skin`: one picture after `b-myc-subcut`: chromoblastomycosis biopsy with brown sclerotic (Medlar) bodies.

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
| --- | --- | --- | --- | --- |
| chromoblastomycosis-medlar-bodies | https://pmc-oa-opendata.s3.amazonaws.com/PMC11645176.1/cureus-0016-00000073619-i02.jpg | Chromoblastomycosis skin biopsy: granulomatous infiltrate and brown sclerotic (Medlar) bodies (Figure 2) | Histology: Cureus 2024;16(11):e73619, CC BY 4.0, via PMC | 33e6be9a53d44578a99237f64cfeb81d7f3c19f35f93a0225c01d0bb9a6f52cd |

Licence: PMC11645176.1.json `license_code` "CC BY". 750 x 422 px. Looked at: four H&E panels, arrows on brown
sclerotic bodies in panel D; no faces, no brand names. Europe PMC returned 503; found through OpenAlex.

## Drafting notes (builder, 17 Dec 2026)

- Sources: Harrison's 21e ch. 211 (pages 1651-1656), with ch. 212 Histoplasmosis, 213 Coccidioidomycosis,
  214 Blastomycosis, 219 Less Common Systemic Mycoses and Superficial Mycoses. Original writing.
- Tuning: 4 sections, 26 blocks, 5 questions (1, 1, 2, 1), 12 cards (2, 4, 3, 3), 1 picture, 0 lessons.
  Warm-up: `q-myc-vori`, `q-myc-histo`.
- Cross-references by exact title: "Cryptococcosis: meningitis in HIV, screening and beyond", "Candidiasis: mucosal
  disease, candidaemia and C. auris", "Aspergillosis: ABPA, chronic and invasive", "Mucormycosis: ROCM, CAM and
  treatment". Not repeated here.

## Verify

1. Beta-D-glucan negative in Mucorales and Cryptococcus (positive in Candida, Aspergillus, Pneumocystis).
2. Isavuconazole shortens QT; voriconazole long-term periostitis/fluorosis and skin cancer.
3. Itraconazole heart failure warning; TDM advised for itraconazole, voriconazole, posaconazole.
4. Histoplasmosis: Gangetic plain belt (West Bengal, UP, Bihar); adrenal involvement share in Indian series;
   Kathuria 2021 Mycoses systematic review citation.
5. IDSA 2007: liposomal AmB 1-2 weeks (severe disseminated), then itraconazole at least 12 months.
6. Talaromycosis: CD4 below 100; IVAP (Le T, NEJM 2017) amphotericin induction superior for 2-week mortality
   (week 2) / 6-month survival; Ranjana 2002 J Infect citation (Manipur).
7. Sporotrichosis in India: sub-Himalayan belt (Himachal, Uttarakhand) and north-east; itraconazole 3-6 months;
   SSKI alternative.
8. Chromoblastomycosis: itraconazole or terbinafine for months; Medlar bodies 'copper pennies'.
9. T. indotineae: SQLE mutations and terbinafine resistance; IADVL consensus itraconazole 100-200 mg daily; DCGI
   action on steroid fixed-dose combinations in 2018 (year and nature of action uncertain; remove if unconfirmed).
10. Citations: Verma SB IJDVL 2021; Uhrlass S J Fungi 2022.

## Review (reviewer agent, 17 Dec 2026)

Checked end to end: title matches content; all four sections coherent; picture looked at (four H&E panels, brown
sclerotic bodies arrowed in D), alt and caption match; first use of this sha256, so no reuse wording to copy.

Fixed:
- Aliases "Histoplasmosis", "Coccidioidomycosis", "Blastomycosis" equal chapter titles (17 Dec rule): renamed.
- Kathuria 2021 Mycoses citation not found: replaced by Gupta A et al., Mycopathologia 2017;182:1077-93 (AIIMS review:
  cases cluster along the Ganga, Yamuna and Brahmaputra plains, mostly farm workers; adrenal involvement commoner in
  immunocompetent patients). India block reworded to match; "West Bengal, UP, Bihar" claim removed.
- Item 9: the 2018 action was the September 2018 ban of 328 FDCs, which included several clobetasol/betamethasone
  steroid-antifungal-antibiotic creams (PMC8641741); others remain on sale. "Banning" in the IADVL sentence changed to
  "never using". IADVL source now the 2020 INTACT consensus (itraconazole 100-200 mg daily, 3-4 weeks minimum,
  continue to cure).
- Trim 26 to 25: separate tinea text merged into the tinea India block (it duplicated it). Cross-reference block kept
  so the BDG question does not sit under the block it teaches.

Confirmed: items 1, 2, 3, 5 (IDSA 2007), 6 (IVAP: amphotericin better 24-week survival; Ranjana KH, J Infect
2002;45:268-71), 7, 8, 10 (Verma IJDVL 2021; Uhrlass J Fungi 2022).
