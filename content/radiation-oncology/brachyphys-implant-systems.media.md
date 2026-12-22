# Media plan: brachyphys-implant-systems (topic 2 of 3, chapter 21 Physics and Radiobiology of Brachytherapy, Perez & Brady 8e)

## Coverage map (chapter 21 sub-headings -> topic and section)

The whole-chapter map is in brachyphys-sources-dosimetry.media.md. Sub-headings taught here:

| Chapter sub-heading | Where it is taught |
|---|---|
| Interstitial brachytherapy (introduction) | `b-bis-parts` |
| Classic implant systems for temporary implants (three components) | `b-bis-parts`, `b-bis-mix-trap` |
| The Manchester system (Tables 21.7, 21.8; MCD relation; seed-line equivalence) | `b-bis-manch`, `b-bis-manch-table` (own layout), `b-bis-icru58` (MCD relation). Table 21.8 numeric lookup values left out: a calculation aid, not exam knowledge; seed-versus-line-source equivalence left out (physicist detail) |
| The Quimby system | `b-bis-quimby` |
| The Paris system (Table 21.9) | `b-bis-paris`, `b-bis-basal`, `b-bis-compare`. The spacing and margin ratios of Table 21.9 left out (the extracted table was garbled; not needed at resident level) |
| Modern approaches for temporary implantation; 3D imaging; anatomy-based optimisation | `b-bis-opt`, `b-bis-opt-trap` |
| Permanent implantation: manual approaches (power law, Memorial nomogram, MPD) | `b-bis-perm` (power law left out) |
| Permanent implantation: modern approaches (TRUS, intraoperative planning, D90, V100) | `b-bis-trus`, `b-bis-postimplant`; clinical detail cross-referred to prostlr-brachytherapy |
| Dose specification in interstitial brachytherapy: minimum target dose, minimum implant dose, MCD, DVH indices (CI, HI, EI, DNR, natural DVH) | `b-bis-spec`, `b-bis-icru58`; natural DVH and DNR left out (research tools) |
| Intracavitary brachytherapy: Manchester family; classic Manchester system | `b-bis-manch-ic` |
| Modern Fletcher-Suit applicator systems (shielding) | `b-bis-manch-ic` |
| Point A dose and TRAK; revised point A; ring and Henschke applicators | `b-bis-pointa-revised`, `b-bis-size`, `b-bis-fletcher` (Henschke left out: little used now) |
| ICRU 38 volumetric specification; Eisbruch TRAK-volume analysis | `b-bis-trak`, `b-bis-icru-table` |
| Practical systems for prescription and reporting (Table 21.10 Fletcher schemes) | `b-bis-fletcher` (scheme table left out: historical LDR milligram-hour limits) |
| Summary principles of intracavitary dose specification | `b-bis-icbt-pearl` |
| Image-guided intracavitary brachytherapy (ICRU 89, GEC-ESTRO, Vienna, Aarhus, EMBRACE I, deformable registration) | `b-bis-igbt`, `b-bis-icru-table`, India block; details cross-referred to cx-brachytherapy; deformable registration left out (research) |

## Media per section

No pictures placed.

- `h-bis-manchester`: none. Wanted later: own diagram of a Manchester planar and cylindrical implant with periphery and core loading.
- `h-bis-paris`: none. Wanted later: own central-plane diagram of Paris single plane, squares and triangles with basal dose points.
- `h-bis-permanent`: none. Postimplant CT pictures belong to prostlr-brachytherapy.
- `h-bis-icbt`: none. Wanted later: own drawing of classic vs revised point A on a tandem-and-ovoid film, and the ICRU 38 bladder and rectal points. A CC BY orthogonal-film figure could be searched in a later picture pass.

## Drafting notes (builder, 22 Dec 2026)

- Own words and own tables; the comparison table (`b-bis-compare`) and the ICRU 38/89 table are our layouts, not the book's.
- Kept consistent with cx-brachytherapy (point A definition, ICRU 89 reporting list) and prostlr-brachytherapy (seed doses, D90).
- Book vs newer source: the chapter cites the "pre-TG-43" Memorial 160 Gy MPD; current prescriptions (145/125/115 Gy) from ABS and TG-137 are used.

