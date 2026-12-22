# Media plan: rps-preop-rt-technique (topic 2 of 2, chapter 82 Retroperitoneum, Perez & Brady 8e)

Coverage map for the whole chapter: see rps-strass-surgery.media.md. This topic carries the chapter's "Radiation
Therapy Techniques", "Treatment Sequelae", "Lymphomas" and "Other Lesions" sections, the IORT results and the
unresectable-disease doses.

## Coverage map (this topic's share)

| Chapter sub-heading | Section and blocks |
| --- | --- |
| EBRT: candidates, surgeon-oncologist plan, kidney and liver checks, simulation, 4D CT, motion over 1 cm, fusion, PET, protons | `h-rp2-who` b-rp2-who, b-rp2-organs, b-rp2-sim, b-rp2-pearl1 |
| Target delineation (iGTV/ITV 1.5 cm, edits, inguinal 3 cm, no-4D margins, below iliac crest, PTV; postoperative volumes, tissue expanders) | `h-rp2-vol` b-rp2-gtv, b-rp2-voltab, b-rp2-edit, b-rp2-postop, b-rp2-trap |
| Dose (50.4/28 or 50/25), high-risk margin boost (experimental, MGH trial), postoperative boost after R1 | `h-rp2-dose` b-rp2-dose, b-rp2-hrm, b-rp2-hrm-status, b-rp2-dosetab |
| Organs at risk (list, RTOG atlas, QUANTEC-derived limits) | `h-rp2-oar` b-rp2-oartab, b-rp2-kidney, b-rp2-bowel; atlas in b-rp2-edit |
| Treatment planning and delivery (IMRT vs 3D, Swanson; Wong; CBCT; antiemetics) | `h-rp2-dose` b-rp2-plan, b-rp2-plan-image |
| Additional techniques: IOERT doses and energies, HDR-IORT (HAM applicator), pros and cons | `h-rp2-iort` b-rp2-iort |
| Results: NCI IORT trial, IORT series (Gieschen, Alektiar, Petersen) | `h-rp2-iort` b-rp2-iort-ev. Left out: Petersen per-row numbers. |
| Treatment sequelae | `h-rp2-iort` b-rp2-acute, b-rp2-late, b-rp2-pearl2; b-rp2-kidney |
| Lymphomas | `h-rp2-other` b-rp2-othertab |
| Other lesions (neuroblastoma, adult Wilms, schwannoma, desmoid, EGCT, IGCCCG) | `h-rp2-other` b-rp2-othertab, b-rp2-gct, b-rp2-desmoid |

## Media per section

- `h-rp2-who`: none; simulation is text.
- `h-rp2-vol`: none placed. Wanted later: a CC BY axial CT showing iGTV, ITV edited off kidney and bone, and bowel allowance (Baldini 2015 figure is not CC BY).
- `h-rp2-dose`: one picture placed, b-rp2-plan-image (preoperative VMAT plan, 50.4 Gy in 28, for a recurrent WDLPS). The panels are small (751 x 204 overall) but the long side passes 640 px; isodose lines and tumour are readable. On-screen text shows only the plan label and the dose algorithm name; no brand logo, no face.
- `h-rp2-oar`: none; the limits table carries it.
- `h-rp2-iort`: none placed. Wanted later: a CC BY photograph of an HDR-IORT flexible applicator on a tumour bed.
- `h-rp2-other`: none; the table carries it.

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
| --- | --- | --- | --- | --- |
| rps-preop-vmat-plan | https://pmc-oa-opendata.s3.amazonaws.com/PMC9857550.1/curroncol-30-00047-g001.jpg | Preoperative VMAT plan for retroperitoneal liposarcoma (Figure 1) | Plan: Curr Oncol 2023;30(1):598-609, CC BY 4.0, via PMC | a88700bc477da7a769beb712b41dcd53d73242943126b44ffeb323da3dfa6295 |

Licence: PMC9857550.1.json license_code "CC BY". Size 751 x 204 (JPEG). Looked at it; no faces or brand names. Not used by any other note (sha256 grep, 22 Dec 2026).

## Drafting notes (builder, 22 Dec 2026)

- Second builder pass. Fixed the validator error: q-rp2-other sat directly under b-rp2-gct (which it teaches); b-rp2-gct now comes before b-rp2-desmoid, so the question follows the desmoid block.
- Fixed: the Tzeng 2006 margin-boost study is from the University of Alabama at Birmingham and appeared in Cancer (not MD Anderson, not IJROBP); block b-rp2-hrm, q-rp2-hrm explanation and reference, and card c-rp2-hrmdose corrected.
- Fixed: DeFi (nirogacestat) first author Gounder (was "Kasper/Gounder").
- Added from the chapter: Swanson 2012 and Wong 2014 named; Yarlagadda 2024 proton series; schwannoma biopsy caution and NF1/MPNST; lymphoma MRI signal; desmoid RT-alone control about 80%; germ cell markers and IGCCCG use.
- Consistent with stsrt-volumes-technique (IORT about 10-20 Gy, nerve risk) and stsrt-preop-postop-dose (50 Gy in 25 preoperative standard; hypofractionation not routine).

## Verify

