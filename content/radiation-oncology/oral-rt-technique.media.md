# Media plan: oral-rt-technique (topic 3 of 3, chapter 50 Oral Cavity, Perez & Brady 8e)

One line per level-1 section. 2 pictures placed.

## Coverage map

The chapter-wide Coverage map is in oral-staging-neck.media.md (one map for all three topics).


## Media by section

- `h-oral-imrt`: none placed. Wanted later: a CC BY axial contour set for a postoperative oral tongue case (CTV60 including flap and retrostyloid space) and a picture of a tongue-depressing stent; not found in the time cap.
- `h-oral-definitive`: one picture. `b-oral-bt-image`, after `b-oral-bt`: CT-based interstitial oral cavity implant with catheters and isodose lines. A second candidate (Cancers 2024 submental implant photos) was rejected because faces are visible behind black bars.
- `h-oral-subsites`: none. Tables carry it; an own diagram of infranotch vs supranotch infratemporal fossa extension is a candidate for later.
- `h-oral-toxicity`: one picture. `b-oral-orn-image`, after `b-oral-acute`: mandibular osteoradionecrosis, clinical photo and panoramic radiograph.

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
|---|---|---|---|---|
| oral-interstitial-bt-plan | https://pmc-oa-opendata.s3.amazonaws.com/PMC11794165.1/gr1.jpg | Postoperative interstitial brachytherapy plan for early oral cavity carcinoma: catheters, isodose lines and 3D view (Figure 1) | Figure: Clin Transl Radiat Oncol 2025;51:100922, CC BY 4.0, via PMC | 034fc2ee7ed213a6b432e0b580e95d0f6e991a2792766df6eba00e21c6424b58 |
| mandible-orn-photo-opg | https://pmc-oa-opendata.s3.amazonaws.com/PMC13569415.1/41415_2026_9953_Fig2_HTML.webp | Osteoradionecrosis of the mandible: clinical photograph and panoramic radiograph (Figure 2) | Photograph and radiograph: Br Dent J 2026;241(5):306-12, CC BY 4.0, via PMC | b96fe147c003f814ebcb4dc15dd61ac7c6a8c7660e3896bfcd03b5f35e4d27a3 |

## Drafting notes (builder, 21 Dec 2026)

- Source: licensed Perez & Brady 8e chapter 50, read once; own words and own tables. OAR numbers are given only where QUANTEC or RTOG/NRG protocols give them, labelled approximate.
- Coverage checked: simulation, CTV66/60/54-56, Gregoire 2014 levels, C1 limit, retrostyloid, muscle, supraclavicular, flap and PNI rules, OAR table, IGRT margins, split field, 2D/3D opposed laterals, definitive RT doses, LDR/HDR brachytherapy, intraoral cone, lip, tongue, floor of mouth, buccal, retromolar trigone, hard palate, dental care, fluoride, acute and late toxicity, ORN, hypothyroidism, follow-up, recurrence and salvage, R/M systemic therapy, Indian low-cost options.

## Verify

1. OAR limits: cord 45-48 Gy, brainstem 52-54 Gy, parotid mean about 26 Gy, larynx mean 44 Gy, constrictors 45-50 Gy, brachial plexus 66 Gy (chapter table based on QUANTEC and RTOG 0920/1216).
2. LDR monotherapy 65-75 Gy over 6-7 days at 0.4-0.6 Gy/h; EBRT 50 Gy plus 25-30 Gy implant boost; HDR fractions of 6 Gy or more avoided; GEC-ESTRO ACROP 2017 (Kovacs) citation.
3. Intraoral cone: 100-250 kVp or 6-12 MeV; up to 3 cm; given before EBRT.
4. Lip: 1.5-2 cm margin; 6-9 MeV; 50 Gy/4.5-5 weeks small, 60 Gy/5-6 weeks larger.
5. Buccal CTV superior limit "up to about the orbital rim" (as in the chapter); check against a contouring atlas (Lee, Target Volume Delineation).
6. Extraction timing 10-14 days before RT (common guidance; not from the chapter).
7. ORN incidence with IMRT about 5-7%; HOPON trial (Shaw, Lancet Oncol? 2019) found no significant benefit of HBO for preventing ORN after extraction; PENTOCLO.
8. Hypothyroidism 20-25% (chapter); NCCN follow-up intervals.
9. Infranotch vs supranotch ITF: Indian (Trivedi) and Taiwanese (Liao) series; check exact citations.
10. Patil JCO 2023: low-dose nivolumab 20 mg q3w plus triple metronomic; 1-year OS 43.4% vs 16.3%.
11. PARSPORT (Nutting Lancet Oncol 2011): grade 2+ xerostomia at 12 months 38% vs 74%.
12. ICMR consensus document for head and neck cancer: title and year.
13. KEYNOTE-048, EXTREME, CheckMate 141 named only; no numbers given.

## Reviewer checks (21 Dec 2026, independent reviewer)

- ORN picture (sha256 b96fe147...) is also used in hnla-hpv-deescalation: title and credit changed to that note's exact wording ("Osteoradionecrosis of the mandible: clinical photograph and panoramic radiograph (Figure 2)"; "Photograph and radiograph: Br Dent J 2026;241(5):306-12, CC BY 4.0, via PMC"). The register (row mandible-orn-photo-opg) says import once under that id. The Pictures to import row below is updated.
- Item 1: OAR table restated QUANTEC first (cord 50 Gy, brainstem 54 Gy, parotid mean under 25 Gy both or under 20 Gy one, constrictors mean under 50 Gy) to match hnla-definitive-crt, with the chapter's protocol values (cord PRV 48 Gy, brainstem PRV 52 Gy, single parotid mean 26 Gy, larynx 44 Gy, plexus 66 Gy) as the tighter protocol figures.
- IGRT margins changed to 2-5 mm, up to 10 mm for mobile targets (chapter).
- Brachytherapy picture caption: the spacer is not visible in this plan; caption now says so.
- Pictures looked at by the reviewer (resized copies): all three real, match their captions, no identifiable faces (tongue photo shows lips and chin only) or brands.
- Items 2-4, 6, 8 match the chapter; item 5 (buccal CTV to orbital rim) is the chapter's wording. Items 7, 10, 11 consistent with hnla notes (HOPON, Patil 2023 metronomic, PARSPORT).
