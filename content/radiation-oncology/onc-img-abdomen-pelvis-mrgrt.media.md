# Media plan: onc-img-abdomen-pelvis-mrgrt (topic 3 of 3, chapter 30 Oncologic Imaging and Oncologic Anatomy, Perez & Brady 8e)

One line per level-1 section. 2 pictures placed (1 reused). The chapter's coverage map is in onc-img-modalities-pet.media.md.

- `h-oi3-abd`: none. Resectability table carries it. Wanted later: CC BY pancreatic-protocol CT showing SMA abutment.
- `h-oi3-nodes`: b-oi3-inguinal-img, compartment-shaped inguinal CTV on six CT levels, CC BY, BMC Cancer 2024 (**reused**: same file as vulva-rt-chemoradiation b-vr-groin-ctv-img; title and credit copied exactly; library id vulva-inguinal-ctv-compartment, already in the register).
- `h-oi3-organs`: none. Prostate zone table carries it. Wanted later: CC BY T2 MRI of cervix with intact versus broken stromal ring; prostate mpMRI with PI-RADS 5 lesion.
- `h-oi3-mrgrt`: b-oi3-adapt-img, position alignment versus adaptive replanning on a 1.5 T MR-linac (cervix), CC BY, J Radiat Res 2026.

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
|---|---|---|---|---|
| onc-img-mrlinac-cervix-adapt | https://pmc-oa-opendata.s3.amazonaws.com/PMC13202310.1/rrag013f1.jpg | Position-alignment versus adaptive replanning on a 1.5 T MR-linac for cervical cancer, three fractions (Figure 1) | Diagram: J Radiat Res 2026;67(3):467-472, CC BY 4.0, via PMC | c41958b17cce3c3df3144b2cfd92f8ffca69c139641d6d4febb3d125c2c29c3e |
| vulva-inguinal-ctv-compartment (reused, already imported) | https://pmc-oa-opendata.s3.amazonaws.com/PMC11465914.1/12885_2024_13015_Fig3_HTML.jpg | Inguinal node positions and a compartment-shaped inguinal CTV on six axial CT levels (Figure 3) | Scan: BMC Cancer 2024;24:1254, CC BY 4.0, via PMC | 0360f7d160bf053343cabdf68e271de62c709cef05c2a57f6ded8c9a5e598b23 |

Licence checked from PMC13202310.1.json: license_code "CC BY". 659 x 393 px (long side over 640). Looked at: sagittal MRI panels with dose lines and labels; no faces, no vendor name. Page range of the J Radiat Res article (467-472) from the PMC citation "67(3):467–72".

## Drafting notes (builder, 22 Dec 2026)

- Source: Perez & Brady 8e chapter 30, read once in context (not saved); own words; resectability, prostate zones and MR-linac tables are our own.
- **Book discrepancy:** the 8e text sends the right testis "following the left testicular vein" and puts its nodes at L3-L4. Standard anatomy: right gonadal vein to IVC, landing zone interaortocaval/paracaval about L1-L3; left to left renal vein and left para-aortic nodes. Block b-oi3-gonads says so.
- Newer than the 8e text: NCCN resectability categories, VI-RADS, PI-RADS v2.1 sequence dominance, proPSMA, EMPIRE-1, MIRAGE, SMART; MR-only planning and ERE (task focus).

## Verify

