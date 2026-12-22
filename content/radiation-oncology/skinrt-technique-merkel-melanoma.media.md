# Media plan: skinrt-technique-merkel-melanoma (topic 2 of 2, Perez & Brady 8e chapter 39, Skin)

## Coverage map

The chapter-wide coverage map is in skinrt-bcc-scc.media.md. This topic teaches: kilovoltage vs electrons vs photons, electron energy rules and bolus, margins and lead masks, eye shields (Table 39.4 facts in own words), dose fractionation (NCCN/ASTRO in place of Table 39.5), field-size tolerance (principle of Table 39.6), skin brachytherapy (not in the 8e chapter; added from GEC-ESTRO ACROP 2018), Merkel cell carcinoma (pathology, spread, staging, treatment, doses, immunotherapy), melanoma (SLNB thresholds, CLND no longer standard, ANZMTG 01.02, RTN2, desmoplastic, lentigo maligna, MDACC 30 Gy/5, axillary and ilioinguinal technique).

Where the 8e text differs from newer sources (said so in the note):
- MCC staging: book prefers Yiengpruksawan; AJCC 8 used.
- MCC adjuvant chemotherapy for node-positive disease (8e): not recommended by current NCCN; immunotherapy for advanced disease.

## Media per section

1 picture placed (reviewer, 22 Dec 2026): `h-skt-dose` b-skt-mould-img, HDR scalp surface mould with CT plan (PMC12665901 Fig 2, CC BY 4.0, 663 x 740 px, top of scalp only, no face; planning-software text too small to read, no brand visible). Wanted later:
- `h-skt-beam`: CC BY isodose comparison of kV x-rays vs electrons with and without skin collimation; photo of internal eye shield.
- `h-skt-dose`: done (scalp mould); a nasal mould photo without a face would add to it.
- `h-skt-mcc`: CC BY clinical photo of MCC nodule (no face); CK20 dot stain.
- `h-skt-mel`: CC BY ilioinguinal IMRT CTV contour.

## Verify

1. Electron rules: 90% at E/4 cm, 80% at E/3 cm, Rp about E/2 cm (Khan); 6 MeV surface dose about 75-85%; lead thickness about 1 mm per 2 MeV (Khan rule; check).
2. Kilovoltage dose under eye shield a few to about 10% (8e Table 39.4 shows ~9-10% at 250 kVp); electrons leak substantially at >= 9-10 MeV (Table 39.4: lens 36% at 10 MeV).
3. NCCN/ASTRO 2020 dose ranges in b-skt-dose-table: from memory of NCCN tables; check current NCCN cSCC/BCC versions. Single 15-20 Gy and weekly 5-8 Gy palliative options: 8e text lists 20 Gy in 1; weekly schedules from practice; check.
4. GEC-ESTRO ACROP 2018 (Guinot): mould source-skin 5 mm, prescription 3-5 mm, surface for < 5 mm thick, Valencia lesion <= 15-20 mm and depth 3-4 mm, schedules and CTV margins. Checked against the open-access PDF (publicatt.unicatt.it), 22 Dec 2026.
5. MCC NCCN doses (50-56, 56-60, 60-66, 46-50 basin no SLNB, 50-56 SLN+, 50-60 post-dissection, 60-66 gross nodes): from memory; check current NCCN MCC.
6. MCC margins 1-2 cm surgical; RT field 3-5 cm around the scar: check NCCN wording. Omit-RT criteria (<= 1 cm, clear margins, no LVI, SLNB negative, immunocompetent): NCCN, from memory.
7. MCC nodal disease about one third at diagnosis (8e: SEER, Mojica 2007, 31%).
8. Jouary 2012 (Ann Oncol) French stage I trial: closed early, fewer regional recurrences, no survival difference: from memory.
9. Adjuvant immunotherapy in MCC (ADMEC-O, STAMP, I-MAT) mixed: names left out of the note; check before naming.
10. Retifanlimab (POD1UM-201) approved 2023: from memory.
11. ANZMTG 01.02/TROG 02.01: about 250 patients, 48 Gy in 20, nodal-field relapse HR about 0.56 (2012) and about 0.52 at 6 years (2015); no RFS/OS gain; more leg lymphoedema; eligibility parotid >= 1, neck/axilla >= 2, groin >= 3 nodes, ENE, size >= 3 cm neck, >= 4 cm axilla/groin. From memory (web-fetch budget ran out); check.
12. RTN2 (ANZMTG 01.09/TROG 08.09): 50 patients, 48 Gy/20, local relapse 4% vs 13% (HR 0.29, P = .28), closed early. Checked against PMC11300506, 22 Dec 2026.
13. RTOG 83-05 (Sause 1991): 4 x 8 Gy vs 20 x 2.5 Gy, no difference.
14. SLNB positivity by thickness: own rounded ranges from the 8e table's six series.
15. MDACC 30 Gy/5 twice weekly; cord and CNS limited to 24 Gy (8e text).
16. Lentigo maligna RT local control 86% (Tsang) and 93% (Farshad), 8e text.

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
|---|---|---|---|---|
| skin-hdr-scalp-mould-plan | https://pmc-oa-opendata.s3.amazonaws.com/PMC12665901.1/can-19-1968fig2.jpg | HDR surface mould brachytherapy on the scalp: CT plan, catheter reconstruction and mould in place (Figure 2) | Case report: Ecancermedicalscience 2025;19:1968, CC BY 4.0, via PMC | 3030a61efbf42c2390def81d8ca20e323af6084ea211a2294121a2ef57a9308a |

