# Media plan: iort-technique-tolerance (topic 1 of 2, chapter 19 Intraoperative Radiotherapy, Perez & Brady 8e, PDF pp. 1446-1474)

## Coverage map (chapter sub-headings -> where taught; both topics)

| Chapter sub-heading | Where it is taught |
| --- | --- |
| Introduction (definition, EBRT-IORT combination, three methods, five phase III trials) | iort-technique-tolerance `h-it-why` (b-it-def); trials in iort-clinical-evidence |
| History of IORT | iort-technique-tolerance `h-it-why` (b-it-history), condensed: Barcelona 1905 case and the 1960s betatron/cobalt detail left out (history only) |
| Radiobiologic rationale (LQ model, gLQM, four Rs, Figure 19.1 BED comparison) | `h-it-why` (b-it-bio, b-it-eqd2 our own LQ arithmetic, b-it-ratio-pearl); LQ arithmetic cross-referred to "BED, EQD2 and overall treatment time: calculations and treatment gaps" |
| Physical and technical: intraoperative electrons (mobile linacs, energies, bolus, applicators, docking, QA, TG-72) | `h-it-ioert` (b-it-mobile, b-it-energy, b-it-docking, b-it-qa, b-it-fluid-trap, b-it-limits) |
| Physical and technical: HDR-IORT (HAM applicator, afterloader safety, MPPG 13.a, QA checklist) | `h-it-hdr-kv` (b-it-hdr, b-it-hdr-safety; afterloader QA cross-referred to "HDR afterloading: quality assurance, radiation protection and emergencies") |
| Physical and technical: low-kV IORT and electronic brachytherapy (Intrabeam, Xoft Axxent, applicators, source life) | `h-it-hdr-kv` (b-it-lowkv, b-it-compare). Source lifetime figures left out (device detail, low teaching value) |
| Evidence by site: breast (ELIOT, NSABP B-39, TARGIT-A, Table 19.1, Hoag registry, IOERT boost, ESTRO/ACROP) | iort-clinical-evidence `h-is-breast`; B-39 cross-referred to brest-nodal-partial (its PBI table carries it); Hoag registry folded into "registries" wording, numbers left out |
| Brain (INTRAGO, GliaSite, brain metastases) | iort-clinical-evidence `h-is-other` (b-is-brain) |
| Sarcoma, adult (Sindelar, German phase II, STRASS, Mayo extremity, ESTRO/ACROP) | iort-clinical-evidence `h-is-other` (b-is-rps, b-is-extremity); detail cross-referred to rps-preop-rt-technique and stsrt-volumes-technique |
| Sarcoma, paediatric (Heidelberg, Mayo, MSKCC HDR) | iort-clinical-evidence b-is-peds |
| Gastric | iort-clinical-evidence b-is-gastric (Shanghai survival percentages left out: non-randomised, superseded by D2 + FLOT) |
| Pancreatic (MGH 150, induction era, Mayo Arizona, MGH 158, PACER, ESTRO/ACROP) | iort-clinical-evidence `h-is-gi` (b-is-panc-history, b-is-panc-modern, b-is-panc-estro, b-is-panc-trap) |
| Colorectal (Japanese and French RCTs, pooled analyses, Alberda, ESTRO/ACROP) | iort-clinical-evidence `h-is-rectal` |
| Gynaecologic (Stanford, MGH, Mayo, Backes review) | iort-clinical-evidence b-is-gyn (Stanford multivariate factors condensed into the "resection decides" message) |
| Other sites (Pilar review) | Mentioned in b-is-gastric ("other abdominal uses rest on small series"); review itself left out |
| Normal tissue tolerance and toxicity (canine NCI/CSU data, Table 19.2, neuropathy 10-12.5 vs 15 Gy, ureter, second cancers, bone with orthovoltage) | `h-it-tolerance` (b-it-canine, b-it-tol-table own layout, b-it-tol-clinical, b-it-trade-pearl). Tracheobronchial, lung, oesophageal canine rows left out (thoracic IORT is rare) |
| Practical approach to an IOERT case (10 steps, dose by residual disease) | `h-it-tolerance` (b-it-steps own 7-step list, b-it-dose-ladder, b-it-ladder-mn, b-it-anast-trap) |
| Future directions: global health and cost-effectiveness | iort-clinical-evidence b-is-global, b-is-india, b-is-breast-pearl |
| Future directions: novel therapies (abscopal, NK cells, nanoparticles, particles) | iort-clinical-evidence b-is-global (one sentence; FLASH added from outside the book) |

## Media per section

