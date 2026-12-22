# Media plan: bonesarc-osteosarcoma-rt (topic 1 of 2, chapter 95 Osteosarcoma and Other Primary Tumors of Bone, Perez & Brady 8e)

## Coverage map (chapter 95 sub-headings -> where taught; both topics)

Topics: T1 = bonesarc-osteosarcoma-rt, T2 = bonesarc-chordoma-chondro-gct. Chapter about 14k tokens before references (under 25k band: 1 to 2 topics); 2 topics because the task adds giant cell tumour and bone lymphoma.

| Chapter sub-heading | Topic and section |
|---|---|
| Introduction (bone tumours 0.2% of cancers; Ewing in ch 96; skull base chordoma and chondrosarcoma in ch 42) | T1 b-bso-epi; T2 cross-refers skullbase-chordoma and skullbase-chondrosarcoma-limits by title |
| Osteosarcoma: Epidemiology (bimodal, Paget, retinoblastoma, prior RT) | T1 `h-bso-dx` b-bso-epi, b-bso-risk |
| Osteosarcoma: Pathogenesis and Risk Factors (osteoid, subtypes, RB1, TP53, secondary after RT, Ewing <60 Gy, Paget 0.7-1%) | T1 b-bso-risk, b-bso-types (own table with a treatment column; WHO 2020 terms) |
| Osteosarcoma: Clinical Manifestations, Diagnostic Evaluation (sites, imaging, skip lesions, PET, lung nodule rules, biopsy) | T1 b-bso-workup, b-bso-image, b-bso-biopsy (trap) |
| Staging (Table 95.1 MSTS and AJCC) | T1 b-bso-stage (own layout, AJCC 8th T definitions added) |
| Prognostic features, ctDNA | T1 b-bso-prog |
| Treatment: overview, low-grade parosteal | T1 b-bso-chemo, b-bso-types, q-bso-parosteal |
| Chemotherapy (POG-8651, adjuvant trials, MAP, necrosis, EURAMOS-1, AOST2032 cabozantinib) | T1 `h-bso-sys` b-bso-chemo, b-bso-pog, b-bso-necrosis, b-bso-euramos |
| Local Therapy: surgery (limb salvage, contraindications, reconstruction, pelvis, spine) | T1 b-bso-surg |
| Local Therapy: radiation (radiosensitivity, Machak, Schwarz, DeLaney, carbon Matsunobu, particles, AOST2032 doses) | T1 `h-bso-rt` b-bso-rr, b-bso-ind, b-bso-evid (own table), b-bso-trap, b-bso-alg |
| Radiation Therapy Volumes and Techniques (COG GTV/CTV, 50.4/66.6/73.8, PTV, lymphoedema, growth plate, vertebral body, IMRT or protons) | T1 b-bso-dose (own table), b-bso-part, b-bso-physis (pearl) |
| Metastatic Disease (prognosis, AOST2031, whole-lung RT, AOST2032 metastatic site doses, COSS relapse) | T1 `h-bso-mets` b-bso-mets, b-bso-wlrt, b-bso-sbrt, b-bso-relapse |
| Chondrosarcoma: Epidemiology, Pathogenesis (enchondroma, Ollier, osteochondroma, HME, subtypes) | T2 `h-bsc-cs` b-bsc-cs-bio, b-bsc-cs-types. **Newer**: WHO 2020 atypical cartilaginous tumour; IDH1/2 |
| Chondrosarcoma: Presentation, Workup, Staging (biopsy of aggressive part, lung metastasis risk by grade) | T2 b-bsc-cs-work, b-bsc-cs-types |
| Chondrosarcoma: Treatment (curettage, wide excision, RT indications, re-resection for separation, chemotherapy) | T2 b-bsc-cs-surg, b-bsc-cs-rt. **Newer**: ivosidenib |
| Chondrosarcoma: Radiation Therapy (Goda, skull base particles Rosenberg, Table 95.2) | T2 b-bsc-cs-rt, b-bsc-cs-pearl, b-bsc-ch-series (own table, histology corrected; see Verify 9). Skull base series (Rosenberg 200 patients) left to skullbase-chondrosarcoma-limits |
| Chordoma: Epidemiology, Pathogenesis (notochord, distribution, subtypes, brachyury, 9p21 and 1p36) | T2 `h-bsc-ch` b-bsc-ch-bio |
| Chordoma: Presentation, Workup (pain, cranial nerves, bowel and bladder, CT and MRI, metastasis 10-40%) | T2 b-bsc-ch-pres. Cranial nerve presentation left to skullbase-chordoma |
| Chordoma: Treatment (en bloc, LC 70-80%, sacral nerve morbidity, SEER 345, radioresistance, repeat surgery, no chemotherapy) | T2 b-bsc-ch-surg, b-bsc-ch-role |
| Chordoma: Radiation Therapy (doses >70 Gy, particles, LC 54-90%, Figure 95.3 sacral volumes, pelvic OAR, skull base OAR, accept higher constraints, consent) | T2 b-bsc-ch-role, b-bsc-ch-series, b-bsc-ch-vol, b-bsc-ch-oar, b-bsc-ch-alg. Figure 95.3 not reproduced; volumes described in our own words with published dose ranges. Skull base OARs left to skullbase-chondrosarcoma-limits |
| Treatment-Associated Toxicities (pelvis, extremity, spine, skull base, rehabilitation) | T1 b-bso-late; T2 b-bsc-ch-oar. Skull base toxicity left to skullbase-chondrosarcoma-limits |
| Not in the chapter, added at the caller's request | T2 `h-bsc-gct` giant cell tumour (b-bsc-gct-*); T2 `h-bsc-lone` primary bone lymphoma (b-bsc-lym), solitary plasmacytoma cross-reference (b-bsc-pc), differential table (b-bsc-lone-t) |
| Left out | Fibrosarcoma and fibrous histiocytoma of bone (named once in the chapter introduction, not taught there) |

