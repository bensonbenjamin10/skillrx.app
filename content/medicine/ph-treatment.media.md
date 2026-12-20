# Media plan: ph-treatment (topic 2 of 2, Harrison's 21e ch. 283: pulmonary hypertension)

One line per level-1 section: what media it has, or none and why. 2 pictures placed. No video. No active lesson (the
chapter's one lesson is in ph-diagnosis, where the work-up teaches best by doing).

- `h-pht-risk`: none. Risk models are tables; a picture would add nothing.
- `h-pht-general`: none. Lists and a trap; nothing visual.
- `h-pht-drugs`: none. A drug-pathway table and an algorithm block carry it; a pump or inhaler photo would be
  decorative (and branded).
- `h-pht-cteph`: two pictures. `b-pht-vq-image` after `b-pht-vq-pearl`: V/Q scan with even ventilation and patchy
  segmental perfusion defects. Why: "mismatch" is understood by seeing ventilation present where perfusion is absent.
  `b-pht-pea-image` after `b-pht-cteph-rx`: the branching cast of organised clot removed at endarterectomy. Why: it
  shows at once why CTEPH is surgical and why thrombolysis cannot work on it.

Cross-references: venous thromboembolism notes (CTEPH screening after PE, named in `b-pht-vq-pearl`); COPD
management note (long-term oxygen criteria, named in `b-pht-group23` and `q-pht-group3`); ph-diagnosis for the
definitions, groups, work-up and vasoreactivity test.

## Pictures to import

| Library id | S3 file URL | Title | Credit | sha256 |
|---|---|---|---|---|
| cteph-vq-mismatch | https://pmc-oa-opendata.s3.amazonaws.com/PMC13229385.1/cureus-0018-00000108187-i04.jpg | Ventilation-perfusion scan with mismatched segmental perfusion defects (Figure 4) | Scintigraphy: Cureus 2026;18(5):e108187, CC BY 4.0, via PMC | 1f8a56b1aa8bc210698339e09cee86425677fc0e053a19f4bc1ce48f702df6b7 |
| cteph-pea-specimen | https://pmc-oa-opendata.s3.amazonaws.com/PMC13033612.1/cureus-0018-00000104418-i04.jpg | Specimen of organised thromboembolic material removed at pulmonary endarterectomy (Figure 4) | Photo: Cureus 2026;18(2):e104418, CC BY 4.0, via PMC | addb1dc7e955c1d7dd4a9d76f6143526c2c5b2817208089338eb07a277774558 |

Both licences checked in the PMC open-data JSON (`license_code` "CC BY"). Sizes 750 x 1052 and 750 x 752. No face
or brand. The V/Q comes from the same article as ph-diagnosis's echo (a different figure and file). Neither sha256 was
already used in content/medicine.

## Drafting notes (builder, 15 Dec 2026)

- Source: Harrison's 21e ch. 283, pages 2121 to 2130 (whole chapter). No block page refs, figure numbers or quotations.
- Tuning: 4 sections, 40 blocks, 10 questions (2, 2, 3, 3 per section), 16 cards (3, 3, 5, 5), 2 pictures.

## Verify

1. Three-strata table cut-offs (ESC/ERS 2022 Table 16, main variables only): RAP, CI, SvO2, BNP/NT-proBNP, 6MWD.
2. Four-strata cut-offs and scoring (FC I-II = 1, III = 3, IV = 4; 6MWD 440/320/165; BNP 50/200/800; NT-proBNP
   300/650/1100).
3. Oxygen threshold PaO2 below 8 kPa; in-flight oxygen for FC III-IV or PaO2 below 8 kPa.
4. Contraception advice with bosentan (IUD or combined methods); monthly pregnancy tests with ERAs and riociguat.
5. ESC/ERS 2022: no general recommendation for anticoagulation in PAH.
6. CCB choice by heart rate; recheck at 3 to 4 months; avoid verapamil.
7. AMBITION "roughly halved clinical failure" (HR 0.50).
8. 7th WSPH 2024 algorithm: sotatercept at intermediate-low (with selexipag or riociguat switch) and at
   intermediate-high/high (with IV/SC prostacyclin): confirm the exact wording of where sotatercept sits.
9. STELLAR: 6MWD +40.8 m; death or clinical worsening HR 0.16. ZENITH: composite HR 0.24 (76%). Dosing 0.3 then
   0.7 mg/kg SC every 3 weeks; Hb and platelets before early doses (label: first 5 doses).
10. Washout: sildenafil 24 h, tadalafil 48 h before riociguat.
11. India block: generic availability of sildenafil, tadalafil, bosentan, ambrisentan; scarcity of IV epoprostenol and
    SC treprostinil; inhaled iloprost availability; sotatercept availability and price in India (unknown to the
    builder; the block tells the reader to check). The block cites only ESC and 7th WSPH: the reviewer should add or
    swap in an Indian source if one supports these access statements, or soften them.
12. CTEPH after acute PE "perhaps 2 to 4%"; "a quarter or more have no known PE"; risk factors list.
13. INCREASE (inhaled treprostinil in ILD-PH); PDE5i case by case in severe PH-COPD (ESC/ERS 2022).
14. HAPE onset 2 to 4 days; nifedipine as adjunct when descent/oxygen delayed; tadalafil as prophylaxis alternative
    (WMS 2024). Singh I et al, Lancet 1965 citation details. Leh altitude about 3,500 m.
15. Chronic mountain sickness improves with descent.

### Reviewer check (15 Dec 2026)

- 1, 2: three- and four-strata cut-offs and scoring match ESC/ERS 2022 (and the four-strata worked example: 3, 2, 2,
  mean 2.33, intermediate-low).
- 3, 4, 5, 6, 7 (AMBITION HR 0.50), 10 (riociguat label washout), 12, 13: confirmed; no change.
- 8: 7th WSPH treatment algorithm (Chin KM et al, Eur Respir J 2024;64:2401325, via PMC11525349): intermediate-low:
  add sotatercept, an oral or inhaled prostacyclin-pathway drug, or switch PDE5i to riociguat; intermediate-high:
  parenteral prostacyclin or add-on sotatercept; highest risk: parenteral prostacyclin. Algorithm node reworded to match.
- 9: STELLAR (6MWD +40.8 m, HR 0.16) and ZENITH (HR 0.24) confirmed; label checks Hb and platelets before each of the
  first 5 doses.
- 11: India block rewritten with Indian sources: PRO-KERALA one-year outcomes (Indian Heart J 2022;74:34-39: 31% of
  PAH on PAH drugs, sildenafil 84% of them, combination 4.4%, mean drug spend about INR 1,350/month, cost and
  non-availability the barriers); Bobhate et al (Natl Med J India 2022;35:338-43: prostacyclins not marketed in India,
  iloprost imported for personal use, about INR 20,000 to 150,000/month); CDSCO SEC (Cardiovascular) 10 July 2025
  label change for MSD's sotatercept (so it is approved in India). "Macitentan, riociguat, selexipag cost more" and
  "inhaled iloprost may be the only prostacyclin to hand" removed or softened. Sotatercept Indian price not found.
- 14: WMS onset wording changed to 2 to 5 days; nifedipine (or PDE5i) adjunct and prophylaxis per CDC Yellow Book /
  WMS. Singh I et al, Lancet 1965;1:229-34 correct. Leh about 3,500 m correct. 15: correct.
- Consistency: V/Q pearl now says echo then V/Q, matching vte-treatment; q-pht-group3 now cites GOLD 2027, matching
  copd-management (LTOT at PaO2 55 mmHg or less).