## Reviewer check (22 Dec 2026, independent reviewer; 8e chapter 39 read once from Drive)

- 3 (dose table): **corrected.** NCCN cSCC v2.2026 (read from the PDF, Principles of RT) now gives examples, not the old ranges: definitive 60 Gy (small, cosmetic sites) or 66-70 Gy (bone/cartilage); hypofractionated 2.5 Gy x 20, 3 Gy x 17-18, 4.4 Gy x 10 (4/week), 6-7 Gy x 5 twice weekly for older patients; adjuvant 60-66 Gy or 2.5 Gy x 20, 3 Gy x 15-17, 6 Gy x 5; dissected node-positive basin 60 Gy, gross nodes 66-70 Gy, undissected basin 1.8-2 Gy x 25-30, PNTS 50-66 Gy. Table rebuilt from these; "40 Gy in 10", "single 15-20 Gy" and "5-8 Gy weekly" removed (single 20 Gy kept only as an 8e statement). q-skt-frac and c-skt-def-small aligned.
- 5 (MCC doses): **confirmed** against NCCN MCC v2.2019 PDF (merkelcell.org copy): bed 50-56 / 56-60 / 60-66 Gy; basin 46-50 Gy clinically N0 without SLNB, 50-56 Gy SLN+, 50-60 Gy after dissection with multiple nodes or ECE, 60-66 Gy clinical nodes; observation of a small (<1 cm) widely excised primary without LVI or immunosuppression. The current (2025-26) version could not be opened; ranges assumed unchanged.
- 6 (MCC field margin): **corrected** from "3 to 5 cm" to NCCN wording "wide margins (5 cm) if possible", with bolus. Surgical margins 1-2 cm to fascia confirmed (NCCN). The 8e uses 2 cm surgical margins.
- 11 (ANZMTG 01.02): **confirmed** from the PubMed abstracts: 250 randomised (123 RT, 127 observation; 217 analysed), 48 Gy/20; LNF relapse HR 0.56 (0.32-0.98, P = .041) in 2012; HR 0.52 (0.31-0.88, P = .023), 21% vs 36%, at 6 years; RFS HR 0.89, OS HR 1.27 (NS); lower-limb volume +15.0% vs +7.7% (P = .014). Eligibility thresholds (parotid >= 1, neck >= 2 or >= 3 cm, axilla >= 2 or >= 4 cm, groin >= 3 or >= 4 cm; ENE) confirmed via PMC11394305 (review quoting the trial). Block b-skt-anzmtg now carries these numbers.
- MCC immunotherapy response "about half" changed to "roughly 40 to 60%" (avelumab first-line about 40%, pembrolizumab about 56%).
- Jouary 2012 named in b-skt-mcc-rx.
- Originality: b-skt-margin restructured (its order followed the 8e paragraph on margins).
