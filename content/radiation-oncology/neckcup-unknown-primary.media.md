# Media plan: neckcup-unknown-primary (topic 2 of 2, Perez & Brady 8e chapter 55, Neck Cancer, Including Carcinoma of Unknown Primary)

## Coverage map (CUP part of chapter 55; the rest of the chapter is mapped in neckcup-levels-ene.media.md)

| Chapter content | Where it is taught |
|---|---|
| Definition, upper vs low neck prognosis, adenocarcinoma origin | `h-nu-what`: b-nu-def, b-nu-site, b-nu-site-table |
| Workup: examination, needle biopsy, chest imaging, CT/MRI, PET, direct laryngoscopy with directed biopsies, tonsillectomy (ipsilateral vs bilateral) | `h-nu-workup`: b-nu-needle, b-nu-pet, b-nu-eua, b-nu-alg-workup |
| Florida detection results (Cianchetti 2009: 126/236 found; tonsil 45%, BOT 44%) | b-nu-def (rounded); PE/RAD subgroup table left out (detail of one series) |
| Mucosal and neck RT: Florida fields, larynx/hypopharynx dropped 1997, 64.8 Gy at 1.8 Gy, IMRT for contralateral parotid | `h-nu-rt`: b-nu-narrow, b-nu-dose |
| Outcomes: Erkal 2001, Wallace, De Leo larynx-sparing, Colletier, Reddy and Marks, Grau 2000, Erkal second-primary comparison | b-nu-evidence, b-nu-narrow, b-nu-prognosis (Colletier and the second-primary comparison left out: no added decision point) |
| Palliative treatment (30 Gy/10, 20 Gy/2) | `h-nu-treat`: b-nu-palliation |
| Complications (xerostomia, dysphagia, fibrosis) | b-nu-tox |
| TORS and TLM (Durmus, Graboyes, Kang paradigm, detection 72-90% vs 25-57%, advantages, functional outcomes) | b-nu-tors, b-nu-alg-workup (our own algorithm, not the Kang figure) |

Newer than the 8e text and added: p16 with HPV-specific testing and EBER on the node (CAP); PET-CT before EUA (ASCO 2020); AJCC 8 T0 staging by viral status (NPC now AJCC 9); mucosal target tailored to HPV/EBV (NCCN, ASCO 2020); N-stage-based treatment choice; EORTC 24001 closure; Indian context.

## Media per section

- `h-nu-what`: none; the location table carries it.
- `h-nu-workup`: 1 picture, b-nu-pet-image (PET-CT occult tonsil primary with symmetrical uptake, and the operative photo). Teaches why tonsillectomy closes the search.
- `h-nu-treat`: none.
- `h-nu-rt`: none placed. Wanted later: a CC BY axial CT with an oropharyngeal mucosal CTV for unknown primary; not searched within the cap.

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
|---|---|---|---|---|
| neckcup-pet-occult-tonsil | https://pmc-oa-opendata.s3.amazonaws.com/PMC13823827.1/259_2026_8315_Fig2_HTML.webp | PET-CT occult pT1 p16-positive tonsillar carcinoma with symmetrical tonsil uptake (Figure 2) | Figure: Eur J Nucl Med Mol Imaging 2026;54(1):70, CC BY 4.0, via PMC | 860d15c6fa58dd231160eeb61be1cba23effad24bbbeecdbf3c8a43b4e35ff9b |

Licence from the S3 JSON: license_code "CC BY". 1524 x 1656 px. No faces, no brand names (looked at it). Image register row added 21 Dec 2026.

## Verify

