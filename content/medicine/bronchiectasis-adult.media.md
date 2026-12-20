# Media plan: bronchiectasis-adult (topic 1 of 1: bronchiectasis in adults)

One line per level-1 section: what media it has, or none and why (`docs/agents/content-media.md` §1). 2 pictures
placed, no video. This topic holds the chapter's one active lesson (`b-bx-lesson`, a post-TB patient taken from a
third empirical TB course to HRCT, work-up, long-term inhaled antibiotic and the pre-macrolide NTM check), closing
`h-bx-longterm`.

- `h-bx-causes`: none. Causes and distribution are a table and a list; a schematic of the vicious vortex would add
  little to the text and pearl. A post-TB upper-lobe bronchiectasis CT would suit `b-bx-india-tb` in a later pass.
- `h-bx-diagnosis`: two pictures.
  1. `b-bx-ct-image`, after `b-bx-hrct`: axial CT, bronchi wider than their arteries in both lower lobes (signet ring),
     arrows. Teaches the defining CT sign.
  2. `b-bx-pcd-image`, after `b-bx-pcd`: chest X-ray, dextrocardia with basal bronchiectatic markings in Kartagener
     syndrome (same patient as picture 1). Teaches the PCD clue on a film.
  An ABPA CT with high-attenuation mucus was searched for (Europe PMC) but no CC BY candidate was found within the
  time cap; candidate for a later pass after `b-bx-ham-pearl`.
- `h-bx-longterm`: none; the active lesson and the algorithm carry it. A photo of a PEP device would be decorative
  and likely show a brand.
- `h-bx-exacerbation`: none. A bronchial artery angiogram before and after embolisation would teach
  `b-bx-haemoptysis`; not searched within the cap.

## Pictures to import

| Library id | S3 file URL | Title | Credit | sha256 |
|---|---|---|---|---|
| bronchiectasis-signet-ring-ct | https://pmc-oa-opendata.s3.amazonaws.com/PMC12426798.1/cureus-0017-00000089960-i02.jpg | High-resolution CT showing the signet ring sign of bronchiectasis (Figure 2) | CT: Cureus 2025;17(8):e89960, CC BY 4.0, via PMC | 9d6f00a9817647d45d78b27e2c949e51472fd5abbd647199c90b435aefa4d0ac |
| kartagener-dextrocardia-cxr | https://pmc-oa-opendata.s3.amazonaws.com/PMC12426798.1/cureus-0017-00000089960-i01.jpg | Chest radiograph showing dextrocardia in Kartagener syndrome (Figure 1) | X-ray: Cureus 2025;17(8):e89960, CC BY 4.0, via PMC | c869eff262703dca4763dbbc29415fd0473d385e6bab196c9ade42dd463d45c4 |

Both from PMC12426798 (license_code "CC BY" in the S3 .json), 750 x 539 and 750 x 630 px, checked by eye: no faces,
no brand names. The CT is a phone photo of a monitor (slight glare), still clear at the arrows.

## Drafting notes (builder, 15 Dec 2026)

- Source: Harrison's 21e, chapter 290; `source.pages` is the whole chapter, 2173 to 2175. No block-level pages,
  figure numbers or quotations. Guidelines cited by name.
- One topic (3-page chapter). CF itself is not taught (its own chapter); NTM disease is named only as a cause and as
  the macrolide hazard.
- Tuning: 4 sections, 50 blocks (including one level-2 heading), 11 questions (2, 3, 3, 3), 20 cards (5, 5, 5, 5),
  2 pictures, 1 lesson (4 steps, 6 minutes). Warm-up: `q-bx-hrct`, `q-bx-longabx`.

## Verify

1. EMBARC-India (Dhar R, Lancet Glob Health 2019): over 2,000 adults; post-TB about a third (recalled as ~35%);
   patients about a decade younger than in Europe; Pseudomonas commonest organism. Check the figures and wording.
2. EMBARC Europe registry citation (Chalmers JD et al., Lancet Respir Med 2023) and that H. influenzae is the
   commonest organism there.
3. Minimum work-up: BTS 2019 (FBC, total IgE, Aspergillus-specific IgE or SPT, IgG/IgA/IgM, sputum culture including
   mycobacteria) versus the ERS 2017 bundle (differential count, immunoglobulins, ABPA tests). Spirometry listed as
   "everyone" from BTS quality standards; check.
4. ISHAM-AWG 2024 ABPA criteria (Agarwal R et al., Eur Respir J 2024): A. fumigatus-IgE 0.35 kUA/L and total IgE
   500 IU/mL essential; two of IgG, eosinophils 500/microlitre, CT; whether a lower IgE (150-500) is allowed with other
   features. Prednisolone "tapered over about four months" and itraconazole duration.