1. Baldini EH et al., IJROBP 2015;92:602-12 (international consensus): candidates; iGTV + 1.5 cm ITV; 0 mm into bone, kidney, liver; 5 mm into bowel and air; 3 cm inguinal canal; no-4D margins 2-2.5 cm SI and 1.5-2 cm radial; below the iliac crest 1.5 cm; PTV per institution. The "about 5 mm PTV with daily soft-tissue imaging" in the table is common practice, not a consensus number.
2. OAR limits (as in the consensus and the 8e text): stomach D100 < 45 Gy; bilateral kidney mean 15-18 Gy; remaining kidney V18 < 15%; bowel (peritoneal space) V45 < 195 cm³; residual liver mean < 26 Gy; cord < 50 Gy.
3. Surgery timing after preoperative RT: 4-8 weeks written (STRASS protocol as recalled); 8e text says 3-8 weeks.
4. Tzeng CW et al., Cancer 2006;107:371-6 (UAB): 45 Gy/25 with SIB to 57.5 Gy to the margin at risk. Confirm the schedule.
5. DeLaney TF et al., Adv Radiat Oncol 2017;2:85-93: IMPT SIB to the high-risk margin; 63 Gy(RBE)/28 as the recommended boost with 50.4 Gy(RBE) elsewhere. Confirm the dose levels and the stated recommended dose.
6. Yarlagadda S et al., Adv Radiat Oncol 2024;9:101431: dose-escalated preoperative protons, tolerance acceptable.
7. IOERT doses (10 Gy R0, 12.5-15 Gy R1, 15-20 Gy R2; 9-15 MeV) and HDR-IORT (HAM, catheters 1 cm apart, 10-20 Gy at 5-10 mm, targets 0.5 cm or less thick): 8e text, citing Czito 2011.
8. Sindelar, Arch Surg 1993: IORT 20 Gy (11-15 MeV) + 35-40 Gy vs 50-55 Gy; in-field relapse lower; enteritis 13% vs 50%; neuropathy about 60% (mild 13%, moderate-severe 47%) vs 6%; no OS difference.
9. Gieschen, IJROBP 2001 and Alektiar, IJROBP 2000: local control better with IORT boost (non-randomised).
10. Kidney: nephritis above about 30 Gy (8e text); QUANTEC bilateral mean < 18 Gy and V20 about 32% (QUANTEC).
11. CTCAE v5 diarrhoea and nausea grade 3 wording.
12. Desmoid: Desmoid Tumor Working Group, Eur J Cancer 2020 (surveillance first); sorafenib (Gounder, NEJM 2018); nirogacestat DeFi (Gounder, NEJM 2023); RT 50-56 Gy; Nuyttens 2000 (41% to 75% after R1/R2; RT alone up to about 80%); FAP 10-30%. Newer than the 8e text, which still lists 50-60 Gy with 5-7 cm margins.
13. Extragonadal germ cell tumours (Bokemeyer, JCO 2002): retroperitoneal seminoma about 90% OS; retroperitoneal nonseminoma 62% 5-year; primary RT worse PFS; beta-hCG raised in 10-15% of seminomas.
14. Adult Wilms tumour (Ali, Cancer 2012, SEER): 5-year OS 69% vs 88%; schwannoma about 4% of retroperitoneal tumours.
15. India block: proton centres (Apollo Chennai; Tata Memorial ACTREC, Navi Mumbai) operating in 2026; renogram availability is a general statement.

## Reviewer pass (22 Dec 2026, a different agent from the builder)

Chapter 82 read once from Drive (copy deleted). Coverage map checked: complete. Originality: b-rp2-postop and the
IOERT-versus-HDR-IORT comparison in b-rp2-iort followed the book's sentences too closely and were rewritten. Picture
re-downloaded: sha256 matches, CC BY confirmed, 751 x 204; the article caption confirms red = GTV, yellow = CTV,
blue = PTV, 50.4 Gy in 28, recurrent WDLPS. No faces or brands.

Verify list, results:
3. CONFIRMED. Surgery 4-8 weeks after RT is the STRASS protocol (Lancet Oncol 2020) and the GEIS 2023 recommendation; the 8e text's 3-8 weeks is noted in b-rp2-dose. (Limb sarcoma in stsrt- uses about 4-6 weeks; a different setting, not a contradiction.)
4. CONFIRMED. Tzeng 2006 (Cancer 107:371-6; UAB authors): 16 patients, 45 Gy/25 with 57.5 Gy to the margin at risk; 2-year local control 80%. Patient count added.
5. CORRECTED. DeLaney 2017: IMPT SIB to the high-risk margin at 60.2, 61.6 and 63.0 Gy(RBE) in 28 with 50.4 Gy(RBE) elsewhere, 11 patients; no DLT and no MTD; phase 2 opened at 63 Gy(RBE). "Settled on" replaced by "escalated up to"; the grade 3 retained-ureter hydronephrosis (ureter limit lowered to 50.4) added.
7. CHANGED. IOERT after R0 is "about 10 Gy" in the chapter (Czito 2011); the table and card said 10-12.5 Gy and now say about 10 Gy.
Also fixed: the RTOG upper-abdominal atlas (Jabbour 2014) is in Pract Radiat Oncol, not IJROBP.
1, 2, 8, 12-14: the chapter confirms the Baldini volumes and limits, the Sindelar doses and toxicity, Nuyttens, Bokemeyer and the AWT SEER figures as written.
