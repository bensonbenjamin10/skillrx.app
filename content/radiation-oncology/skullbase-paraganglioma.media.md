# Media plan: skullbase-paraganglioma (topic 3 of 3, chapter 42 Primary Base of Skull Tumors, Perez & Brady 8e)

Coverage map for the whole chapter: see skullbase-chordoma.media.md.

## Media per section

- `h-sbpg-bio`: none; the gene table carries it.
- `h-sbpg-dx`: two pictures placed (b-sbpg-img-salt, b-sbpg-img-lyre), both from one CC BY review (Insights Imaging 2026). Panels g, h and e are AI-generated drawings in the source figure (stated in its caption); alt text says "drawings".
- `h-sbpg-mgmt`: none; the meta-analysis table carries it.
- `h-sbpg-rt`: none placed. Wanted later: a CC BY SRS or IMRT plan for jugular paraganglioma.

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
| --- | --- | --- | --- | --- |
| paraganglioma-salt-pepper-jugular | https://pmc-oa-opendata.s3.amazonaws.com/PMC13782098.1/13244_2026_2473_Fig2_HTML.webp | Salt and pepper sign of jugular paraganglioma on MRI and moth-eaten jugular foramen on CT (Figure 2) | Review: Insights Imaging 2026;17:297, CC BY 4.0, via PMC | cc5a2e069e6b8488c20daeb494a3589c88b30847b41288a40d07b08a52e22cba |
| carotid-body-lyre-sign | https://pmc-oa-opendata.s3.amazonaws.com/PMC13782098.1/13244_2026_2473_Fig11_HTML.webp | Lyre sign of carotid body paraganglioma on CT and angiography (Figure 11) | Review: Insights Imaging 2026;17:297, CC BY 4.0, via PMC | 43d35e4bcc8aa1b1ea4d8ee0dbfd4c0dbd55aebac2045e71e06fc3b74f1a06f9 |

Licence: PMC13782098.1.json license_code "CC BY". Sizes 1350x2005 and 865x2500 (webp). Looked at both; no faces or brand names.

## Verify

1. WHO 2022 endocrine and neuroendocrine classification: all paragangliomas malignant; metastatic vs non-metastatic.
2. Incidence 4-8 per million; 3% of extra-adrenal in head and neck; F:M 2-3:1; germline about 40%.
3. SDHD: multifocal about 60%, metastasis 3-5%, paternal transmission (added; not in the 8e text). SDHB: metastasis up to 40%, synchronous about 25%.
4. Growth: 1 mm/year, doubling 4.2-5.7 years (two series).
5. Metanephrines: 9% + 9% in the 182-patient series; alpha-blockade 7-14 days (Endocrine Society 2014). Methoxytyramine added (newer guidance; check it is in the current ESE/Endocrine Society text).
6. Vagal tumour displacement pattern (both carotids forward, no splaying): from radiology teaching, not the 8e text.
7. Fisch classes and De/Di modifiers (Sivalingam/Sanna 2012 revision as in the book).
8. Surgery: CN deficits 40% or more; vagal surgery 60% additional deficit; Fisch A/B under 1% vs C 71-74%; jugular GTR 60% new lower CN deficits.
9. Ivan 2011 and Campbell 2023 numbers; Suárez 2013 (91.5% vs 78.2%; 11.4% vs 28.2%; 89% vs 94%). Reviewer: all numbers match the chapter's Table 42.5 and text. The chapter names the 2023 meta-analysis's first author as Campbell; the initials, journal and title could not be confirmed (search budget ran out), so the question reference now cites it as "Campbell et al. 2023, as cited in Perez 8e" without the unverified initials. STILL UNCERTAIN.
10. Florida 45 Gy/25, 15-year LC 95%; Princess Margaret 35 Gy/15, about 93% at 10 years; SRS meta-analysis 15 Gy for 90% control; SRT 25 Gy/5 in 34 tumours, 97% at 66 months; protons 107 patients 97-100%.
11. RCR guidance: older minimum 5 mm GTV-CTV; current "no CTV margin required" (check the current RCR dose-fractionation edition).
12. Metastases: BED10 53 Gy threshold, 91% vs 62% (107 sites, 41 patients).
13. Systemic: CVD PR 37% CR 4% (matches the chapter); FIRSTMAPPP (sunitinib vs placebo, Baudin, Lancet 2024): median PFS about 9 vs 4 months (reviewer's knowledge, 8.9 vs 3.6 months; not re-checked online); belzutifan FDA approval May 2025 for adult and paediatric (12 years and over) advanced, unresectable or metastatic PPGL on LITESPARK-015 (reviewer's knowledge; not re-checked online). The Azedra withdrawal is not stated in the note. The 8e text names only temozolomide and sunitinib as second line, without FIRSTMAPPP or belzutifan.
14. India block: Lu-177 supplied domestically (BRIT/BARC); Ga-68 DOTATATE availability; high-altitude carotid body tumours in Ladakh and the Himalayas (general statement; no Indian series cited).

## Review (independent reviewer, 22 Dec 2026)

Every number checked against chapter 42 (Tables 42.3 and 42.5, dose and metastasis sections). BED arithmetic in q-sbpg-bed and b-sbpg-mets recalculated: correct. Added: population prognostic factors (b-sbpg-epi), no routine biochemical follow-up for non-secreting tumours (b-sbpg-biochem), indications for surgery over RT (b-sbpg-wait), FIRSTMAPPP effect size and the belzutifan approval (b-sbpg-systemic, new card c-sbpg-belz). Rewritten in our own structure: b-sbpg-wait, b-sbpg-volumes. India block: Ladakh sentence now states reasoning (hypoxia), not an unsourced incidence claim.

## Added by the chapter 54 reviewer (22 Dec 2026)

- New table b-sbpg-gj after the Fisch table: Glasscock-Jackson types I-IV for tympanic and jugular tumours, plus the older McCabe-Fletcher groups I-III (Perez 8e chapter 54, Table 54.2, a modification published by Wang et al 1988). Checked against a tabulated reproduction (World J Clin Cases 2024, PMC11185345 Table 1). Alias "Glasscock-Jackson classification" added. No card added (section h-sbpg-dx is at its 5-card tuning limit). Fisch was already taught (b-sbpg-fisch, q-sbpg-fisch).
