# Media plan: MGUS, smouldering and multiple myeloma: diagnosis and staging (topic 1 of 2, ch. 111)

One line per level-1 section: what media it wants, or none and why. 2 pictures placed, no video, 1 active lesson
(`b-myd-lesson`, the only lesson in chapter 111).

- `h-myd-spectrum`: none. The spectrum is a set of thresholds; the table `b-myd-spectrum-table` teaches it better than a picture.
- `h-myd-presentation`: one picture placed. After `b-myd-kidney`: `b-myd-skull-image`, lateral and frontal skull films with
  multiple punched-out lytic lesions (kind: scan). Teaches the "pepper-pot" skull and the absent sclerotic rim.
- `h-myd-tests`: one picture placed. After `b-myd-spep-trap`: `b-myd-marrow-image`, marrow aspirate with sheets of plasma
  cells and rouleaux (kind: micrograph). Teaches what a plasma cell and rouleaux look like. An electrophoresis trace
  with an M spike would also teach; none found under CC BY in the time cap (the same article's Figure 1 shows an
  oligosecretory trace with no spike, which would mislead here).
- `h-myd-staging`: none. Staging is a table of numbers.

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
|---|---|---|---|---|
| myeloma-skull-lytic-xray | https://pmc-oa-opendata.s3.amazonaws.com/PMC12648541.1/omaf242f2.jpg | Skull radiographs with multiple lytic lesions in multiple myeloma (Figure 2) | Radiograph: Oxf Med Case Reports 2025;2025(11):omaf242, CC BY 4.0, via PMC | 236cea60258a9c0196ca7d4c07b460e1e99fa39d2c7a63fd67af497878fdf60e |
| myeloma-marrow-plasma-cells | https://pmc-oa-opendata.s3.amazonaws.com/PMC12648541.1/omaf242f5.jpg | Bone marrow aspirate with numerous plasma cells and rouleaux in multiple myeloma (Figure 5) | Aspirate: Oxf Med Case Reports 2025;2025(11):omaf242, CC BY 4.0, via PMC | e2408262449d0dcfcc82c000df981f39605a28e79be1e188fea79b6256154b48 |

Both: licence_code "CC BY" in the PMC OA S3 metadata; 755 x 345 and 720 x 724 px; no faces or brand names.

## Drafting notes (builder, 15 Dec 2026)

- Source: Harrison's 21e ch. 111, pages 866 to 877 (whole chapter). No block-level pages or figure numbers.
- Scope: spectrum, presentation, tests, staging. Treatment, supportive care, AL amyloidosis, Waldenström, POEMS and
  plasmacytoma are in `myeloma-treatment`.

## Verify

1. IMWG 2014 thresholds as written (calcium 2.75 mmol/L or 0.25 above ULN; creatinine 177 µmol/L or CrCl below 40;
   Hb below 10 or 2 below LLN; FLC ratio 100 with involved chain 100 mg/L; MRI more than one lesion of 5 mm).
2. Smouldering 10% a year for 5 years; Mayo 2/20/20 (Lakshman et al, Blood Cancer J 2018): high risk about 50% at 2 years.
3. MGUS Mayo risk factors (M protein 15 g/L, non-IgG, abnormal FLC ratio) and follow-up interval (6 months, then 2 to 3 years for low risk).
4. Normal FLC ratio 0.26 to 1.65; "about 98%" detection with SPEP + IFE + sFLC; "about one in five" light-chain-only.
5. R2-ISS points (ISS II 1, ISS III 1.5, del17p 1, LDH 1, t(4;14) 1, 1q 0.5) and four groups.
6. India block: median age about a decade younger and more renal failure at diagnosis in Indian series; the source
   line names the centres generally, check a specific citation (e.g. AIIMS or PGIMER series) and replace.
7. IMWG 2019 imaging: whole-body low-dose CT first line.

## Review (reviewer agent, 15 Dec 2026)

Confirmed: 1 (IMWG 2014, Rajkumar Lancet Oncol 2014), 3 (Mayo MGUS risk; IMWG 2010 follow-up), 4, 5 (R2-ISS, D'Agostino JCO 2022: groups 0 / 0.5-1 / 1.5-2.5 / 3-5), 7 (IMWG 2019 imaging, Hillengass Lancet Oncol 2019).
Fixed: 2, Lakshman 2018 high-risk 2-year progression is 44%, so "about half" became "nearly half (about 44%)".
Added: 2025 IMS/IMWG high-risk definition (Avet-Loiseau, JCO 2025) to `b-myd-cyto`; t(4;14), t(14;16) and t(14;20) count only with 1q gain or del(1p32).
Fixed: 6, India block now cites Veerendra et al, Cancer Res Stat Treat 2023;6(3):392-399 (Bengaluru, n=106, median 57, ISS III in 80-90%) and Bora, Cancer Epidemiol 2019;59:215-220 (NCRP data, peak 60-69). The generic AIIMS/PGIMER line was removed.