1. CUP incidence stated only as "a few per cent"; check ASCO 2020 figure.
2. Rusthoven 2004 meta-analysis: PET detected about 25% of primaries after negative workup; "a quarter to a third" with PET-CT.
3. CAP guideline (Lewis 2018, and its update) wording on HPV-specific testing for CUP nodes and for nodes outside levels II-III.
4. TORS/TLM detection 72-90% vs 25-57% (8e text citing reviews); "about half or more" for lingual tonsillectomy after negative PET and tonsillectomy (from memory of meta-analyses, e.g. Farooq 2019, Fu 2016): check.
5. Graboyes TLM: 89% found, 26% avoided RT; Durmus: 77% found (chapter).
6. Bilateral tonsil primary under about 5% (8e text); some series report higher contralateral rates.
7. AJCC 8 T0 stage groups: p16-negative T0 N1 = III, N2 = IVA, N3 = IVB; p16-positive T0 N1 = stage I (clinical).
8. EORTC 24001 (neck-only vs comprehensive) closed for poor accrual.
9. Reddy and Marks 1997: about 44-46% vs 8% emergence; Grau 2000: 45/77/87% freedom from mucosal failure.
10. Erkal 2001 (126 patients): 5-year CSS 67%, neck control 78%, mucosal emergence ~10-13% (chapter).
11. Dose ranges for putative mucosa (about 50-60 Gy, 54-60 Gy with SIB) are a synthesis of NCCN and institutional practice, not one guideline number; check current NCCN occult primary page.
12. Grade 3 dysphagia "up to half" with comprehensive fields (chapter cites a series; Florida disagrees).
13. Indian p16 prevalence in oropharyngeal cancer stated qualitatively ("much lower"); NPC clustering in the north-east (NCRP).
14. 8e text vs current practice: the 8e text irradiates nasopharynx and oropharynx for most patients; current guidelines tailor by HPV/EBV. Said so in b-nu-narrow.

## Drafting notes (builder, 21 Dec 2026)

Source: licensed Perez & Brady 8e chapter 55, read once; own words and structure. Cross-refers: oroph-hpv-anatomy-staging (HPV testing), neckcup-levels-ene (levels, N, ENE), npc notes by implication.

## Reviewer check (independent reviewer, 21 Dec 2026)

Chapter 55 CUP section re-read once from Drive (copy deleted). Originality: rewrote b-nu-site, b-nu-eua, b-nu-palliation and b-nu-tox, which tracked the book's sentences. Coverage: complete against the chapter; no additions needed beyond the corrections below.

Verify results:
1. Mucosal dose (item 11): NCCN Head and Neck v1.2026, occult primary RT principles (OCC-A): putative mucosal sites 50-66 Gy at 2 Gy depending on field size, 60-66 Gy to particularly suspicious areas; gross nodes 66 Gy/2.2 Gy to 70 Gy/2 Gy; elective 44-50 Gy or 54-63 Gy; "If HPV positive, target oropharynx. If EBV positive, target nasopharynx. Avoid total mucosal irradiation." b-nu-dose, c-nu-dose, summary and q-nu-dose references updated (the draft's "about 50 to 60 Gy" was narrower than NCCN).
2. HPV testing (item 3): NCCN OCC-1 footnote: p16+ unknown primary is HPV-positive only with HPV-specific testing. b-nu-markers now cites NCCN as well as CAP.
3. Item 9 and 10 against the chapter: corrected b-nu-narrow (92% mucosal control was the whole Florida-Wisconsin series; 100% was the 28-patient nasopharynx-plus-oropharynx subset; De Leo 50 patients, no mucosal primary). Erkal: 119 of 126 had mucosal RT (b-nu-prognosis reworded).
4. Biau 2019 unknown-primary text: II-IVa for N1; VIIb if upper IIa invaded; IVb if IVa; Vc if Va/Vb; contralateral II-IVa. b-nu-volumes rewritten to match.
5. Picture re-checked: S3 file sha256 matches; legend in the paper (Fig. 2) confirms symmetrical tonsil uptake, papillomatous lesion at the caudal pole of the right tonsil, 3 mm pT1 p16-positive carcinoma; licence CC BY from the S3 metadata; no faces or brands.
6. Still uncertain: lingual tonsillectomy yield "about half" after negative PET and palatine tonsillectomy (Farooq 2019 meta-analysis, from memory, not re-read); EORTC 24001 closure reason.
