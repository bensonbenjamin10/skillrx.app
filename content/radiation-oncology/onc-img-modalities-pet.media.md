# Media plan: onc-img-modalities-pet (topic 1 of 3, chapter 30 Oncologic Imaging and Oncologic Anatomy, Perez & Brady 8e)

One line per level-1 section. 2 pictures placed.

- `h-oi1-ct`: none. HU table carries it. Wanted later: a CC BY planning CT with metal artefact before and after reduction.
- `h-oi1-mri`: none. Signal table and mnemonic carry it. Wanted later: one brain case on T1, T1 post-contrast, T2 and FLAIR side by side (CC BY).
- `h-oi1-us`: none. EUS layer table carries it; a CC BY EUS image of the five-layer wall was not searched within the cap.
- `h-oi1-pet`: b-oi1-anal-modalities, anal cancer on CT, FDG PET-CT, T2 MRI and fused CT-MRI, CC BY, Cancers (Basel) 2023.
- `h-oi1-response`: b-oi1-deauville-img, DLBCL PET MIPs before and after R-CHOP (complete metabolic response), CC BY, Cureus 2025.

## Coverage map (builder, 22 Dec 2026; Perez 8e ch 30 sub-headings -> topic and section)

M = onc-img-modalities-pet, H = onc-img-head-chest-anatomy, A = onc-img-abdomen-pelvis-mrgrt. The chapter is about 37k tokens (25-60k band), so 3 topics.

