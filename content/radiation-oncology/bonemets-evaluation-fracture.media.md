# Media plan: bonemets-evaluation-fracture (topic 1 of 3, chapter 103 Palliation of Bone Metastases, Perez & Brady 8e)

## Coverage map (chapter 103 sub-headings -> topic and section)

The chapter has no sub-headings in contents.json beyond its title; the headings below are taken from the chapter text.

| Chapter heading | Where it is taught |
|---|---|
| Background and incidence (primaries, sites, survival, oligometastases) | this topic, `h-bmf-bio` (b-bmf-burden, b-bmf-sites, b-bmf-prognosis); oligometastases taught in bonemets-sbrt-hemibody-radionuclides `h-bmw-sbrt` (b-bmw-oligo) |
| Pathophysiology (bone cells, RANK/RANKL, remodelling, lytic vs blastic, pain mechanisms) | this topic, `h-bmf-bio` (b-bmf-cycle, b-bmf-lytic, b-bmf-pain). Left out: bone histology detail (woven vs lamellar bone, bone shapes, remodelling-cycle days): anatomy background, not a radiation decision |
| Evaluation (examination, bone scan, radiograph, CT, MRI, PET and newer tracers) | this topic, `h-bmf-imaging` (b-bmf-exam, b-bmf-modalities, b-bmf-img-acetab, b-bmf-trap-scan); biopsy added (b-bmf-biopsy) |
| Pain management (barriers, Brief Pain Inventory, WHO ladder, opioid side effects, adjuvants) | this topic, `h-bmf-imaging` (b-bmf-painscore, b-bmf-analgesia, b-bmf-india-morphine) |
| Surgical management (fracture sites, size and cortical rules, Mirels, prognosis tools, operations by site, postoperative RT) | this topic, `h-bmf-fracture` (b-bmf-fx-why, b-bmf-fx-size, b-bmf-mirels, b-bmf-mirels-read, b-bmf-surgery, b-bmf-postop, b-bmf-alg-longbone) |
| Interventional techniques (vertebroplasty, kyphoplasty, RFA, cryoablation, ASTRO statement) | this topic, `h-bmf-fracture` (b-bmf-cement) |
| Systemic treatment (response criteria, mitoxantrone, TAX327, MRC immediate ADT, bisphosphonates P18/P19, Rosen zoledronate, clodronate PR05, ONJ, renal toxicity, denosumab) | this topic, `h-bmf-systemic` (b-bmf-sys-why, b-bmf-concurrent, b-bmf-bisphos, b-bmf-deno, b-bmf-bta-safety). Left out: clodronate-with-mitoxantrone trial numbers (minor) |
| Radiation therapy (response rates, RTOG 74-02, Blitzer, threshold trials, Dutch, RTOG 9714, conclusions, mechanism, selection, flare, emesis, retreatment, SC.20) | bonemets-ebrt-fractionation (all four sections) |
| SRS/SBRT (Pittsburgh series, RTOG 0631, Zelefsky 24x1 vs 9x3, SC.24, Nguyen 2019, contouring guidelines) | bonemets-sbrt-hemibody-radionuclides `h-bmw-sbrt` |
| Radiation, bone protection and osseous repair (Gillespie prophylactic RT; ibandronate and pamidronate with RT) | Gillespie: bonemets-sbrt-hemibody-radionuclides (b-bmw-prophylactic); recalcification: this topic (b-bmf-repair, picture b-bmf-img-acetab) |
| Hemibody irradiation | bonemets-sbrt-hemibody-radionuclides `h-bmw-hbi` (the chapter mentions it only briefly; taught from RTOG 78-10, 82-06 and the IAEA trial) |
| Radiopharmaceuticals (P-32, Sr-89, Sm-153), radium-223, lutetium-177, patient selection, summary | bonemets-sbrt-hemibody-radionuclides `h-bmw-radionuclide` |
| Conclusion | summaries of all three topics |

## Media per section