1. NCCN pancreatic resectability wording (current version), especially body/tail coeliac rules.
2. LI-RADS LR-5 shorthand (arterial hyperenhancement, washout, capsule) in at-risk patients.
3. Pancreatic duct over 3 mm dilated (chapter: "ductal dilatation over 3 mm"); CBD normal size not given.
4. Taylor 2005 / Vilarino-Varela 2008: 7 mm covers about 95% of nodes (chapter); presacral 1 cm strip (chapter).
5. Para-aortic left-sided clustering to the psoas (Kabolizadeh 2013, chapter); inguinal nodes at 2 cm or more (Kim 2012, chapter).
6. Right testis landing zone L1-L3 interaortocaval (Donohue mapping, from knowledge).
7. Peritoneal reflection 7-9 cm men, 5-8 cm women (chapter); synchronous liver metastases up to 20% (chapter).
8. VI-RADS (Panebianco, Eur Urol 2018).
9. Cervix MRI accuracy about 85% (chapter); PET para-aortic sensitivity about 85%, specificity 95% (chapter).
10. Prostate zone shares (PZ about 70% of gland and of cancers; TZ 5% of gland, 10-20% of cancers; CZ 25% of gland, 5-10% of cancers). Chapter gives PZ 60-70% of cancers, CZ about 10%.
11. FLAME (Kerkmeijer JCO 2021): 571 men; 5-year bDFS 92% vs 85%; focal boost up to 95 Gy with 77 Gy/35.
12. proPSMA (Hofman Lancet 2020): accuracy 92% vs 65%. EMPIRE-1 (Jani Lancet 2021).
13. MIRAGE figures match prostlr-ebrt-sbrt (about 43% to 24% GU; 10.5% to 0% GI).
14. SMART (Parikh IJROBP 2023): 50 Gy/5 with adaptation; low serious GI toxicity (no number given).
15. MR-linac specifications: 0.35 T 6 MV FFF; 1.5 T 7 MV FFF; MR-CT prostate fusion uncertainty about 2 mm (from knowledge).
16. PARCER (Chopra JCO 2021): IG-IMRT reduced late bowel toxicity vs 3D-CRT.
17. b-oi3-india: the TRUS-based brachytherapy statement is general Indian practice; a named Indian TRUS study could be added as a source.

## Reviewer check (independent reviewer, 22 Dec 2026)

Read Perez 8e ch 30 once from Drive (not saved). Coverage map rows for this topic match the chapter; the MR-linac, MR-only, ERE and adaptation sections are task-focus additions (the chapter has no MRgRT section).

- Item 6 (right testis): confirmed the chapter's slip. The 8e text says the right testis drains along the lower IVC at about L3-L4 "following the left testicular vein"; the left side follows the left testicular vein to renal hilar nodes. b-oi3-gonads (right: IVC, interaortocaval/paracaval about L1-L3; left: left renal vein, left para-aortic) is the standard anatomy and matches testis-seminoma-stage1 (b-ts1-spread).
- Item 4 (7 mm): chapter states 7 mm is the minimum margin to cover 95% of USPIO-identified nodes; block matches.
- Item 15 (MR-linac): 0.35 T 6 MV FFF and 1.5 T 7 MV FFF correct. Corrected the "practical limits" row: both systems have a 70 cm bore (not a 1.5 T-only limit); 1.5 T field about 22 cm long craniocaudally; 0.35 T maximum field about 27 x 24 cm; new shared row r-oi3-mrlinac-6. From vendor specifications known to the reviewer; not re-searched (search budget exhausted).
- Items 3, 5, 7, 9, 10: match the chapter (duct over 3 mm; para-aortic left clustering; inguinal 2 cm or more; reflection 7-9 / 5-8 cm; liver metastases up to 20%; MRI about 85%; PET para-aortic 85/95%; CZ about 10% of cancers).
- Items 11-14, 16: FLAME, proPSMA, EMPIRE-1, MIRAGE (24.4% vs 43.4% GU; 0% vs 10.5% GI), SMART, PARCER consistent with the other rad onco notes.
- Pictures: both re-downloaded; sha256 match; CC BY. J Radiat Res figure checked against the article: Elekta Unity 1.5 T, five patients, SBRT boost 21 Gy/3 for cervical cancer unsuitable for brachytherapy; adaptive plans improved PTV D90 and met OAR limits while position-alignment plans exceeded sigmoid and rectum limits. Caption rewritten to say exactly that. Inguinal CTV figure (reused) matches its alt text and caption.
