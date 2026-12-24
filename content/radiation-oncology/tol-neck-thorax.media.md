# Media plan: tol-neck-thorax (topic 3 of 4, chapter 12 Late Effects, QUANTEC, and HyTEC, Perez & Brady 8e)

Coverage map for the whole chapter: see tol-dvh-ntcp.media.md.

## Media per section

- `h-tol3-hn`: none placed. Wanted later: CC BY axial IMRT dose wash showing parotid and constrictor sparing.
- `h-tol3-lung`: none placed. Wanted later: CT of radiation pneumonitis or fibrosis after SBRT (CC BY case report).
- `h-tol3-heart`: none; tables carry it. Wanted later: cardiac substructure atlas figure (CC BY).
- `h-tol3-oeso`: none; tables carry it.

## Drafting notes (builder, 22 Dec 2026)

Numbers checked against existing notes: parotid 25/20 Gy (hnla-definitive-crt, oral-rt-technique); larynx 44 Gy and V50 27% (oral-rt-technique, thyrt); constrictors 50 Gy (oroph-rt-planning, hnla); lung V20 30-35% and MLD 20 Gy (lungrt-stage3-crt, medrt-thymic, cardtum); oesophagus mean 34 Gy (lungrt-stage3-crt, medrt-thymic, cardtum); pericardium 26 Gy / V30 46% and V25 10% (cardtum, medrt-thymic); Darby 7.4%/Gy (brest-toxicity-followup, hodg-isrt-advanced); PENTEC anthracycline 10.5 Gy (pedlym-hl-isrt-late-effects). Lung SBRT MLD 8 Gy / V20 10-15% matches lungrt-early-sbrt and medrt-meso-trachea-gct.

## Verify

1. QUANTEC salivary: <25 Gy both, <20 Gy one, <39 Gy 50%; SMG <35 Gy (chapter); Murdoch-Kinch 39 Gy (as in oroph-rt-planning).
2. Larynx: Dmax <66 (voice), mean <50 (aspiration <30%), mean <44 and V50 <27% (oedema, RT alone); supraglottic 47 Gy ≈ 20% aspiration (chapter). The chapter text writes "<20%" for aspiration in prose and "<30%" in its summary table; table value used.
3. DARS (Nutting, Lancet Oncol 2023) constrictor ≤50 Gy and MDADI benefit (chapter, year from memory). PARSPORT (Lancet Oncol 2011) from memory.
4. Gupta T et al. Radiother Oncol 2012 TMC 3DCRT vs IMRT xerostomia trial: from memory; check citation details.
5. QUANTEC MLD table 7/13/20/24/27 Gy → 5/10/20/30/40% (chapter summary table).
6. HyTEC lung SBRT MLD <8 Gy, V20 <10-15% (chapter). Bahig ILD 32.1% vs 3.8% (chapter; citation year 2016 from memory).
7. Post-pneumonectomy limits V5 <60%, V20 4-10%, MLD <8 Gy; Dana-Farber 6/13 fatal (chapter).
8. PENTEC lung MLD <14 Gy and V20 <30% (chapter).
9. Heart: Stockholm V30-40 ~30-35% ≈ 5%; Wang (pooled dose escalation) 4/7/21%; Dutch Hodgkin HR 2.81/2.10, 25-year CHF 7.9%; PENTEC HR about 2 per 10 Gy (chapter). PENTEC heart citation first author "Bates" from memory. Lymphoma whole heart 30 Gy / 15 Gy with anthracyclines is the 8e text; modern ISRT practice is "as low as achievable" (stated).
10. Palma 2013 V60 groups 0.07/17%, G2 29/41/59%, G3 4/10/22% (chapter).
11. TG-101 thoracic table: oesophagus, great vessels, trachea, skin 3- and 5-fraction values confirmed against a JACMP 2018 lung SBRT table (PMC6036352) reproducing TG-101; heart and oesophagus 1-fraction values confirmed against the FAST-02 protocol table. Brachial plexus (17.5/24/30.5; 3 cm³ 14/20.4/27), rib (30/36.9/43; 1 cm³ 22/28.8/35), heart 3- and 5-fraction (30/38; 15 cm³ 24/32), trachea 1-fraction (20.2; 4 cm³ 10.5) and great vessels 1-fraction (37; 10 cm³ 31) from memory: check against Benedict 2010 Table III.
12. TG-101 lung critical volumes 1,500 cm³ 7/10.5/12.5 Gy and 1,000 cm³ 7.4/11.4/13.5 Gy (1-fraction values confirmed; 3/5 from memory).

## Review (22 Dec 2026, independent reviewer)

- 11: every TG-101 value in b-tol3-tg101 verified against the full TG-101 table, including brachial plexus (3 cm³ 14/20.4/27; max 17.5/24/30.5 Gy, also confirmed in PMC8186142 Table 3), rib (1 cm³ 22/28.8/35; max 30/36.9/43 Gy, 1- and 3-fraction values also in the NCT02298946 protocol), heart, great vessels, trachea and skin. No change needed.
- 12: lung critical volumes 10.5 and 11.4 Gy for 3 fractions are the 2023 corrected values (the 2010 table printed 11.6 and 12.4); block now says so.
- 1, 2, 5-10 match the chapter (larynx aspiration: chapter summary table gives under 30%, prose under 20%; table value kept).
- Added b-tol3-carotid (HyTEC reirradiation carotid row of chapter Table 12.11: Dmax under about 20-30 Gy in 5 fractions, grade 3-5 bleeding about 2-12%). Ulceration and encasement as risk factors are from the reirradiation literature, not the chapter.
- 3, 4, 9 (citation years): not re-checked against the papers (web-fetch budget exhausted).
