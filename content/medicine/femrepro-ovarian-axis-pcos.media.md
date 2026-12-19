# Media plan: the ovarian axis, puberty and polycystic ovary syndrome (ch. 392, topic 1 of 1)

One line per level-1 section: what media it has, or none and why (`docs/agents/content-media.md` §1). 1 picture
placed, no video, no active lesson (the chapter has one topic; the PCOS diagnosis is a short rule, better as a
question than a lesson).

- `h-fr-axis`: none. The cycle is a sequence carried by a numbered list; a hormone-curve diagram would need a
  redraw (Decode-style schematic, later if wanted).
- `h-fr-puberty`: none. A Tanner staging drawing would teach staging, which this note does not test; McCune-Albright
  photographs found were of children's faces or bodies, rejected.
- `h-fr-pcos-dx`: one picture.
  1. `b-fr-an-image`, after `b-fr-exclude`: acanthosis nigricans on the neck, between the breasts and in the
     elbow crease of a young woman with PCOS (kind photo). Teaches the bedside sign of insulin resistance. Back of
     the neck only; no face; no brand. A polycystic-ovary ultrasound with a clear CC BY licence was not found in
     the time cap (the candidate found was CC BY-NC-ND, rejected).
- `h-fr-pcos-mx`: none. Treatment is a table by goal.

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
|---|---|---|---|---|
| acanthosis-nigricans-pcos-neck | https://pmc-oa-opendata.s3.amazonaws.com/PMC9600076.1/diagnostics-12-02519-g001a.jpg | Acanthosis nigricans of the neck, intermammary area and antecubital fossa in PCOS (Figure 1) | Photo: Diagnostics 2022;12(10):2519, CC BY 4.0, via PMC | 8a3d2627d84434a2afc8c0b5387846b44e0e63c36ef566e850d38c1e51c40866 |

772 × 2249 px (panels A to C of Figure 1; the dermoscopy panel D is a separate file and not used). Licence checked
in the PMC open-data JSON: `license_code` "CC BY". Source caption: a 19-year-old woman with obesity and PCOS with
neck, intermammary and antecubital acanthosis nigricans.

## Drafting notes (builder, 17 Dec 2026)

- Source: Harrison's 21e, chapter 392; `source.pages` 3027 to 3032 (whole chapter). One topic. No block-level
  pages, figures or quotations. Amenorrhoea and its work-up belong to ch. 393 (`menses-`); infertility work-up to
  ch. 396 (`infert-`); this note keeps PCOS whole.
- Tuning: 4 sections, 33 blocks, 7 questions (2, 1, 2, 2), 15 cards (5, 2, 5, 3), 1 picture.

## Verify

1. PCOS prevalence "10 to 13%" (2023 guideline).
2. 2023 cycle definitions (21/35 days, fewer than 8 a year, any cycle over 90 days; 21/45 in years 1 to 3).
3. PCOM threshold 20 or more follicles per ovary and/or volume 10 mL or more (transvaginal, 8 MHz or more).
4. mFG cut-off "4 to 6 or more" with ethnic variation.
5. Adolescent rule: no ultrasound or AMH within 8 years of menarche.
6. Spironolactone after 6 months of pill; 35 µg EE plus cyproterone not first line (VTE).
7. Metformin BMI threshold 25 (23 in Asians) as stated in the 2023 guideline.
8. India block: ICMR task force multicentre PCOS study (Ganie et al.): no figure given on purpose; confirm the study
   and citation. Asian Indian obesity cut-offs 23 and 25 kg/m² (Misra, JAPI 2009).
9. Ovulation about 36 hours after the onset of the LH surge.
10. Girls: precocious before 8, delayed without breast development by 13; menarche 2 to 3 years after thelarche.

## Review (reviewer agent, 17 Dec 2026)

Fixed: (1) PCOS was renamed polyendocrine metabolic ovarian syndrome (PMOS) on 12 May 2026 (Lancet; Endocrine
Society release); recommendations unchanged, full switch at the 2028 guideline. Added a sentence to `b-fr-pcos-what`
and aliases "PMOS", "Polyendocrine metabolic ovarian syndrome". (2) Metformin "23 or more in Asians" removed from the
treatment table: recommendation 4.3.1 says BMI 25 or more only; no Asian cut-off found in the recommendation. (3) India
block now cites the ICMR-PCOS study: Ganie et al., JAMA Netw Open 2024;7(10):e2440583: NIH 7.2%, Rotterdam 19.6%,
AE-PCOS 13.6%, women 18 to 40. Asian BMI cut-offs kept, for weight and metabolic risk only.
Picture re-downloaded: sha256 matches, licence "CC BY"; back of neck only, no face, no brand; alt and caption fit.

Verify list, checked (2023 guideline, PMC10505534; updated PMOS guideline June 2026, Monash):
1. Confirmed 10 to 13% (Rotterdam). 2. Kept (2023 cycle definitions). 3. Confirmed FNPO 20 or more. 4. Kept (4 to 6).
5. Confirmed: no ultrasound within 8 years of menarche; AMH "not yet" in adolescents. 6. Confirmed: antiandrogens
after at least 6 months of pill or cosmetic therapy, with contraception; 35 µg EE plus cyproterone second line (VTE).
7. Asian 23 not found: removed. 8. Confirmed, now cited. 9. Kept (about 36 h). 10. Kept.