- `h-bmf-bio`: none. Mechanism and classification; a RANKL cycle diagram could be drawn later.
- `h-bmf-imaging`: 1 picture, b-bmf-img-acetab (acetabular lytic metastasis on radiograph, CT, MRI and after RT plus denosumab).
- `h-bmf-fracture`: 1 picture, b-bmf-img-nail (peritrochanteric prostate metastases and cephalomedullary nail).
- `h-bmf-systemic`: none. Drug facts; text and table carry it.

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
|---|---|---|---|---|
| bonemets-acetab-lytic-recalcified | https://pmc-oa-opendata.s3.amazonaws.com/PMC8870648.1/cancers-14-00893-g002.jpg | Lytic acetabular metastasis on radiograph, CT and MRI, and recalcification after radiation and denosumab (Figure 2) | Radiographs: Cancers (Basel) 2022;14(4):893, CC BY 4.0, via PMC | 5cff74275d789fbe6d1fdf386a4632bb16094b661fce8632b743240b599fc6a2 |
| bonemets-femur-nail-prostate | https://pmc-oa-opendata.s3.amazonaws.com/PMC8870648.1/cancers-14-00893-g004.jpg | Peritrochanteric prostate cancer metastases before and after cephalomedullary nailing (Figure 4) | Radiographs: Cancers (Basel) 2022;14(4):893, CC BY 4.0, via PMC | e6562c4fbbba8f186827ab5efa8eb6caa6bc439394d8b7e8a20d80b8109f537e |

Licence checked from PMC8870648.1.json: license_code "CC BY" (Soares do Brito et al., Cancers (Basel) 2022;14(4):893). Sizes 744 x 432 and 799 x 281 px (long side over 640). Looked at both: radiographs, CT and MRI only; no faces, no brand names. Both hashes are new to content/ (no reuse).

## Drafting notes (builder, 22 Dec 2026)

- Source: licensed Perez & Brady 8e ch. 103, read once from Drive (copy deleted). Own words, own tables (the Mirels table is laid out by item, not the book's score-row layout).
- Cross-references by exact title: myeloma palliative note, MSCC emergency note, spine SINS/SBRT note, and the two sibling topics.

## Verify

1. Van der Linden 2004: axial cortical involvement over 30 mm, fracture risk 23% vs 3% (chapter agrees).
2. Mirels 1989: score 8 about 15%, 9 about 33%; score 7 or less about 4% (the 4% figure is from Mirels' paper as commonly cited, not from the chapter).
3. Townsend 1995 (Kansas): normal function 53% vs 11.5%, second procedure about 3% vs 15%.
4. ASTRO 2024 (Alcorn) recommends postoperative EBRT after surgical stabilisation; check strength of recommendation.
5. Vertebroplasty review: 987 patients, 5 deaths, 19 other serious complications (Chew 2011, as in chapter).
6. Tannock 1996 palliative response 29% vs 12%; MRC immediate vs deferred ADT about two-fold complications; MRC PR05 clodronate survival benefit (Dearnaley 2009).
7. Rosen 2003: SRE 38% (4 mg) vs 44% placebo; denosumab superiority (Stopeck 2010, Fizazi 2011).
8. CALGB 70604 (Himelstein, JAMA 2017): 12-weekly zoledronic acid non-inferior.
9. ONJ incidence "about 1 to 2%" over a few years and slightly higher with denosumab (pooled phase 3 data). The chapter calls it "osteoradionecrosis"; the correct term is medication-related osteonecrosis of the jaw (used here).
10. Vassiliou 2007 bone density rise at 10 months (chapter: 73%); left as "substantially".
11. NDPS Amendment Act 2014 and Recognised Medical Institutions (India).
12. Scheduled analgesia controls pain in about three quarters (chapter: 70 to 76%).

## Review (independent reviewer, 22 Dec 2026)

- Coverage map checked against the chapter (read once from Drive, copy deleted): every heading is taught or left out with a reason. Also left out: distal femur and supracondylar humerus fixation details, the Aredia P18/P19 numbers (summarised, not itemised), the Ra-223 open-label combination study (folded into the PEACE III discussion).
- Fixed: Rosen 2003 (b-bmf-bisphos). The 4 mg arm did not significantly lower the proportion with a skeletal event (38% vs 44%, p = 0.127); it delayed the first event (230 vs 163 days). The note had implied both were significant.
- Fixed: picture b-bmf-img-nail caption and alt now say "broken drill fragment" (the source caption), and the radiation sentence is advice, not a claim about this patient. Both pictures re-downloaded, sha256 and sizes match, licence "CC BY" in PMC8870648.1.json, captions match the source figure legends; no faces or brands (panel B has a black redaction box).
- Added: RCR 2024 also accepts 8 Gy in 1 after fixation; ASTRO 2024 wording on postoperative RT is "recommended" for non-spine metastases that needed surgery (abstract, Pract Radiat Oncol 2024).
- Confirmed: Verify 1, 3, 5, 6 against the chapter; 2 (Mirels 8 about 15%, 9 about 33%) against the chapter.
- Still uncertain: Verify 4 strength wording (abstract says "recommended", no grade seen), 8 to 12 not re-checked beyond the chapter.
