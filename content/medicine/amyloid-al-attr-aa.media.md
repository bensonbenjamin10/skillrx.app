# Media plan: Amyloidosis: AL, ATTR and AA (topic 1 of 1, ch. 112)

One line per level-1 section: what media it wants, or none and why. 2 pictures placed, no video, 1 active lesson
(`b-amy-lesson`, the only lesson in chapter 112).

- `h-amy-basics`: none placed. A Congo red slide with apple-green birefringence would teach; Europe PMC full text was
  unavailable (503) during the time cap, so none was checked. Wanted later: Congo red, bright field and polarised pair.
- `h-amy-al`: none. Macroglossia and periorbital purpura teach, but open pictures show identifiable faces; the staging is a table.
- `h-amy-attr`: two pictures.
  - After `b-amy-redflags`: `b-amy-strain-image`, longitudinal strain bull's-eye with apical sparing (kind: scan).
    **Reused**: the same file as `hf-diagnosis` and `cmp-hcm-restrictive` (library id `hf-amyloid-apical-sparing`);
    title and credit copied exactly. Already imported and registered; not listed below.
  - After `b-amy-scan`: `b-amy-scan-image`, 99mTc-HMDP scan with heart uptake above the ribs (kind: scan). Teaches
    what "grade 3" looks like.
  - Seen and not used: PMC13616537 Fig 3 (PYP grade 3 in AL, would suit the scan trap, but the whole-body panels are
    tiny and the SPECT panels busy); PMC13812933 Fig 3 (DPD planar, 600 x 227, too small).
- `h-amy-aa`: none. AA is a kidney biopsy story that the Congo red picture would cover.

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
|---|---|---|---|---|
| attr-hmdp-scan-grade3 | https://pmc-oa-opendata.s3.amazonaws.com/PMC13477558.1/cureus-0018-00000112834-i05.jpg | Bone scintigraphy with intense myocardial uptake in transthyretin cardiac amyloidosis (Figure 5) | Scintigraphy: Cureus 2026;18(7):e112834, CC BY 4.0, via PMC | f2b923c9662f9c6cded1e023f28c0a7dab4f94770f6b4eab2d0c442ddc6b9c3c |

licence_code "CC BY" in the PMC OA S3 metadata; 750 x 535 px; no face or brand name.

## Drafting notes (builder, 15 Dec 2026)

- Source: Harrison's 21e ch. 112, pages 878 to 883 (whole chapter). No block-level pages or figure numbers.
- Cross-reference: the AL section points to `myeloma-diagnosis` and `myeloma-treatment` (ch. 111). Facts kept the same
  as `myeloma-treatment` (lambda about 3:1, fat pad 70 to 80%, Mayo 2012, Dara-CyBorD, Gillmore non-biopsy rule).

## Verify

1. Fat pad sensitivity 70 to 80% for AL, "far fewer" for ATTRwt; "more than 40 precursor proteins" (ISA 2024 nomenclature).
2. "About one in ten older patients with ATTR has an unrelated monoclonal protein"; "about one in ten myeloma patients has AL".
3. Mayo 2012 thresholds (TnT 0.025 ng/mL, NT-proBNP 1,800 ng/L, dFLC 180 mg/L) and survival per stage (about 8 y, 3 y, 1 y, 6 months).
4. European stage IIIb NT-proBNP above 8,500 ng/L; "median survival of a few months".
5. ANDROMEDA haematological CR about 53% vs 18%; dFLC below 40 mg/L as the response aim; organ recovery 6 to 12 months.
6. "About 13% of older HFpEF patients with a thick LV" (González-López, Eur Heart J 2015).
7. V122I carrier rate 3 to 4% in Black Americans; V30M = Val50Met naming.
8. Gillmore 2016 specificity and PPV "close to 100%" for grade 2 or 3 plus no monoclonal protein.
9. HELIOS-B outcome wording; vutrisiran approval for ATTR-CM (FDA 2025); acoramidis ATTRibute-CM wording; eplontersen approval for ATTRv-PN only.
10. AA: SAA target "below about 4 to 10 mg/L" (Lachmann NEJM 2007).
11. India block: AA as common as or commoner than AL in Indian renal biopsy series with TB a leading cause (check a specific
    PGIMER or CMC Vellore citation and replace the general source line); ALECT2 and Punjabi ancestry (Larsen, Kidney Int 2014).
12. Anticoagulation of AF in cardiac amyloid regardless of CHA2DS2-VASc (ESC 2021 position statement).

## Verify: reviewer findings (15 Dec 2026)

1. Confirmed: fat pad about 70 to 80% in AL, lower in ATTRwt; ISA nomenclature lists over 40 precursor proteins.
2. **Fixed**: "one in ten ATTR patients has an unrelated M protein" was too low. Phull et al, Amyloid 2018: 39% (55 of 140) of
   ATTRwt patients had MGUS. Text, q-amy-mgus explanation now say "up to a third or more in some series". About 10 to 15% of
   myeloma with AL: kept.
3. Confirmed: Mayo 2012 (Kumar, J Clin Oncol 2012) TnT 0.025 ng/mL, NT-proBNP 1,800 pg/mL, dFLC 18 mg/dL; median survival
   94, 40, 14 and 6 months.
4. Confirmed: European stage IIIb NT-proBNP above 8,500 ng/L (Wechalekar, Blood 2013).
5. Confirmed: ANDROMEDA (Kastritis, NEJM 2021) haematological CR 53.3% vs 18.1%.
6. Confirmed: González-López, Eur Heart J 2015, 13.3%.
7. Confirmed: V122I (Val142Ile) about 3.4% of Black Americans; V30M = Val50Met. **Fixed** card c-amy-v122i, which called the
   carrier rate a disease rate.
8. Confirmed: Gillmore, Circulation 2016, specificity and PPV 100% for grade 2/3 with no monoclonal protein.
9. Confirmed: ATTR-ACT, ATTRibute-CM, HELIOS-B wording; vutrisiran FDA approval for ATTR-CM (March 2025). Eplontersen: approved
   for ATTRv-PN; cardiomyopathy trial (CARDIO-TTRansform) not checked for a 2026 result: still uncertain.
10. Confirmed: Lachmann, NEJM 2007: outcomes best with SAA below 4 mg/L, good below 10 mg/L.
11. **Fixed**: the unverified "PGIMER and CMC Vellore series" source replaced with Engineer et al, Saudi J Kidney Dis Transpl
    2018 (AA 72.5%, AL 17.5%; TB behind 90% of AA) and Dixit et al, Lung India 2009; wording now "AA often commoner than AL".
    ALECT2 sources: Larsen and Said, Kidney Int 2014 (third commonest renal amyloid in the US; Hispanic and Punjabi patients).
12. Confirmed: ESC 2021 position statement: anticoagulate AF in cardiac amyloid regardless of CHA2DS2-VASc.