5. HRCT criteria (broncho-arterial ratio above 1, no tapering, airways within 1 cm of the costal pleura).
6. Long-term antibiotics: ERS 2017 threshold of 3 or more exacerbations a year; inhaled first for chronic
   Pseudomonas; macrolide doses (azithromycin 250 mg daily or 500 mg three times a week); "about half the exacerbations"
   across EMBRACE, BAT, BLESS (pooled rate ratio about 0.5 to 0.6?). Chronic infection definition (2 isolates 3 months
   apart in a year).
7. Brensocatib/ASPEN (Chalmers JD, NEJM 2025): exacerbation rate ratios about 0.79 (10 mg) and 0.81 (25 mg); FEV1
   benefit with 25 mg; adverse effects (hyperkeratosis, periodontal); FDA approval 12 August 2025 for age 12 and over.
   Whether an ERS or BTS guideline update in 2025 or 2026 now includes it (none confirmed at drafting).
8. rhDNase harm in non-CF bronchiectasis (O'Donnell, Chest 1998).
9. Exacerbation definition (Hill AT, Eur Respir J 2017): 3 of 6 symptoms, 48 hours, change in treatment.
10. Pseudomonas: about 3-fold mortality and about 7-fold admission (Finch S, Ann Am Thorac Soc 2015).
11. Eradication regimen: ciprofloxacin 750 mg twice daily 2 weeks; second line IV 2 weeks; 3 months inhaled after either.
12. Haemoptysis: massive haemoptysis volume range 100 to 600 mL a day; BAE first-line.
13. Lung transplant referral example (FEV1 below 30% with frequent admissions): wording from ERS/ISHLT referral
    criteria; check.
14. PCD: "about half have situs inversus"; nasal NO as screen (ERS 2017 PCD diagnostic guideline).

## Review (reviewer agent, 15 Dec 2026)

Confirmed, with sources:
- 1. EMBARC-India (Dhar R, Lancet Glob Health 2019;7(9):e1269-79, abstract via DOAJ): 2,195 patients; post-TB 35.5%;
  P. aeruginosa commonest (13.7%); median age 56, younger; more severe disease.
- 2. Corrected. EMBARC Europe (Chalmers JD, Lancet Respir Med 2023;11:637-49): 16,963 patients, median age 67;
  P. aeruginosa 25.1% vs H. influenzae 23.6% overall; H. influenzae leads in northern and western Europe only. Text and
  organism table changed.
- 4. ISHAM-AWG 2024 (Agarwal R, Eur Respir J 2024;63:2400061): essential sIgE >=0.35 kUA/L and total IgE >=500 IU/mL
  (lower IgE accepted if all else met, now stated); two of IgG, eosinophils >=500/microlitre, CT; prednisolone
  0.5 mg/kg for 2-4 weeks tapered over about 4 months, or itraconazole 4 months; HAM pathognomonic.
- 6/11. Corrected. ERS 2025 update (Chalmers JD et al., Eur Respir J 2025;66(6):2501126) supersedes ERS 2017: long-term
  macrolide (strong) and inhaled antibiotic for chronic Pseudomonas (strong) are for patients at high risk, defined as
  2 or more exacerbations a year, or 1 severe (admission or IV antibiotics), or 1 plus severe daily symptoms; macrolide
  and inhaled antibiotic are both first line in chronic Pseudomonas. Long-term section, algorithm, lesson step 3,
  q-bx-clearance, q-bx-longabx (option C replaced), card and key point updated. Eradication: conditional, no fixed
  regimen in 2025; the 2017 regimen kept and labelled ERS 2017. 14 days kept as standard; ICS and rhDNase conditional
  against; airway clearance strong. Macrolide pooled effect about half (Chalmers IPD meta-analysis, rate ratio ~0.5).
- 7. Corrected. ASPEN (NEJM 2025): rate ratios 0.79 (10 mg), 0.81 (25 mg); FEV1 decline 24 vs 62 mL with 25 mg;
  hyperkeratosis more common; 1,680 adults plus 41 adolescents (adolescent entry wording removed). FDA approval
  12 Aug 2025, age 12 and over. CHMP positive opinion 16 Oct 2025 (12 and over, 2 or more exacerbations). ERS 2025
  made no recommendation (not approved when written); now stated.
- 9, 10, 8: Hill 2017 definition, Finch 2015 (OR death ~2.95, admission ~6.6), O'Donnell 1998 confirmed from
  knowledge of the primary papers.
- 12. Corrected: massive haemoptysis volume cut-offs in use range 100 to 1,000 mL a day.
- Work-up table: mycobacterial culture "at each exacerbation" removed (bacterial culture only).

Still uncertain: whether BTS has published an update after 2019 (none found); ISHLT transplant-referral wording (kept
as an example); exact itraconazole adverse-effect wording not added.
