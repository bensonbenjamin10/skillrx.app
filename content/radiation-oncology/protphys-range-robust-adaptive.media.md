# Media plan: protphys-range-robust-adaptive (topic 2 of 2, Perez & Brady 8e chapter 11, Physics and Dosimetry of Proton Therapy)

The coverage map for the whole chapter is in protphys-dosimetry-qa.media.md. This topic teaches the uncertainty, robust planning, site planning, imaging, adaptation and range-verification rows. Range-uncertainty basics (3.5% + 1-3 mm margins, PTV breakdown, DECT, Monte Carlo) stay in particle-physics-rbe and are cross-referred, not repeated.

## Media per section

0 pictures (picture search not run: the session's web search budget was used up; ship without).
- `h-ppr-sources`: none placed. Wanted later: a drawn stoichiometric HLUT (HU vs SPR, piecewise segments for lung, fat, soft tissue, bone).
- `h-ppr-robust`: none placed. Wanted later: a CC BY robust-evaluation DVH band figure (nominal vs error scenarios for CTV and brainstem).
- `h-ppr-sites`: none placed. Wanted later: a CC BY scanned CSI plan showing gradient-matched junctions, and an en face breast proton plan.
- `h-ppr-adapt`: none placed. Wanted later: a CC BY prompt-gamma or PET activity profile against the planned dose (Monte Carlo vs measured).

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
| --- | --- | --- | --- | --- |

## Verify

Reviewer pass, 22 Dec 2026. **Web search was unavailable to the reviewer** (shared budget used up), so no item was checked against its primary publication. "UNCHECKED" = not verified; "chapter" = matches the 8e text.

1. Schneider, Pedroni, Lomax 1996 (Phys Med Biol 41:111) stoichiometric method: UNCHECKED (citation believed right).
2. EPTN HLUT consensus guide, Peters N et al., Radiother Oncol 2023: UNCHECKED.
3. ICRU 90 I-value of water 78 eV (ICRU 49: 75 eV): UNCHECKED (well established).
4. Dresden DECT direct-SPR margin reduction from about 3.5% + 2 mm to about 1.7% + 2 mm (Peters et al., Radiother Oncol 2022): **UNCHECKED**.
5. Paganetti 2012 range-uncertainty totals, about 4.6% + 1.2 mm analytic and "under 3% + 1.2 mm" with Monte Carlo: **UNCHECKED**; consistent with particle-physics-rbe (which cites Paganetti 2012 and uses 3.5% + 1-3 mm as the clinical generic margin).
6. Robust optimisation families and authors (Fredriksson 2011 minimax; voxel-wise worst case; Unkelbach probabilistic): UNCHECKED; families chapter refs 25-28.
7. Typical robust settings (3 mm head and neck, 5 mm body, 3-3.5% range, 14-21 scenarios): practice ranges, UNCHECKED; consistent with particle-physics-rbe ("±3.5% range and 3 mm shifts").
8. Lalonde 2021 Radiother Oncol (online adaptation vs robust optimisation for H&N): UNCHECKED (chapter ref 32 supports the principle).
9. No consensus for motion over 1-2 cm: chapter. PTCOG thoracic consensus (Chang 2017): UNCHECKED; same citation as particle-delivery-carbon-neutrons.
10. Scattered CSI three levels, 4-5 fields each, 12-15 fields: chapter.
11. PSI online adaptation: chapter says only that PSI "has begun"; reviewer softened "the first centre" to "among the first centres" (block and card c-ppr-online).
12. Dresden in-room MRI: chapter says one in-room MR deployment, in Dresden; reviewer reworded "the first in-room MRI" to "the one in-room MRI ... that the 8e chapter lists".
13. Prompt-gamma slit camera first clinical use, Dresden 2016 (Richter et al.): UNCHECKED; spectroscopy about 1-2 mm UNCHECKED.
14. C-11 half-life about 20 min, O-15 about 2 min, PET activity ending a few mm before the peak, Parodi 2007 IJROBP: UNCHECKED (half-lives well established).
15. Breast: skin dose higher (no build-up), range error at chest wall-lung interface, single en face beam, nodes within maximum field size: chapter.
16. India block (both centres use robust optimisation and in-room volumetric imaging): UNCHECKED per centre.
17. Reviewer fixes: smearing direction corrected in b-ppr-margins and c-ppr-smear (the thinnest compensator value pushes the distal dose surface deeper, not "back"); placeholder "{IMG}" in b-ppr-igrt replaced by the exact title of immob-setup-margins-igrt; eye row added to b-ppr-sites-table (ocular is the most-treated site by patient numbers, chapter; "about 70 MeV or less" from the chapter's 70 MeV); second-cancer sentence added to b-ppr-csi (chapter: lower out-of-field risk, similar in-field).
