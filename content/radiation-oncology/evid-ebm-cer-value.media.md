# Media plan: evid-ebm-cer-value (topic 1 of 1, chapter 33 Technology Assessment, Outcome Analysis Research, Comparative Effectiveness, and Evidence-Based Radiation Oncology, Perez & Brady 8e, PDF pages 2211-2230)

Short chapter (20 pages, about 12k tokens): one topic. 0 pictures placed; 1 active lesson (the chapter's only one, an ICER worked case in `h-evd-hta`).

## Coverage map (chapter sub-headings -> where taught)

| Chapter sub-heading | Where it is taught | Notes |
| --- | --- | --- |
| Opening (pace of technology, need to evaluate) | `h-evd-levels` b-evd-why | |
| Assessment of Technology (2015 National Academies workshop; list of new technologies; trials slow) | b-evd-why; `h-evd-hta` b-evd-hta-def (coverage with evidence development) | The list of new technologies (MR-linac, PET-linac, adaptive RT etc.) left out as a list: dated, taught in the technique notes |
| Governmental Assessment (FDA 510(k), De Novo; CMS, RUC, CPT, MACs/LCDs; VA framework; NHS HTA) | b-evd-hta-def | 510(k)/De Novo, VA and NHS HTA kept. CMS, RUC, CPT and LCD mechanics **left out: US-only billing** |
| Insurance Company Assessment (prior authorisation, denials) | b-evd-hta-def (adoption follows payment); q-evd-ced option D | US insurer statistics **left out: US-only billing** |
| Outcomes Assessment (OS, cause-specific, KM, log-rank, Cox, competing risks) | `h-evd-outcomes` b-evd-endpoint-choice | Statistics cross-referred to "Survival analysis, hazard ratios and reading a radiation trial critically"; not repeated |
| Measures of Cancer Response Outcomes (imaging, HD16, RECIST, radiomics, markers, ctDNA, PSA, MFS surrogate) | b-evd-response | Surrogate validation cross-referred to "Clinical trials: endpoints, randomisation, sample size and non-inferiority" |
| Measuring QoL and Treatment-Related Toxicity (CTCAE, claims-based toxicity, PRO-CTCAE, instrument properties, MCID, burden) | b-evd-tox, b-evd-prom, b-evd-mcid-trap, b-evd-india-prom | |
| Cost-Effectiveness as a Cancer Outcome (time horizon, health states, utilities, standard gamble, QALY/DALY, transition probabilities, perspective, WTP, decision tree, Markov, sensitivity; NCI funding barriers; Fig 33.1 framework) | b-evd-cea-table, b-evd-qaly, b-evd-icer, b-evd-cea-trap, b-evd-india-hta, b-evd-lesson | NCI funding-programme barriers **left out: US funding detail** |
| Generation of Evidence (pyramid, levels, RCT strengths and pitfalls, generalisability, cost; efficacy vs effectiveness) | `h-evd-levels` b-evd-pyramid, b-evd-planning-trap, b-evd-efficacy | We use the Oxford CEBM 2011 levels (mechanism-based reasoning at level 5) instead of the chapter's pyramid |
| Comparative Effectiveness Research (IOM definition, RO examples, surgery-vs-RT bias, unmeasured confounding, era effects, propensity, instrumental variables) | `h-evd-cer` all blocks | Added beyond the chapter: target trial emulation, E-value, negative controls, stage migration, data-source table |
| Assessing the Role of AI in RO (ML, supervised/unsupervised, generative AI, FDA 510(k), recall, action plan, PCCP, GMLP, MI-CLAIM) | Cross-reference only, in b-evd-hta-def | Already taught in "AI outcome prediction, radiomics, model validation, pitfalls and regulation" (ch 32: SaMD, PCCP, reporting guidelines). **Left out here to avoid repetition.** MI-CLAIM is not in the ch 32 notes; candidate for that note |
| Toward Evidence-Based RO (EBM definition, Patterns of Care Studies, decision trees -> pathways -> guidelines, Delphi, society and institutional guidelines, COI) | `h-evd-grade` b-evd-trust, b-evd-systems, b-evd-india-guidelines | |
| (Asked by the task, not in the chapter) GRADE approach | `h-evd-grade` b-evd-grade-start, b-evd-grade-table, b-evd-grade-rec, b-evd-grade-pearl | From the GRADE Handbook and series |
| Conclusion | Summary block | |

## Media per section

- `h-evd-levels`: none placed. Wanted later: a drawn evidence ladder (our own drawing; the chapter's Fig 33.2 pyramid is not copied).
- `h-evd-grade`: none. Wanted later: a drawn GRADE flow (start level -> five downgrades, three upgrades -> certainty -> recommendation).
- `h-evd-cer`: none. Wanted later: a drawn causal diagram of an instrumental variable (instrument -> treatment -> outcome, confounder arrow blocked).
- `h-evd-outcomes`: none; the PROM table carries it.
- `h-evd-hta`: active lesson b-evd-lesson (constructed costing, labelled as not real). Wanted later: a drawn cost-effectiveness plane with the threshold line.

No published CC BY picture would teach more than these drawn diagrams, so no picture search was run.

## Cross-references (exact titles)

Clinical trials in radiation oncology: ethics, phases, dose finding and trial designs; Clinical trials: endpoints, randomisation, sample size and non-inferiority; Survival analysis, hazard ratios and reading a radiation trial critically; Early breast cancer: breast conservation, local recurrence risk and when radiation can be omitted; Hodgkin lymphoma: staging, risk groups and early-stage treatment; AI outcome prediction, radiomics, model validation, pitfalls and regulation; Oligometastatic disease: ESTRO-EORTC classification, SABR-COMET and the trials, and SBRT for liver and lung metastases.

Not repeated from the trials- notes: KM/Cox/competing risks, surrogate criteria and ICECaP, PRO-CTCAE detail, SEER/NCDB basics and immortal time bias, pragmatic trials and PRECIS-2, CTRI, meta-analysis, ESMO-MCBS.

## Drafting notes (builder, 22 Dec 2026)

- Licensed 8e chapter read once from Drive and its copy deleted. Own words, own tables and structure; the chapter's pyramid and Figure 33.1 not reproduced.
- Where the 8e wording is loose: the chapter says an instrument "must be related to the outcome"; the note states the standard conditions (related to treatment, affects outcome only through treatment, no shared causes with outcome).
- Lesson arithmetic: 160,000 − 110,000 = 50,000; 3.80 − 3.60 = 0.20; 50,000/0.20 = 2,50,000; 65,000/0.20 = 3,25,000; 160,000/3.80 = 42,105; 50,000/0.25 = 2,00,000. E-value: 1/0.70 = 1.4286; 1.4286 + √(1.4286 × 0.4286) = 1.4286 + 0.7825 = 2.21.

## Verify

1. Oxford CEBM 2011 treatment-benefit levels (1 SR of RCTs/n-of-1; 2 RCT or dramatic observational; 3 non-randomised cohort; 4 case series/case-control/historical controls; 5 mechanism-based reasoning).
2. Liao, JCO 2018 (IMRT vs passively scattered protons, NSCLC): no reduction in radiation pneumonitis or local failure.
3. Elting, Cancer 2006: trial participants' prognosis differs from eligible non-participants.
4. GRADE: four certainty levels; RCT start high, observational low (high with ROBINS-I); five downgrade and three upgrade domains; large-effect thresholds RR <0.5/>2 (one level), <0.2/>5 (two levels).
5. PRIME II (Kunkler, NEJM 2023): 10-year IBTR 9.5% vs 0.9%, OS equal (matches brest-bct-evidence).
6. NCCN categories: uniform consensus at least 85%, consensus at least 50%; preference labels.
7. ASTRO guideline method: GRADE-based quality (high, moderate, low, expert opinion) and strength (strong, conditional), modified Delphi (75% agreement threshold not stated in the note).
8. ESMO levels I-V, grades A-E; ACR Appropriateness Criteria 1-9 bands.
9. Patterns of Care Studies funded from 1973 (ACR).
10. IOM 2011 trustworthy guideline standards (eight standards; summarised, not listed by number).
11. Jagsi, Cancer 2012: SEER under-ascertains radiotherapy.
12. Miccio, Prostate Cancer Prostatic Dis 2021: survival gap favouring surgery in low-risk prostate cancer persists after adjustment (treatment-selection bias). Wording kept general.
13. Littau, JTCVS Open 2022: hospital SBRT rate as instrument (from the chapter's reference list).
14. E-value formula (VanderWeele and Ding, Ann Intern Med 2017).
15. HD16 (Fuchs, JCO 2019): 5-year PFS about 93.4% vs 86.1% in PET-negative patients (matches hodg-staging-early-stage).
16. EORTC QLQ-C30: about 10 points a moderate change (Osoba 1998); Cocks 2011/2012 smaller domain-specific thresholds. Cronbach's alpha 0.70 rule.
17. National Cancer Grid membership "over 300 centres" (check current number).
18. Discount rates: US Second Panel 3% (Sanders, JAMA 2016), NICE 3.5%, HTAIn 3%.
19. Thresholds: US $50,000-150,000+ per QALY; NICE £20,000-30,000 (check whether NICE's announced 2025-26 rise to £25,000-35,000 is in force; if so update b-evd-icer); HTAIn about one GDP per capita per QALY, ₹2-2.5 lakh (check current GDP per capita).
20. HTAIn set up 2017 under DHR; feeds PM-JAY health benefit packages.
21. India EQ-5D-5L value set published 2022 (DEVINE study, Jyani et al., PharmacoEconomics).
22. PGIMER Chandigarh radiotherapy costing work (named generically; no figures used).
23. FDA De Novo for PET-guided (biology-guided) radiotherapy (DEN220014, 2023, per the chapter's reference).
24. NHS England Commissioning through Evaluation for SABR from 2015, routine commissioning for oligometastases after (around 2020).
25. HYPORT-Adjuvant is Tata Medical Center, Kolkata (matches brest-nodal-partial).

## Reviewer pass (22 Dec 2026, a different agent from the builder)

Chapter 33 read once from Drive (copy deleted). Coverage map checked against it: complete; nothing a resident needs is missing. No sentence, table or caption copied.

Overlap with chapter 37 (econ-value-payment, econ-cost-effectiveness), resolved:
- b-evd-qaly and b-evd-icer cut to short overviews that point to "Cost-effectiveness and costing in radiation oncology: QALYs, ICERs, thresholds, sensitivity analysis and TDABC", which teaches utilities, decision trees, Markov models, dominance and PSA in full. The active lesson (ICER worked case) stays here.
- Removed q-evd-dominance (near-duplicate of q-ce-dom) and cards c-evd-qaly, c-evd-icer, c-evd-psa (duplicates of c-ce-qaly, c-ce-icer, c-ce-thr, c-ce-ceac) and c-evd-510k (duplicate of c-ev-510k). The 510(k) sentence in b-evd-hta-def now points to "Value and payment in radiation oncology: the value equation, payment models, regulation and India's schemes".
- b-evd-cea-trap rewritten around machine time as the scarce resource (its budget-impact point duplicated b-ce-trap).
- Aliases "Cost-effectiveness analysis", "Quality-adjusted life year" and "Incremental cost-effectiveness ratio" removed here; econ-cost-effectiveness owns them.
- Thresholds now read the same in all three notes: USA about $100,000 to $150,000 per QALY (no official figure; the 8e ch 33 cites $50,000 to $200,000+, ch 37 $100,000 to $150,000); NICE about £20,000 to £30,000; HTAIn 1 x GDP per capita per QALY, "about Rs 2 lakh or a little more in recent years".

Reviewer Verify status. **Web search was unavailable for this review (shared search budget exhausted); nothing below was checked online.**
- Item 19 thresholds: UNCHECKED. NICE: whether a higher range has come into force is not known to this review; the notes give the long-standing £20,000 to £30,000 and econ-cost-effectiveness tells the reader to check the current NICE manual. HTAIn 1 x GDP per capita: UNCHECKED (consistent with both builders). Current India GDP per capita: UNCHECKED; the notes give no exact rupee figure beyond "about Rs 2 lakh or a little more".
- Items 1-18 and 20-25: UNCHECKED online in this review (left as the builder recorded them). Items 9, 11-13, 15, 23 and the 510(k)/De Novo text agree with the chapter as read.

## Web check (22 Dec 2026, web search working)

- Item 19, NICE: **CHECKED.** NICE raised its standard technology-appraisal range to £25,000 to £35,000 per QALY from April 2026. It applies to new and ongoing appraisals but not to highly specialised technologies. Sources: NICE news "Changes to NICE's cost-effectiveness thresholds confirmed" and "... take effect"; NICE FAQ "Changes to NICE's cost-effectiveness thresholds". b-evd-icer and the summary are updated; the lesson does not use NICE.
- Item 19, HTAIn 1 x GDP per capita: **CHECKED.** Chauhan et al., BMJ Glob Health 2023;8:e012277 states the one-time GDP per capita threshold of the HTA Board of India. Discounting at 3% matches the Indian Reference Case (ISPOR India pharmacoeconomic guideline page). **Corrected:** that reference case asks for a *societal* perspective, so b-evd-india-hta no longer says "health-system perspective".
- Item 19, India GDP per capita: **CHECKED.** MoSPI/PIB, February 2026, new 2022-23 base series: ₹2,25,896 (2024-25 FRE) and ₹2,43,180 (2025-26 SAE). b-evd-india-hta now says "about ₹2.3 to 2.4 lakh". The lesson's ₹2,30,000 threshold still fits.
- Item 17, National Cancer Grid: **CHECKED.** 382 member organisations (PIB, DAE Parliament answer, 20 Aug 2025). b-evd-india-cer now says "about 380 member hospitals and organisations (2025)", which matches dispar-rt-equity.
- Item 20 (HTAIn 2017, DHR, feeds PM-JAY): DHR and the PM-JAY link fit the sources above; the 2017 start year is still unchecked.
- Items 1-16, 18 and 21-25: not part of this web-check pass; they stay as recorded above.