## Media per section

- `h-bso-dx`: b-bso-image, conventional osteosarcoma of the distal femur (MRI, specimen, histology).
- `h-bso-sys`: none; prose and trial results carry it.
- `h-bso-rt`: none placed. Wanted later: a CC BY proton or IMRT plan for a pelvic or spinal osteosarcoma with the 50.4/66.6/73.8 Gy levels.
- `h-bso-mets`: none; a lung SBRT picture would add little.

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
|---|---|---|---|---|
| osteosarcoma-distal-femur-mri-path | https://pmc-oa-opendata.s3.amazonaws.com/PMC13309404.1/256_2025_5105_Fig7_HTML.jpg | Conventional central osteosarcoma of the distal femur on MRI, gross specimen and histology (Figure 7) | Scan: Skeletal Radiol 2026;55(8):1955-82, CC BY 4.0, via PMC | 542b6fe732fdf8e063d11be2c38290f1c4b7f14d02c62cea9dc13bf6bbbd4ab9 |

## Verify

1. POG-8651 (Goorin, JCO 2003): about 100 patients randomised (the 8e text prints "8,651 patients", the trial number); EFS 65% vs 61%, limb salvage 55% vs 50%. **The 8e text has a misprint here; the note uses the trial paper's count.**
2. EURAMOS-1: over 2,000 registered; MAPIE no EFS gain in poor responders (Marina 2016); IFN no gain in good responders (Bielack 2015).
3. AOST2032 is MAP with or without cabozantinib and also prescribes local therapy to metastatic sites; doses 50.4/66.6/73.8 Gy; lung 50/5, 60/8, 70/10 by size; bone SBRT 50/5 or 73.8/41 (from the chapter; protocol not read directly).
4. AJCC 8th appendicular T1 up to 8 cm, T2 over 8 cm, T3 discontinuous; IVA lung only, IVB nodes or other distant sites.
5. Lung nodule criteria (5 mm or calcified; 3 mm with two features) as in the chapter (COG).
6. Radiation series numbers: Machak 31 patients, 5-year PFS 56%; DeLaney 2005 41 patients, LC about 78% microscopic vs 40% gross alone, median 66 Gy; Ciernik 2011 55 patients, 5-year LC 72%, mean about 68 Gy (RBE) (from memory); Matsunobu 2012 78 patients, 70.4 Gy (RBE)/16, LC 62%; Mohamad 2018 26 patients, LC 62.9%, OS 41.7%; Schwarz COSS LC 40% vs 17%.
7. Metastatic at diagnosis 15% to 20% (standard figure; the chapter says about 90% localised).
8. OGS-12 regimen (Bajpai et al, Tata Memorial; citation year and journal from memory).
9. Samarium-153 EDTMP use in osteosarcoma (beyond the book; specialist practice).
10. Growth plate rule: no part of an excluded physis above about 30 Gy; vertebral body all in or out (chapter gives 20 Gy for vertebral bodies; the note gives the principle only).
11. Follow-up chest CT every 3 months for 2 years (ESMO 2021 / COG survivorship; exact intervals vary).

## Drafting notes (builder, 22 Dec 2026)

Licensed Perez 8e chapter 95 read once from Drive and its copy deleted from /tmp/claude-tool-results. Own words, own tables and algorithm; Tables 95.1 and 95.2 and Figures 95.1 to 95.3 not reproduced.

## Reviewer check (independent reviewer, 22 Dec 2026)

Chapter 95 read once from Drive and its copy deleted. Coverage map checked against the chapter: complete. Pictures re-downloaded from S3: sha256 match, CC BY (PMC13309404 json), content matches captions; patient age removed from the alt text (not visible).

- Verify 1 POG-8651: **corrected.** Goorin JCO 2003 abstract: 106 enrolled, 100 analysed (45 chemotherapy first, 55 surgery first); 5-year EFS 61% chemotherapy first vs 69% surgery first, 65% overall (P = .8); limb salvage 50% vs 55%. The 8e text (and the earlier note) gave 65% vs 61%, which is the overall figure, not the surgery-first arm. b-bso-pog and q-bso-pog fixed.
- Verify 6 Ciernik: confirmed from the Cancer 2011 abstract: 55 patients, **mean 68.4 Gy (RBE)**, 5-year LC 72%, DFS 65%, OS 67%. Table row made exact.
- Verify 8 OGS-12: confirmed: Bajpai J et al, Eur J Cancer 2017;85:49-58 (non-metastatic extremity osteosarcoma, non-high-dose methotrexate, dose-dense). Source line completed.
- Verify 10: chapter (COG) gives no part of an excluded physis above 30 Gy and no part of an excluded vertebral body above 20 Gy; both now in b-bso-physis.
- Originality: b-bso-rr, the two GTV definitions in b-bso-dose and the lung nodule rule in b-bso-workup were close to the chapter's wording; rewritten.
- Still from memory, not rechecked this pass: Verify 2, 9 and 11 (web fetch budget ran out).
