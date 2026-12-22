# Media plan: brachyphys-radiobiology-protection (topic 3 of 3, chapter 21 Physics and Radiobiology of Brachytherapy, Perez & Brady 8e)

## Coverage map (chapter 21 sub-headings -> topic and section)

The whole-chapter map is in brachyphys-sources-dosimetry.media.md. Sub-headings taught here:

| Chapter sub-heading | Where it is taught |
|---|---|
| The radiobiology of brachytherapy (introduction) | `b-brb-why` |
| Biophysical modelling; the linear-quadratic model | `b-brb-g` (general LQ cross-referred to rb-five-rs-lq) |
| Cellular damage repair (G factor) | `b-brb-g`, `b-brb-bed` |
| Cell repopulation; redistribution and reoxygenation (LQR resensitisation) | `b-brb-withers` (LQR equation left out) |
| General utility of the LQ model (BED, EQD2, TCP, NTCP) | `b-brb-bed`, `b-brb-perm-pearl`; EQD2 summation cross-referred to rb-bed-eqd2 |
| Rationale for LDR (Withers isoeffect curves, α/β) | `b-brb-withers`, `b-brb-rate-table` |
| HDR intracavitary for cervical cancer (f factor, packing, five fractions) | `b-brb-hdr-problem`, `b-brb-cervix`, `b-brb-f-table` (our own worked numbers), `b-brb-cervix-trials`, India block |
| HDR interstitial for prostate cancer (α/β estimates, rectal α/β, 19 Gy single fraction) | `b-brb-prostate` |
| Permanent interstitial for prostate (effective treatment time, isotope choice, shrinkage, oedema) | `b-brb-teff`, `b-brb-isotope` |
| Biologic effects of non-uniform dose (EUD, EUBED, gEUD, TCP/NTCP cut-offs) | `b-brb-eud` |
| RBE of different sources (microdosimetry) | `b-brb-rbe` |
| Use of biophysical models (TG-267) | `b-brb-perm-pearl` |
| PDR (named in the chapter's terminology section, not developed) | `b-brb-pdr` from Brenner and Hall 1991 and practice |
| Radiation protection (the chapter refers it elsewhere: afterloading, low-energy release, shielding HVLs) | `h-brb-protect` from guidelines (AERB, NRC, ICRP 98, NCRP 155); QA and emergencies cross-referred to ph-hdr-safety |

## Media per section

No pictures placed.

- `h-brb-lq`: none. Wanted later: own plot of EQD2 vs dose rate for α/β 3 and 10.
- `h-brb-hdr`: none. The f-table carries the point. Wanted later: own redraw of the LDR/HDR early and late dose-response idea (not the book's figure).
- `h-brb-perm`: none. Wanted later: own decay curve marking the effective treatment time.
- `h-brb-protect`: none.

## Drafting notes (builder, 22 Dec 2026)

- Worked numbers computed by us: 60 Gy at 0.5 Gy/h, repair half-time 1.5 h, full G (μT = 55.5, G = 0.0354): BED10 72.8, EQD2 about 61 Gy; BED3 102.5, EQD2 about 61.5 Gy. f-table: EQD2(3) = n·d·(d+3)/5 for 7 Gy × 4 at 100/80/60/40%: 56.0, 38.5, 24.2, 13.0 Gy.
- Apron: 0.5 mm Pb = 0.2 HVL of Ir-192 (2.5 mm), transmission 0.87.
- Consistent with ph-hdr-safety (PDR 37 GBq, NRC 5 mSv release, AERB limits) and prostlr-brachytherapy (Morton single fraction).

## Verify

1. Repair half-time "about 0.5 to 1.5 h; 1.5 h usual planning assumption" (GEC-ESTRO/ABS worksheets use 1.5 h).
2. Brenner and Hall cervix analysis: HDR no worse than LDR when organ dose under about 0.75 of prescription with about five or more fractions; packing gives about 20% further reduction (chapter).
3. Patel FD et al., IJROBP 1994 (PGIMER): similar control and survival, fewer rectal complications with HDR; check patient number and exact design (randomised vs alternating allocation).
4. Cochrane review Wang X et al. 2010: no significant difference HDR vs LDR in cervix.
5. Prostate α/β: 1.5 (0.8-2.2) Brenner & Hall 1999; 1.2 (0.03-4.1) HDR boost; meta 1.3; pooled 1.4 (chapter); CHHiP 1.8 (Dearnaley 2016). Rectal late α/β 5.4 ± 1.5 and 4.8 (chapter).
6. Morton randomised phase II 19 Gy × 1 vs 13.5 Gy × 2 (as in prostlr-brachytherapy).
7. MDR experience: Newman G, Radiother Oncol 1996 (increased morbidity after introducing higher dose rate remote afterloading); confirm citation.
8. Effective treatment time example 145 Gy I-125 → 139 Gy effective (chapter).
9. Oedema: Pd-103 most affected, then Cs-131, I-125 least (chapter, Chen et al.); oedema half-life about 10 days (prostlr).
10. EUBED raised 20-70% by 100-130% of D99 (Ling, chapter); gEUD a parameter behaviour (Niemierko 1999).
11. RBE I-125 1.3-2.1 in vitro; microdosimetric about 2.1 (I-125) and 2.3 (Pd-103) vs Co-60 (Wuu, chapter); Cf-252 source production stopped 1997 (chapter).
12. Release: NRC 10 CFR 35.75 5 mSv; contact advice about 2 months for I-125 (common practice, not a single guideline number); ICRP 98 for cremation and surgery.
13. Indiana, Pennsylvania HDR incident, November 1992: source wire broke, patient died days later (NRC NUREG-1480).
14. AERB limits 20 mSv/y averaged over 5 years, 30 mSv max single year, public 1 mSv/y (as in ph-hdr-safety).
15. AAPM TG-267 report on biological models in brachytherapy: year and first author to confirm (chapter cites it as Chen et al.).

## Reviewer check (independent reviewer, 22 Dec 2026)

Chapter 21 radiobiology section re-read once (Drive copy deleted after reading). Note: the chapter does not cite Patel 1994, Newman 1996, PDR conditions or ICRP 98; these come from the builder and were checked against primary sources.

- Item 3, Patel FD et al. IJROBP 1994;28:335-341 (PGIMER): 482 patients (LDR 246, HDR 236), June 1986 to June 1989, allocated alternately (quasi-randomised); local control 79.7% LDR vs 75.8% HDR; 5-year survival by stage similar; overall rectal complications 19.9% LDR vs 6.4% HDR (significant), grade 3-4 2.4% vs 0.4% (not significant); bladder morbidity similar. India block and card now carry these figures.
- Item 7, Newman G. Radiother Oncol 1996;39:97-103, title "Increased morbidity following the introduction of remote afterloading, with increased dose rate, for cancer of the cervix". The abstract (dose rates) could not be read; the trap no longer calls the new machines "medium dose rate" and says only "higher dose rates".
- PDR: conditions from the literature (Brenner and Hall 1991; Fowler and Mount 1992; review PMC5104829): same total dose and overall time as LDR, average about 0.5 Gy/h, hourly pulses of about 0.4-1 Gy. The draft said larger pulse intervals matter "most if late-tissue repair is slow"; that was the wrong way round (the deficit grows with short repair half-times; Fowler and Van Limbergen 1997). Fixed.
- Item 12, ICRP 98 (ICRP summary page): cremation only after 12 months for I-125 (3 months for Pd-103) or with special measures; wallet card; warn surgeons. Added to `b-brb-seeds` and the card. Condom "first few ejaculations" kept without a number (ICRP summary gives none).
- Item 15, TG-267: Chen ZJ, Li XA, Brenner DJ et al. Med Phys 2024;51:3850-3923 (joint AAPM/GEC-ESTRO). Now named in `b-brb-perm-pearl`.
- Morton: chapter cites single-fraction 19 Gy data from Tharmalingam and the relapse pattern from Mendez; the randomised trial is Morton G et al. Radiother Oncol 2020 (19 Gy × 1 vs 13.5 Gy × 2), consistent with hdrclin-prostate-boost-salvage. Wording now "more biochemical failure", relapses mostly intraprostatic.
- Isotope trials: "Pd-103 or Cs-131" narrowed to the randomised I-125 vs Pd-103 comparison (Wallner).
- Lead apron: 0.25-0.5 mm Pb is 0.1-0.2 Ir-192 HVL, transmission 0.87-0.93: text now "about 5 to 15%".
- Arithmetic redone: LDR 60 Gy at 0.5 Gy/h (μ 0.462/h): BED10 73.0, EQD2 60.8; BED3 103.3, EQD2 62.0 ("about 61 Gy" both, fine). f-table 56.0/38.5/24.2/13.0 Gy correct. Seed initial rates added: 145 Gy/(1.443 × 59.4 d × 24 h) = 7.0 cGy/h; 125 Gy/(1.443 × 17.0 × 24) = 21.2 cGy/h.
