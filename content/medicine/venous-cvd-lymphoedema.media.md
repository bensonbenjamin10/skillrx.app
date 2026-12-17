# Media plan: Chronic venous disease, varicose veins and lymphoedema (ch. 282, topic 1 of 1)

One line per level-1 section: what media it has, or none and why (`docs/agents/content-media.md` §1). 1 picture
placed, no video, no active lesson (the chapter is recognition and classification; a step-by-step case adds little
over the ulcer table and the questions).

- `h-venous-why`: one picture. `b-venous-ulcer-image`, after `b-venous-ulcers`: a gaiter-area venous ulcer with
  pigmentation and scaling, healing over about three months under compression (kind photo). Teaches the site and
  look of a venous ulcer and that compression heals it. Leg only; no face. Wheelchair parts in the background carry
  no brand name. A labelled photo of C2 varicose veins and a CEAP C4 skin panel would also teach; none found in time.
- `h-venous-dx`: none. A duplex reflux trace would help residents; no clean CC BY figure found within the time cap.
- `h-venous-treat`: none. Methods are a table; a photo of an ablation catheter would be decorative.
- `h-venous-lymph`: none placed. A photo of Stemmer sign or lower-limb lymphoedema with squared toes would teach;
  the one candidate (PMC10328586, Figure 1) showed underwear and printed hospital linen, so it was rejected.
  Filarial lymphoedema pictures belong to `filaria-lymphatic-tpe`.

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
|---|---|---|---|---|
| venous-leg-ulcer-compression-healing | https://pmc-oa-opendata.s3.amazonaws.com/PMC12824817.1/cureus-0017-00000099902-i01.jpg | Venous leg ulcer healing under compression therapy, four time points (Figure 1) | Photo: Cureus 2025;17(12):e99902, CC BY 4.0, via PMC | 9e4b64aaf6846ba4d2fa5f75ada12ac769df9450e0f35c55e429616101277883 |

750 × 372 px. Licence checked in the PMC open-data JSON: `license_code` "CC BY". Europe PMC returned 503; found
through OpenAlex (CC BY filter) and fetched from the S3 copy. Panels carry the printed letters (A) to (D).

## Drafting notes (builder, 17 Dec 2026)

- Source: Harrison's 21e, chapter 282; `source.pages` 2115 to 2120 (whole chapter). No block-level pages, figures
  or quotations.
- Cross-references, not repeated: post-thrombotic syndrome and DVT in `vte-treatment` (and `vte-diagnosis`);
  filarial lymphoedema, MMDP and mass drug administration in `filaria-lymphatic-tpe`; ABI and arterial ulcers in
  `pad-peripheral-artery-disease`; the diabetic neuropathic foot in `dmc-nerve-foot-heart`.
- Tuning: 4 sections, 35 blocks, 7 questions (2, 1, 2, 2), 18 cards (5, 3, 5, 5), 1 picture, no lesson.

## Verify

1. CEAP 2020 revision: C4c corona phlebectatica, C2r and C6r recurrent, Es subdivisions; C1 sizes (telangiectasia
   under 1 mm, reticular 1 to 3 mm).
2. Duplex reflux cut-offs: over 0.5 s superficial (and deep calf), over 1 s femoral and popliteal (ESVS 2022).
3. ABI thresholds for compression (ESVS 2022 / wound guidelines): reduced compression at about 0.5 to 0.8; avoid
   strong compression below about 0.5 or ankle pressure below 60 mmHg. Exact ESVS wording varies.
4. Stocking strengths (20 to 30, 30 to 40 mmHg) and "about 40 mmHg" multilayer bandaging.
5. EVRA (Gohel, NEJM 2018): ablation within 2 weeks; ESCHAR recurrence result.
6. ESVS 2022 strength for MPFF versus other venoactive drugs; pentoxifylline for ulcer healing.
7. ESVS 2022: endovenous thermal ablation first choice; non-thermal and foam positioning.
8. Primary lymphoedema: Milroy VEGFR3/FLT4; FOXC2 lymphoedema-distichiasis; praecox ages; tarda after 35.
9. "Filariasis commonest cause worldwide and in India"; arm lymphoedema after breast surgery commonest in high-income countries.
10. India block: occupational pattern and late presentation are drawn from general clinical experience; no Indian
    study cited. Add an Indian series or a Venous Association of India statement if one is confirmed; otherwise soften.

## Review (reviewer agent, 17 Dec 2026)

1. CEAP 2020 (Lurie, J Vasc Surg Venous Lymphat Disord 2020): C4c corona phlebectatica, C2r/C6r, En, C1 under 1 mm /
   reticular 1 to 3 mm, C2 3 mm or more: confirmed.
2. Duplex reflux over 0.5 s superficial and over 1 s femoral/popliteal: standard (ESVS 2022 / SVS-AVF); kept.
3. **Fixed**: ESVS 2022 Rec. 72: no sustained compression if ankle pressure below 60 mmHg, toe pressure below 30 mmHg or
   ABI below 0.6; Rec. 74 modified compression under supervision for mixed ulcers. The note used 0.5; block, card and
   question explanation corrected to 0.6 (question ABI 0.45 still fits).
4. Stockings 20 to 30 / 30 to 40 mmHg; ESVS 2022 compression of 40 mmHg or more at the ankle for active VLU: kept.
5. EVRA (Gohel NEJM 2018): ablation within 2 weeks, faster healing, more ulcer-free time; ESCHAR recurrence: confirmed.
6. **Fixed**: "ESVS 2022 gives MPFF the strongest support" could not be confirmed as a class difference; now "MPFF has
   the most trial evidence" (block and card). Pentoxifylline and MPFF as adjuncts for healing kept.
7. ESVS 2022: endovenous thermal ablation first choice; HL/S if EVTA unavailable (Rec. 35): confirmed.
8. Milroy VEGFR3/FLT4 AD, FOXC2 lymphoedema-distichiasis, praecox to 35, tarda after 35: confirmed.
9. Filariasis commonest cause worldwide and in India: consistent with filaria-lymphatic-tpe. Lipoedema row softened to
   "almost always women".
10. **Fixed** India block: the occupation list and "C4 to C6 at presentation" had no source. Rewritten on two Indian
    series: Joseph N et al. Ann Med Surg 2016;8:21-27 (Mangalore, 170 patients: prolonged standing commonest risk
    factor in about half; pigmentation about half; healed ulcer 45%) and Kumar A et al. Cureus 2024;16(9):e69138
    (AIIMS Deoghar, 56 patients: 66% long-standing workers; active ulcer 46%). ESVS source replaced by these.
11. **Fixed** cross-reference: b-venous-causes said PTS "prevention and scoring" are in vte-treatment, which does not
    cover PTS; now points there only for DVT treatment.
12. No ESVS 2023 lymphoedema guideline could be found (ESVS 2023 is antithrombotic therapy); ISL 2023 consensus kept as
    the lymphoedema reference.

Picture: re-downloaded; sha256 and 750 x 372 match; license_code "CC BY". Looked at it: four leg photos, days 10, 22,
101 and 104 (original legend), ulcer near the ankle with pigmented scaly skin, healing under strict compression.
Caption "about three months" fits. Wheelchair and shoes in view, no brand or face.
