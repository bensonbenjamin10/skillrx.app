# Media plan: ai-prediction-validation (topic 3 of 3, chapter 32 Artificial Intelligence and Data Science as Applied to Radiation Oncology, Perez & Brady 8e)

The full chapter coverage map is in ai-foundations-llm.media.md (same map for all three topics).

## Media per section

0 pictures placed.

- `h-aip-radiomics`: none placed. Wanted later: a radiomics pipeline diagram drawn by us (image, contour, features, model), not the book's Figure 32.5.
- `h-aip-predict`: none. The decision algorithm carries it.
- `h-aip-validate`: none placed. Wanted later: a calibration plot and a decision curve drawn by us from made-up teaching data.
- `h-aip-regulation`: none. Tables and India blocks.

## Drafting notes (builder, 22 Dec 2026)

- Source: licensed Perez 8e ch 32 read once from Drive; own words, own tables.
- Cross-referred by exact title: "Normal tissue tolerance: Emami to QUANTEC, HyTEC and PENTEC, reading a DVH and NTCP models"; "Survival analysis, hazard ratios and reading a radiation trial critically".

## Verify

1. Book vs newer source: 8e says about 500 FDA-authorised AI devices by end 2022, over 75% imaging. Note says the FDA list passed 1,000 by 2025, about three quarters radiology. Check the current FDA "AI-enabled medical devices" list count.
2. FDA PCCP guidance for AI-enabled device software functions finalised December 2024.
3. EU AI Act in force 1 August 2024; medical-device AI high-risk (obligations from August 2027).
4. SHIELD-RT (Hong JC, J Clin Oncol 2020;38:3652-61): 963 courses screened, 311 high-risk randomised; acute care 22.3% vs 12.3%. Note says "311 high-risk courses ... about 12% vs 22%".
5. ArteraAI: Esteva, npj Digit Med 2022 (five trials, 9202, 9408, 9413, 9910, 0126) and the chapter lists six including 0521; Spratt, NEJM Evidence 2023 (RTOG 9408 ADT-benefit predictive model). NCCN prostate guideline listing (from v1.2024 or thereabouts): check the version and the wording.
6. CDSCO: Medical Devices Rules 2017; software with a medical purpose a medical device; licensing of all devices phased 2020-2023 (class A/B from Oct 2022, C/D from Oct 2023). Check the software-specific notification wording.
7. TRIPOD+AI BMJ 2024; CLAIM 2024 update (Radiol Artif Intell); CONSORT-AI and SPIRIT-AI Nat Med/BMJ/Lancet Digit Health 2020; DECIDE-AI Nat Med 2022; IBSI Zwanenburg Radiology 2020; RQS Lambin Nat Rev Clin Oncol 2017.
8. Face reconstruction from head CT/MRI as a re-identification risk (published demonstrations, e.g. Schwarz NEJM 2019 with MRI).
9. ENE on CT deep learning (Kann et al., JCO 2020), named in the chapter by reference only.

## Reviewer check (independent reviewer, 22 Dec 2026)

Chapter 32 read once from Drive; Coverage map in ai-foundations-llm.media.md checked against every sub-heading: complete. No copied sentence, table or caption found.

1. FDA count: AuntMinnie analysis of the FDA AI-enabled device list: 1,430 devices to end 2025, radiology 1,094 (76.5%). Note now says "about 1,430 by the end of 2025, roughly three quarters radiology". Removed the unverified claim that auto-contouring is the largest radiotherapy group.
2. ArteraAI: Esteva npj Digit Med 2022;5:71 used FIVE trials (9202, 9408, 9413, 9910, 0126; 5,654 patients), not six. RTOG 0521 belongs to the separate long-term ADT model (Armstrong, ASCO/JCO 2023: developed on 9408, 9413, 9902, 9910, 0521; validated on 9202). Spratt NEJM Evid 2023: predictive model developed mainly on 9910 and 0126, locked, validated on 9408 (1,594 pts); model-positive 34%, 15-yr DM 4.0% vs 14.4% with/without ADT; model-negative no benefit. NCCN: first listed 2024 (v1.2024, localized); v1.2027 lists it as an advanced prognostic tool for intermediate and high/very-high risk and post-RP BCR, with caution pending prospective trials. FDA De Novo authorisation 2025 (announced 13 Aug 2025). Block, question, card and summary corrected.
3. SHIELD-RT: from memory of the primary paper (Hong JC, JCO 2020;38:3652-3661): 963 courses, 311 high-risk randomised, acute care 22.3% vs 12.3%. Web search budget ran out before a fresh check; numbers are the widely cited ones. Chapter ref 103 is the earlier internally validated model, not the RCT.
4. CDSCO: wording fixed to the February 2020 notification (S.O. 648(E)) bringing all devices, software included, under the MDR 2017; licensing class A/B Oct 2022, C/D Oct 2023. A CDSCO software-specific guidance was not confirmed; not mentioned.
5. AERB: role limited to facility licensing, equipment approval and the QA programme under Safety Code AERB/RF-MED/SC-1 (Rev. 1) 2011 (Radiation Therapy Sources, Equipment and Installations); no AI-specific AERB rule stated.
6. EU AI Act: high-risk wording narrowed to AI that is, or is a safety part of, a medical device needing notified-body assessment.
7. ICMR 2023 principles: "validation on Indian data" removed (not confirmed as a stated principle); "validity" kept.