| Chapter sub-heading | Where it is taught |
|---|---|
| Introduction; Table 30.1 atlases and guidelines | A b-oi3-atlases (own selection and wording; URLs left out) |
| Imaging modalities: Radiography | M b-oi1-ct-why |
| Cross-sectional imaging: CT (MDCT, HU, contrast, HU override, metal artefact, contrast safety, photon-counting CT) | M `h-oi1-ct` (b-oi1-hu, b-oi1-hu-calib, b-oi1-contrast, b-oi1-metal, b-oi1-contrast-trap: thresholds updated to ACR-NKF 2020) |
| MRI (field, T1/T2, TR/TE, Table 30.2 signal, SE/FSE/IR/STIR/FLAIR/GRE, gadolinium and NSF, DCE Ktrans, DWI/ADC, artefacts and safety) | M `h-oi1-mri` (own signal table; NSF updated to group II agents) |
| Ultrasonography; Doppler; EUS, Table 30.3, node features, u prefix | M `h-oi1-us` |
| Nuclear imaging; PET (FDG, prep, SUV, TLG, MTV, hypoxia tracers, DOTATATE, PSMA, fluciclovine, PET-MRI) | M b-oi1-fdg, b-oi1-suv, b-oi1-tracers. Left out: PET-MRI as a separate topic (no RT decision depends on it yet) |
| Bone scintigraphy (lytic vs blastic, MDP, NaF, SPECT, flare, RECIST bone rule) | M b-oi1-bone |
| Radiomics | M b-oi1-radiomics |
| Brain and spine: anatomy (meninges, leptomeningeal spread, brain units, hippocampus) | H b-oi2-meninges, b-oi2-hippo. Left out: list of brain lobes and ventricles (basic anatomy) |
| Cranial nerves, Table 30.4 foramina, vestibular schwannoma, pons, NPC cranial nerve patterns | H b-oi2-foramina (own layout), b-oi2-npc-cn, b-oi2-pons |
| Spine (vertebral count, conus, thecal sac, filum) | H b-oi2-spine |
| Imaging: intracranial metastases, primary brain tumours (GBM, LGG, PCNSL, meningioma, pituitary), MRS, delayed FDG PET, DCE | H b-oi2-brain-img, b-oi2-gtv-trap; M b-oi1-func (MRS), b-oi1-brain-resp (necrosis vs tumour) |
| Spinal metastases (MRI, PET, cord compression) | H b-oi2-spine-img |
| Head and neck: lymphatic drainage and levels, junctional and retropharyngeal nodes | H b-oi2-hn-flow, b-oi2-levels (updated to Grégoire 2014), b-oi2-rp |
| Oral cavity, nasopharynx, oropharynx, PCMs and swallowing structures, hypopharynx, larynx | H b-oi2-subsites, b-oi2-swallow, b-oi2-glottis-pearl. Hypopharynx subsite percentages left out (in the hypopharynx notes) |
| H&N imaging (CT, MRI, DWI, PET staging, PET after CRT) | H b-oi2-hn-img; M b-oi1-hn-pet (PET-NECK added, newer than the chapter's citations) |
| Brachial plexus anatomy and CT contouring (Hall method) | H `h-oi2-plexus` |
| Thorax: lymphatic spread patterns | H b-oi2-lobe-spread; IASLC station map added (b-oi2-iaslc; the chapter names stations but has no map) |
| Superior sulcus, pleura, oesophageal landmarks, thymus, cardiac anatomy (LAD V15) | H b-oi2-sulcus-pleura, b-oi2-oeso, b-oi2-thymus-heart |
| Thoracic imaging: NSCLC (PET-CT, EBUS), oesophagus (EUS, PET), mesothelioma, superior sulcus, thymic | H b-oi2-nsclc-img, b-oi2-oeso-img, b-oi2-thymus-heart, b-oi2-bp-contour (sulcus MRI). Mesothelioma CT and PET: one clause left out (see 'Pleural mesothelioma, tracheal tumours and mediastinal germ cell tumours: where radiation fits') |
| Breast anatomy, axillary levels, IMN risk Table 30.5, IMN trials | H b-oi2-breast-anat, b-oi2-axilla, b-oi2-imn (own summary ranges), b-oi2-imn-trials |
| Breast imaging (mammography, Table 30.6 BI-RADS, US, MRI, COMICE, DBT) | H b-oi2-birads (own wording, actions added), b-oi2-breast-img |
| Abdomen: gastric lymphatics, pancreas, biliary tree | A b-oi3-gastric, b-oi3-pancreas, b-oi3-biliary |
| Abdominal imaging: pancreatic CT, hepatic imaging (HCC, haemangioma, LI-RADS, metastases), biliary imaging (US, ERCP, MRCP) | A b-oi3-pancreas, b-oi3-resect (NCCN table added), b-oi3-liver, b-oi3-biliary |
| Pelvic lymph nodes: anatomy (routes, obturator, presacral, gonadal drainage); imaging (7 mm, para-aortic, inguinal, presacral, atlases) | A `h-oi3-nodes` |
| Rectum: anatomy, mesorectum, imaging | A b-oi3-rectum |
| Bladder and urethra: anatomy, drainage, imaging | A b-oi3-bladder (VI-RADS added) |
| Cervix, uterus and ovaries: anatomy and imaging (MRI, CT vs MRI brachy, US, PET, post-therapy PET) | A b-oi3-gyn-anat, b-oi3-gyn-img; M b-oi1-cx-pet |
| Prostate: anatomy (zones, NVB, SV, Batson, DRE) and imaging (TRUS, CT, MRI, mpMRI, PI-RADS Table 30.7, focal boost, bone scan, PSMA) | A b-oi3-prostate-zones, b-oi3-prostate, b-oi3-psma |
| Lymphatic system anatomy | A b-oi3-lymph-system |
| Lymphoma imaging (PET-CT staging, Deauville Table 30.8, PET-negative still benefits from RT) | M b-oi1-deauville, b-oi1-ds3-trap |
| Task focus items not in the chapter | PERCIST detail (M b-oi1-percist), RECIST 1.1 (M b-oi1-recist), MR simulation (M b-oi1-mrsim), MR-only planning, MR-linac, ERE, adaptation, MIRAGE, SMART (A `h-oi3-mrgrt`) |

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
|---|---|---|---|---|
| onc-img-anal-ct-pet-mri | https://pmc-oa-opendata.s3.amazonaws.com/PMC10252061.1/cancers-15-02967-g002.jpg | Anal cancer on CT, FDG PET-CT, MRI and fused CT-MRI (Figure 2) | Scan: Cancers (Basel) 2023;15(11):2967, CC BY 4.0, via PMC | ab8f635fc72c9afe42b01a9dd37038f2d2671dc59c408b265227fdb44c4e5885 |
| onc-img-deauville-dlbcl-mip | https://pmc-oa-opendata.s3.amazonaws.com/PMC12428191.1/cureus-0017-00000089983-i01.jpg | FDG PET maximum intensity projections of diffuse large B-cell lymphoma before and after R-CHOP (Figure 1) | Scan: Cureus 2025;17(8):e89983, CC BY 4.0, via PMC | 417b24d383de0137e93b07c08509e13c377a95f44cd1612d17cb9f66a4bbbeeb |

Licences checked from PMC10252061.1.json and PMC12428191.1.json: license_code "CC BY". Sizes 743 x 725 and 750 x 598 px. Looked at both: no faces (MIP silhouettes only, no facial features), no brand names.

## Drafting notes (builder, 22 Dec 2026)

- Source: Perez & Brady 8e chapter 30, read once in context (not saved); own words, own tables (HU, MRI signal, EUS, tracers, PERCIST, Deauville).
- Newer than the 8e text: iodinated contrast kidney thresholds (ACR-NKF 2020, chapter gives GFR under 60 / Cr over 2); gadolinium group II agents and NSF (chapter gives GFR under 30 as the risk line without agent class); FDG glucose limit (chapter: under 150 mg/dL; EANM 2015 procedure guideline: reschedule above about 11 mmol/L / 200 mg/dL); PET-NECK 2016 (chapter cites older single-centre series). Said so in the blocks.
- Task focus additions beyond the chapter: PERCIST table and timing, RECIST 1.1 rules, MR simulation (TG-284), PET contouring rules, brain response tools.

## Verify

1. HU values: fat about -100 (chapter -120), blood/muscle +30 to +60, bone over +300 (chapter), contrast +150 to +400 (from knowledge).
2. ACR-NKF 2020 contrast consensus: negligible risk eGFR 45 or more; prophylaxis for eGFR under 30 not on dialysis; 30-44 individual.
3. ACR group II gadolinium agents: NSF risk very low; ACR allows without eGFR screening in many settings (check current ACR manual wording).
4. EANM 2015 FDG guideline glucose: under 11 mmol/L (200 mg/dL) to proceed; fasting 4-6 h; uptake about 60 min.
5. RECIST 1.1: 5 targets, 2 per organ; nodes 15 mm short axis measurable, 10-15 non-target; PR 30%, PD 20% and 5 mm absolute.
6. PERCIST 1.0: SULpeak 1 cm³ sphere (1.2 cm diameter); measurability threshold 1.5 x liver mean + 2 SD (3 cm liver ROI); PMR and PMD 30% and 0.8 units; timing at least 10 days after chemo and 8-12 weeks after RT (check the RT interval wording in Wahl 2009).
7. EORTC 1999 PET criteria thresholds 15-25% after one cycle, over 25% later.
8. Deauville 5: "markedly higher" often defined as 2-3 times liver SUVmax (Lugano/Barrington 2014).
9. PET-NECK (Mehanna, NEJM 2016;374:1444): 564 patients; 2-year OS 84.9% vs 81.5%; fewer neck dissections.
10. Schwarz JAMA 2007: 3-year PFS 78% (CMR), 33% (PMR), 0% (progression), per chapter.
11. ASTER (Annema JAMA 2010) and PET-CT mediastinal sensitivity/specificity about 80-90% (chapter 80-85% / 80-90%).
12. EUS node: all four features give 80-100% malignancy (chapter).
13. ICS/NCCP(I) lung cancer guideline (Lung India 2020) advice on tissue confirmation of PET-positive nodes: check exact recommendation wording.
14. AAPM TG-284 (Glide-Hurst, Med Phys 2021) as the MR simulation report.
15. Hopkins criteria and NI-RADS named without numbers.

## Reviewer check (independent reviewer, 22 Dec 2026)

Read Perez 8e ch 30 once from Drive (not saved). Coverage map checked against the chapter's sub-headings: complete; added the chapter's point that CT alone suffices for lymphomas that take up little FDG (b-oi1-pet-gtv). No copied sentences or tables found; the HU, signal, EUS and Deauville tables are own layouts.

Confirmed:
- PERCIST 1.0 (Wahl, J Nucl Med 2009, full text PMC2755245): SULpeak 1 cm³ sphere (1.2 cm); measurable if SULpeak at least 1.5 x liver mean + 2 SD (3 cm right-lobe ROI); PMR at least 30% and 0.8 SUL fall; PMD over 30% and 0.8 rise or new lesion; CMR = below mean liver activity and level with blood-pool background (table wording corrected from "at or below the liver"); timing: at least 10 days after chemotherapy, 8-12 weeks after external-beam RT ("have been recommended"). Table now says so.
- Chapter's contrast line (GFR under 60, Cr 2.0) and NSF line (GFR under 30) confirmed in the text; ACR-NKF 2020 thresholds (negligible risk eGFR 45 or more; prophylaxis for eGFR under 30 not on dialysis; 30-44 individual) kept from knowledge (web search budget for the run was exhausted before this item could be re-searched).
- PET-NECK (564; 2-year OS 84.9% vs 81.5%), Schwarz 2007 (78/33/0%), RECIST 1.1, Deauville/Lugano, FDG half-life, EANM glucose 11 mmol/L: consistent with chapter and standard sources.
- Pictures: both re-downloaded; sha256 match; licence CC BY in the S3 JSON; looked at both. Cureus figure: authors scored the post-R-CHOP scan Deauville 2 after six cycles (checked against the article); caption now says so. No faces or brands.
