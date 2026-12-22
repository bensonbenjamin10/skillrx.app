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

### Web check (22 Dec 2026)

Citations were checked against Europe PMC records.

- Item 1: **checked**. Schneider U, Pedroni E, Lomax A. Phys Med Biol 1996;41:111-124 (PMID 8685250).
- Item 2: **checked**. Peters N et al. Consensus guide on CT-based SPR prediction using a HLUT. Radiother Oncol 2023;184:109675 (PMID 37084884).
- Item 3: **checked** for ICRU 90 water 78 eV, which TRS-398 Rev. 1 quotes. ICRU 49's 75 eV was not fetched.
- Item 4: **checked, fixed**. Peters N et al. Radiother Oncol 2022;166:71-78 (HZDR record Publ-31015). The cut from 3.5% + 2 mm to 1.7% + 2 mm applies to **brain tumour** patients; prostate went to 2.0% + 2 mm. b-ppr-dect now says "for brain tumours", and the summary point says "brain margins".
- Item 5: **checked, fixed**. Paganetti, Phys Med Biol 2012;57:R99 (PMID 22571913), as summarised by Schuemann et al., Phys Med Biol 2014;59:4007: with analytic calculation the total is 2.7% + 1.2 mm in simple geometry and 4.6% + 1.2 mm in complex geometry such as head and neck; with Monte Carlo it is 2.4% + 1.2 mm. Changed "under 3%" to "about 2.4%" and qualified 4.6% as complex anatomy (b-ppr-dect, the summary point and the card).
- Item 6: **partly checked**. Fredriksson, Forsgren, Hårdemark, Med Phys 2011;38:1672 (minimax, PMID 21520880). The Unkelbach probabilistic papers were not fetched.
- Item 8: **checked**. Lalonde A et al. (MGH), Radiother Oncol 2021;159:39-47 (PMID 33741469): robust optimisation versus online adaptation in head and neck IMPT.
- Item 9: **checked**. Chang JY et al., PTCOG thoracic consensus, IJROBP 2017;99:41-50 (PMID 28816159).
- Item 13: **checked** for first clinical use. Richter C et al., Radiother Oncol 2016;118:232-237 (PMID 26774764), the first clinical prompt-gamma range verification (knife-edge slit camera, head and neck, Dresden). The spectroscopy figure of 1-2 mm is still unchecked.
- Item 14: **checked** for the citation. Parodi K et al., IJROBP 2007;68:920-934 (PMID 17544003). The half-lives were not fetched.
- Items 7 and 16: **still unchecked** (web-fetch budget ran out).
