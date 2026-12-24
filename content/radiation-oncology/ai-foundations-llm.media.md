# Media plan: ai-foundations-llm (topic 1 of 3, chapter 32 Artificial Intelligence and Data Science as Applied to Radiation Oncology, Perez & Brady 8e)

## Coverage map (Perez & Brady 8e, chapter 32, PDF pages 2156-2209; read 22 Dec 2026)

Topics: T1 = ai-foundations-llm, T2 = ai-contouring-planning, T3 = ai-prediction-validation.

| Chapter sub-heading | Where it is taught |
| --- | --- |
| Opening (scope of the chapter) | T1 h-aif-terms (b-aif-narrow) |
| AI, ML techniques and applications to RO workflow: AI methods in perspective (Table 32.1 methods, Table 32.2 glossary, narrow vs general AI, rule-based CAD, LeNet, GPUs, transformers, Figure 32.1 data flow) | T1 h-aif-terms (b-aif-narrow, b-aif-nest, b-aif-history, b-aif-overfit, our own b-aif-models table). Glossary: only the terms a resident uses (overfitting, generalisability, black box, saliency map, fine-tuning, pretraining, parameters, hallucination); API, PyTorch, multi-GPU parallelism, t-SNE detail left out: engineering detail. |
| ML paradigms in oncology data analysis (supervised, unsupervised, semi-, self-supervised, contrastive, reinforcement, foundation models, low- to high-dimensional patient data) | T1 h-aif-paradigms (b-aif-paradigms, b-aif-selfsup, b-aif-foundation) |
| AI and ML applications to RO (Figures 32.2, 32.3: workflow) | T1 h-aif-workflow (b-aif-why-ro, b-aif-pathway) |
| Clinical informatics, NLP and LLM applications (Figure 32.4; cTAKES toxicity extraction, TG-263 naming, transformer extraction, oesophagitis domain transfer, prompting, hallucination, RadOnc-GPT, GatorTron, ClinicalBERT, oncology BERT, SDoH, locked vs continuously learning, open-source call) | T1 h-aif-nlp (all blocks); regulatory side of continuously learning models in T3 b-aip-locked |
| Radiomics and imaging-based risk predictions (pipeline, feature selection, dosiomics, learned features, autoencoders, seed-point methods, brain tumour MRI segmentation, sarcopenia, body composition, label standardisation) | T3 h-aip-radiomics (b-aip-radiomics, b-aip-pipeline, b-aip-standards, b-aip-dosiomics, b-aip-deep); label standardisation in T1 b-aif-nlp |
| Current challenges in computer vision model development (annotation cost, label noise, bias, robustness, imbalance, self-supervised remedy, MONAI, Modelhub) | Challenges: T3 b-aip-pitfalls and T1 b-aif-labels-pearl, b-aif-selfsup. MONAI and Modelhub left out: developer frameworks, not clinical knowledge. |
| Patient journey: workup and treatment decision-making (ENE, NSCLC response, non-invasive pathology, digital pathology ArteraAI, body composition, coronary calcium, face photographs, shared decision-making) | T3 b-aip-decision, b-aip-artera, b-aip-deep; T1 b-aif-pathway. Face-photograph prognosis mentioned only in the pathway sense (left out as a separate point: single exploratory study). |
| Radiation treatment prescription | T3 b-aip-decision; T1 b-aif-pathway |
| Radiotherapy simulation (collision prediction, RL reconstruction, noise and metal artefact) | T1 b-aif-pathway |
| Postsimulation image processing (synthetic CT from MRI and PET, registration, MR-linac undersampling) | T1 b-aif-synthct, b-aif-registration, b-aif-mrlinac |
| Automation of contouring (interobserver variation, atlas tools, training data and intended use, AI labels, Dice and its limits, dosimetric validation, AI QA of contours, TotalSegmentator, substructures, target vs OAR) | T2 h-aic-contour and h-aic-metrics (all blocks) |
| Automation of treatment planning (two-step process, hand-crafted features, 3D DL dose, Pareto, fluence and machine parameters, proton pencil-beam to Monte Carlo, beam orientation, HDR cervix inverse planning, RL) | T2 h-aic-planning (b-aic-plan-var, b-aic-two-steps, b-aic-kbp, b-aic-kbp-limits, b-aic-dl-dose, b-aic-rl-proton). KBP library mechanics added from outside the chapter (the book discusses prior-knowledge methods only briefly). |
| Peer review (digital twins, outlier detection, QA of AI) | T2 b-aic-peer |
| Preradiation verification and QA (heuristic chart checks, AI error detection, gamma passing rate prediction, machine QA) | T2 b-aic-psqa, b-aic-machine |
| Treatment setup and delivery: scheduling (wait-time prediction, sequencing, real-time location systems) | T1 b-aif-ops |
| Image guidance and motion management (CBCT enhancement, scatter, respiratory prediction) | T1 b-aif-mrlinac, b-aif-motion-art |
| Adaptive radiotherapy (replanning triggers in lung, head and neck week 4) | T1 b-aif-motion-art, q-aif-art |
| Post-treatment evaluation (RECIST limits, serial CT tracking, volumetric RECIST, recurrence vs fibrosis) | T3 b-aip-response |
| Toxicity prediction and management (germline, comorbidity, multimodal models, H&N, pneumonitis, cervix rectal saliency, prospective acute-care model) | T3 b-aip-toxicity, b-aip-shield (SHIELD-RT named from the primary paper) |
| Regulatory/ethics (SaMD, IMDRF, FDA numbers, locked vs learning, risk-based evaluation, post-market monitoring, accountability, consent in AI trials, privacy, federated learning) | T3 h-aip-regulation (b-aip-samd, b-aip-numbers, b-aip-locked, b-aip-ethics) |
| AI in RO research (real-world data, AI vs conventional statistics) | T3 b-aip-ai-vs-stats, b-aip-rwd |
| Future directions: multimodal, foundation and generalist, generative AI | T1 b-aif-foundation, b-aif-generative; T3 b-aip-future |
| Challenges: data availability, proprietary software, clinical relevance, clinical implementation, transparency and ethics | T3 b-aip-future, b-aip-ethics |
| Conclusion (workforce and training shift) | T3 b-aip-future |
| Reviewer check of this map (22 Dec 2026, chapter re-read) | Complete: every sub-heading is placed or left out with a reason. ArteraAI trial list corrected to five trials in T3 (the chapter's six merges two papers). |
| Added beyond the chapter (task focus) | Validation levels, calibration, decision curves, leakage, shortcut learning, reporting guidelines (T3 h-aip-validate); FDA PCCP, EU AI Act (T3 b-aip-locked); India: CDSCO MDR 2017, ICMR 2023, DPDP Act 2023, AERB (T1 b-aif-india-lang, T2 b-aic-india-plan, T3 b-aip-india-reg, b-aip-india-practice); contour metrics beyond Dice and commissioning (T2 h-aic-metrics) |

## Media per section

0 pictures placed.

- `h-aif-terms`: none. The model-family table carries it; a nested AI > ML > DL diagram could be drawn later (list for the diagram pass).
- `h-aif-paradigms`: none. Table of paradigms.
- `h-aif-workflow`: none placed. Wanted later: our own drawing of the radiotherapy pathway with AI touchpoints (our own design, not the book's Figures 32.2 and 32.3).
- `h-aif-nlp`: none. Text and the failure table carry it.

## Drafting notes (builder, 22 Dec 2026)

- Source: licensed Perez 8e ch 32 read once from Drive; own words, own tables. No sentence, table or caption copied. Table 32.1 and 32.2 facts restated as our own model-family and paradigm tables with radiotherapy examples of our choosing.
- Cross-referred: the contouring and planning details in ai-contouring-planning; validation in ai-prediction-validation.

## Verify

1. Book vs newer source: 8e gives a parameter count for GPT-3.5 (137B) and expands LLM as "language learning model". Neither is reliable (commercial model sizes undisclosed; the term is large language model). Block b-aif-llm-book says so and gives no number.
2. MR-linac field strengths 0.35 to 1.5 T (MRIdian 0.35 T, Unity 1.5 T).
3. Respiratory prediction horizon: the book quotes a study predicting up to 0.8 s ahead; the note says "a fraction of a second".
4. Head and neck adaptive timing "around the fourth week" from one study cited in the chapter; single-study finding.
5. Oesophagitis domain shift and present vs denied symptom extraction (cTAKES) as described in the chapter; study names not given in the note.
6. ICMR AI ethics guideline year 2023 (released March 2023); DPDP Act 2023.
7. Transformer architecture 2017 (Vaswani, "Attention is all you need").
8. Synthetic CT for pelvis and brain in clinical use (commercial MR-only workflows exist for prostate and brain).


## Reviewer check (independent reviewer, 22 Dec 2026)

1. Items 1-8 above checked against the chapter text: MR-linac 0.35-1.5 T, 0.8 s respiratory prediction, week-4 head and neck adaptation (Guidi 2015, single study), cTAKES present vs denied, oesophagitis domain shift (Chen 2023) all match the chapter; the 8e's GPT-3.5 parameter count and "language learning model" are correctly flagged as unreliable.
2. ICMR 2023: "validation on Indian data" removed from the principles list (not confirmed as stated); full guideline title used in sources.