## Verify

1. Manchester rules: planar thirds by area (under 25, 25-100, over 100 cm²); cylinder 4:2:1:1; sphere 6:2; cube one eighth per face and two eighths core; uncrossed end 10% (plane) and 7.5% (volume); stated dose about 10% above minimum; midplane cold spot 10-30% for 1.5-2.5 cm double planes (chapter Table 21.7 and prose).
2. Quimby planar implants deliver 30-40% less TRAK per stated dose than Manchester (chapter).
3. Paris: reference 85% of basal dose; hyperdose sleeve under 8-10 mm; active length 15-20% beyond each target end; maximum thickness about 2.5 cm (chapter).
4. ICRU 58: high-dose volume at 150% of MCD; low-dose volume under 90% of prescribed dose; Manchester minimum about 80% and stated about 89% of MCD (chapter, authors' experience).
5. Optimisation: active/target length 1.33-1.5 to 1.1-1.25; inverse planning V150 29% vs 50% (chapter).
6. MPD about twice D99 with 69-89% coverage; D100 about 68% of prescription (Merrick); Potters D90 threshold 90% of prescription (chapter).
7. Manchester point A dose rate about 0.5 Gy/h (chapter gives 0.52 Gy/h classic and 65 cGy/h for Manchester-like loadings in another passage; written "about 0.5").
8. Fletcher colpostat shielding: 21-34% midline rectal and bladder reduction including tandem and contralateral ovoid (chapter).
9. Ovoid 2 to 3 cm: vaginal surface dose down 35% relative to dose at 2 cm (chapter); ring dwell positions about 7 mm from mucosa vs 10-15 mm for ovoids.
10. Revised point A and ICRU 89: chapter states ICRU 89 endorsed the classic definition; ABS uses the flange. Check the exact ICRU 89 wording.
11. Eisbruch: 204 insertions in 128 patients; volume ∝ (TRAK/D)^1.5 (chapter); reference Eisbruch A et al. IJROBP 1993 (year to confirm).
12. 2D vs 3D: points overstate cervix minimum and understate OAR maximum by 1.5-2.3 (chapter); Aarhus 91% vs 63% 3-year local control (Lindegaard 2013).
13. Mahantshetty U et al., IBS-GEC ESTRO-ABS CT contouring recommendations, Radiother Oncol 2021 (journal and year to confirm).

## Reviewer check (independent reviewer, 22 Dec 2026)

Chapter 21 re-read once (Drive copy deleted after reading). Coverage map checked; no resident-level gap found.

- Confirmed against the chapter: items 1 (Table 21.7 rules), 2, 3 (Table 21.9; hyperdose sleeve under 8-10 mm; 15-20% extension), 5, 6 (Merrick D100 68%, Yu 6 mm, Potters 90%), 7 (0.52 Gy/h), 8 (21-34%), 9 (35%; ring 7 mm vs 10-15 mm), 11 (Eisbruch A et al. IJROBP 1993;25:733-744; 204 insertions in 128 patients).
- Item 10, ICRU 89 point A: the chapter says ICRU 89 endorses the classic definition; the ICRU 89 text available to us states only that its point A is "clearly linked to the applicator position". Wording now: ICRU 89 ties point A to the applicator at the level of the vaginal fornices (top of ovoids or ring), and ABS 2012 does the same for ovoids, consistent with cx-brachytherapy (c-cx-abs-pointa). The exact ICRU 89 sentence was not seen; check it if the full report becomes available.
- Item 12: Aarhus 91% vs 63% local control could not be verified (fetch budget ran out); the numbers were removed and the sentence kept qualitative. EMBRACE I 5-year local control 92% (Pötter, Lancet Oncol 2021) kept. The 1.5-2.3 factor and the Fletcher "within about 12%" are as the builder read them in the chapter; not re-checked by the reviewer.
- Originality: the TRAK sentence ("treating until an isodose encloses a fixed volume") was close to the chapter wording; rewritten.
