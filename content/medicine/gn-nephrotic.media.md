# Media plan: gn-nephrotic (topic 3 of 3: nephrotic syndrome, minimal change, FSGS, membranous and treatment)

One line per level-1 section: what media it has, or none and why (`docs/agents/content-media.md` §1). 1 picture
placed, no video, no active lesson (the chapter's one lesson is in `gn-rpgn`).

- `h-gns-syndrome`: none. Definitions and complications are text and tables; an oedema photo would be decorative.
- `h-gns-podocyte`: none placed. An EM of diffuse foot process effacement would teach MCD; not found within the budget.
- `h-gns-mn`: one picture.
  1. `b-gns-spikes-image`, after `b-gns-mn`: silver stain, thickened capillary walls with spikes (arrow). Teaches the
     light-microscopy sign of membranous. The image is modest in quality (681 px); a sharper Jones silver with inset
     would be a better later replacement.
- `h-gns-secondary`: none placed. A Congo red apple-green birefringence picture would teach amyloid; candidate for a
  later pass (PMC13780386 Fig 4 seen in search, not checked).

## Pictures to import

| Library id | S3 file URL | Title | Credit | sha256 |
|---|---|---|---|---|
| gn-membranous-spikes-silver | https://pmc-oa-opendata.s3.amazonaws.com/PMC13373020.1/PAMJ-53-119-g001.jpg | Silver stain showing thickened glomerular capillary walls with spikes in membranous nephropathy (Figure 1) | Biopsy: Pan Afr Med J 2026;53:119, CC BY 4.0, via PMC | 70e4fab2edc8131ab9776c10a1049134aefa7342973359746e8e36992817593e |

Licence_code "CC BY" from the S3 .json; 681 x 397 px; checked by eye (one red arrow, no text).

## Drafting notes (builder, 15 Dec 2026)

- Source: Harrison's 21e, chapter 314; `source.pages` 2331 to 2349. Guidelines cited by name.
- Scope: nephrotic syndrome and complications, MCD, FSGS, MN, diabetic kidney disease (pointer), amyloid, the drugs
  and safety before immunosuppression.
- Tuning: 4 sections, 46 blocks, 11 questions (3, 3, 2, 3), 20 cards (5, 5, 5, 5), 1 picture.
  Warm-up: `q-gns-mcd`, `q-gns-pla2r`.

## Verify

1. Paediatric nephrotic definition (UPCR 2 g/g, 200 mg/mmol; albumin below 2.5 or 3 g/dL) per KDIGO 2021 and IPNA.
2. KDIGO 2021 child regimen: 60 mg/m2 daily 4 to 6 weeks then 40 mg/m2 alternate days 4 to 6 weeks; adult MCD
   1 mg/kg (max 80 mg) at least 4, up to 16 weeks. Steroid-resistance definitions (child 4 weeks plus IPNA 2-week
   confirmation; adult 16 weeks); frequently relapsing definition.
3. Anti-nephrin antibodies in MCD (Watts NEJM 2022; Hengel NEJM 2024): wording "many patients".
4. Primary FSGS recurrence after transplant "about a third".
5. MN: PLA2R in 70 to 80% of primary; spontaneous remission about a third; KDIGO 2021 risk categories, especially
   the high-risk criteria (anti-PLA2R titre cut-off left out deliberately) and the very-high-risk regimen.
6. Prophylactic anticoagulation in MN at albumin below 2.5 g/dL with other risks (KDIGO 2021 uses 2.0 to 2.5 plus risk
   tools); MENTOR result.
7. India: Jha V et al, JASN 2007;18:1899 (PGIMER steroid-cyclophosphamide RCT); NELL1 MN with mercury skin creams
   (Kerala reports, Kidney Int Rep 2023 to 2024): confirm citations. NTEP TPT 2021 listing people on
   immunosuppression for testing.
8. AA amyloid in India mostly from TB: from Indian series, reviewer to confirm.
9. Anti-HBc-positive, HBsAg-negative before rituximab: prophylaxis or monitoring (AASLD/EASL; KDIGO 2021).
10. Diabetic kidney disease red flags (type 1 under 5 years; no retinopathy) per KDIGO 2022 diabetes in CKD.

## Reviewer (15 Dec 2026)

Fixed: child nephrotic albumin cut-off now below 3 g/dL (KDIGO 2021/IPNA, 30 g/L); steroid-dependent now "two
consecutive relapses" during taper or within 14 days; MN high-risk row now requires proteinuria not halved after 6
months with albumin below 2.5 or high titre (KDIGO 2021). Item 7: Jha V JASN 2007;18:1899-1904 confirmed; "Kerala"
removed (not supported); NELL1 mercury now cited: Amar Sultan DM, Clin Toxicol 2023;61:387-91 (skin creams) and
Srinivas BH, Indian J Nephrol 2024;34:482-86 (traditional medicines); "settles when the cream stops" softened. Item 8:
AA amyloid "mostly TB" softened to "often" (Dixit R, Lung India 2009;26:41-45: TB the commonest secondary cause in
India). HBV MN "common in Indian adults and children" softened to "exclude it". Items 1 to 6, 9, 10 consistent with
KDIGO 2021 GD, MENTOR and KDIGO 2022 diabetes in CKD.