- `h-it-why`: none. The EQD2 table carries it.
- `h-it-ioert`: none placed. Wanted: our own drawn diagram of a bevelled applicator on a sloped bed with the 90% isodose, and fluid pooling. Device photographs found on Europe PMC (Intrabeam 600 in PMC11458558; Mobetron in PMC13140587) show brand names, so rejected.
- `h-it-hdr-kv`: none placed. Wanted: our own drawn depth-dose comparison (electrons 6/9/12 MeV, HAM pad, 50 kV) to show the three fall-offs.
- `h-it-tolerance`: none. Tables carry it.

## Drafting notes (builder, 22 Dec 2026)

- Source: licensed Perez & Brady 8e ch. 19 (read once from Drive, copy deleted). Own words, own tables (tolerance table re-laid out by "what it means in theatre"; not the book's System/Organ/Follow-up layout). No figure reproduced.
- Chapter size about 18k tokens: two topics, per the size rule (under 25k: 1-2).
- Cross-refers: "HDR afterloading: quality assurance, radiation protection and emergencies" (physics book).

## Verify

1. EQD2 table: our arithmetic (10 Gy: 16.7/26.0; 15 Gy: 31.3/54.0; 20 Gy: 50.0/92.0). The LQ caveat above about 8-10 Gy is general teaching.
2. Mobile linac energy range "about 4 to 12 MeV" (book); individual units differ (Mobetron 6/9/12 MeV).
3. Rule "90% depth about E/3 cm on a flat surface": classic electron rule (often E/3.2); bevelled IORT applicators differ. Check with a physicist.
4. AAPM TG-48 (Palta, Med Phys 1995) and TG-72 (Beddar, Med Phys 2006). TG-72 confirmed by the chapter's reference list; TG-48 from knowledge.
5. HAM pad: 1 cm thick, catheters 1 cm apart, prescription 0.5 cm depth (consistent with rps-preop-rt-technique b-rp2-iort, which says 5-10 mm).
6. Low kV: 20 Gy surface, 5-7 Gy at 1 cm (confirmed, TARGIT-A BMJ 2020, PMC7500441). Treatment time 20-45 minutes (knowledge).
7. Neuropathy rates: ESTRO/ACROP rectal recommendations (Calvo 2020): about 5% at 12.5 Gy or less vs 14% at 15 Gy or more (recurrent); about 3% at 12 Gy vs 23% at 15 Gy (primary). Note summarises as "a few per cent" vs "roughly 15 to 25%". Ureter in field 56% vs under 15% excluded (same source).
8. Dose ladder: ESTRO/ACROP primary LARC and pancreatic papers give R0 10-12.5, R1 12.5-15, R2 15-20 Gy (confirmed PMC7519207, PMC7280753); the recurrent rectal paper's table differs slightly (R0 12.5-15, R1/R2 15-20), so the ladder is labelled "typical". Chapter gives 10-12.5 / 15 / 17.5-20.
9. Canine thresholds taken from the chapter's Table 19.2 (nerve 15, duodenum 18, ureter 30, kidney 15, aorta/IVC 30 with patency to 60, bile duct 20, anastomosis dehiscence at 20 or more). Check against Vujaskovic/Sindelar canine reports if available.
10. India block: "small number of centres, mostly private, run low-kV units; mobile electron linacs rare": from general knowledge, no registry found. AERB code name AERB/RF-MED/SC-1: check current code number.

## Reviewer check (independent reviewer, 22 Dec 2026)

- EQD2 table and q-it-eqd2 arithmetic redone: 10 Gy 16.7/26.0, 15 Gy 31.3/54.0 (BED 90), 20 Gy 50.0/92.0. Correct.
- Electron depth rule changed to E/3.2 (R90 by the standard rule of thumb; E/3 overstates depth slightly) in b-it-energy and c-it-90.
- Dose-ladder caption now records the 8e figures (R1 15 Gy, R2 17.5-20 Gy) beside ESTRO/ACROP.
- b-it-qa water-phantom sentence reworded (was close to the book).
- India (item 10): AERB code is AERB/RF-MED/SC-1 (Rev. 1) (aerb.gov.in). Press reports (Oct 2024) describe India's first electron IORT programme at a private Bengaluru hospital; added. Number of Indian low-kV (Intrabeam) centres still not found in a registry: wording stays general.
- Chapter coverage re-checked against the book: no gaps a resident needs. Chapter gives a typical IOERT range of 7.5-20 Gy; the note's 10-20 Gy is the ESTRO/ACROP range for adults (7.5 Gy appears only in the paediatric series, b-is-peds).
