# Media plan: leuk-tbi-tmli (topic 3 of 3, chapter 87 Leukemia, Perez & Brady 8e)

The chapter's Coverage map is in leuk-cns-all.media.md. The 8e leukaemia chapter does not teach TBI (it refers to the
transplant chapter); this topic was added at the content head's request and is written from ILROG 2018, the FORUM trial,
the ACR-ASTRO practice parameter and the City of Hope TMI/TMLI literature. Its source.pages stay the chapter 87 range.

## Media by section
- `h-lt-role`: none. Tables carry it.
- `h-lt-technique`: none placed. Wanted later: a CC BY photo of an extended-SSD TBI setup with lung blocks and a beam spoiler (no face).
- `h-lt-boosts`: none.
- `h-lt-tmi`: 1 picture (TMI vs TBI organ doses and lung DVH). The TMI/TMLI target-volume figure (Fig 2, 625 x 406) was removed in review: its long side is under the 640 px rule. Wanted later: a larger CC BY coronal TMLI dose wash.

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
| --- | --- | --- | --- | --- |
| tmi-vs-tbi-organ-dose | https://pmc-oa-opendata.s3.amazonaws.com/PMC9574324.1/fonc-12-1003908-g001.jpg | Organ doses and lung DVH for TMI versus TBI in one patient (Figure 1) | Figure: Front Oncol 2022;12:1003908, CC BY 4.0, via PMC | 293d3f682b3359b445ae64e74639fa8858c41f11de99c2b93443a6b142e73af3 |

Licence checked from the PMC S3 .json (license_code "CC BY"), 22 Dec 2026. Size 678 x 289 (long side over 640). Note: the source caption for Figure 1 says "TLI 20 Gy" but the figure legend reads "TMI 20 Gy"; our caption follows the figure. Reviewer (22 Dec 2026) downloaded and looked at the figure: real, matches caption, no faces or brands; sha256 re-checked. Lung DVH long description corrected to what the curves show.

## Verify
1. FORUM (Peters JCO 2021;39:295-307): 417 randomised, age 4-21 at HSCT; TBI 12 Gy/6 with lungs 10 Gy plus etoposide 60 mg/kg vs Flu/thiotepa/Bu or Treo; 2-year OS 0.91 vs 0.75, EFS 0.86 vs 0.58, CIR 0.12 vs 0.33, TRM 0.02 vs 0.09 (checked against PMC8078415, 22 Dec 2026).
2. ILROG TBI guidelines: Wong JYC, Filippi AR, Dabaja BS, Yahalom J, Specht L. IJROBP 2018;101(3):521-529 (citation checked). The full text was not read: the midplane-umbilicus prescription, plus or minus 10% uniformity, dose-rate statement and lung-dose figures are from general practice and the 2023 BJR review of conformal TBI protocols (Misson-Yates, PMC10078861: MLD constraints 7 to 12.5 Gy, paediatric MLD under 8 Gy, kidney under 10 Gy). Check against ILROG text.
3. Dose rate: "5 to 15 cGy/min" for classic extended-SSD TBI and "about 10 to 15 cGy/min" cap are approximate teaching values.
4. Thomas ED et al. 1982 Seattle randomised 12 Gy/6 vs 10 Gy single in AML: survival better with fractionation (from memory; verify the journal and the size of the effect).
5. Adult ALL registry data favouring TBI-based MAC, and AML Bu vs TBI equivalence: stated without numbers; verify against CIBMTR/EBMT analyses.
6. Seattle NMA (fludarabine + 2 Gy) and Baltimore haplo (Flu/Cy/TBI 2 Gy + PTCy, Luznik 2008).
7. City of Hope TMLI: phase I 51 patients, 1-year OS 55.5%, NRM 8.1% at 1 year; phase II 20 Gy 2-year OS 48%; organs at 20% to 70% of target (Wong, Front Oncol 2022, PMC9574324, checked). Phase I primary publication (Stein et al.) not cited by journal here.
8. India: Batra, Indian J Hematol Blood Transfus 2021 (Cancer Institute WIA, 16/21 TBI, Flu/TBI 12 Gy); Chilukuri, Radiat Oncol J 2020 (tomotherapy TMLI 12 Gy, 5 adults, about 9.25 h in-room); the article does not state the centre on the page read, attribution to Apollo Proton Cancer Centre is from the first-TMI press report (April 2019). Verify affiliation.
9. Second solid tumours after allogeneic transplant in 3,182 children: 25 vs about 1 expected (8e chapter).

## Review (independent reviewer, 22 Dec 2026)
Chapter 87 read once from Drive (copy deleted). Every block, question and card checked; fixes made in place.
1. FORUM: confirmed (PMC8078415): 12 Gy in 6 fractions over 3 days, lungs shielded to 10 Gy, etoposide 60 mg/kg; 2-year OS 0.91 vs 0.75, EFS 0.86 vs 0.58, CIR 0.12 vs 0.33, TRM 0.02 vs 0.09; randomisation stopped 2019 once chemotherapy was inferior; authors recommend TBI plus etoposide over age 4. (Abstract says 417 randomised; the results section analyses 413.)
2. ILROG 2018 full text read (Wong et al., IJROBP 2018;101:521-529): dose prescribed to midplane (umbilicus is a measuring point); in vivo aim uniform within 5%; extended distance cuts dose rate to about 10% of standard; no cGy/min figure; newer techniques >4 Gy/min and TMI may add organ toxicity; most centres keep median lung dose 8-10 Gy with 50% transmission blocks; electron chest-wall fields; pneumonitis about 50% after single 8-10 Gy (half fatal) vs about 25% fractionated; cataract 30-40% after fractionated high-dose TBI; 4 Gy testicular electron boost "at many centers". The draft's claim that ILROG "asks centres to state and keep a consistent dose rate" was not in ILROG and was removed.
3. ESTRO-ACROP and SIOPE paediatric TBI recommendations (Radiother Oncol 2022;173:119-133) added: mean lung <8 Gy, mean kidney <=10 Gy, lens <12 Gy (all "consider"), dose rates 6-15 cGy/min common, recommendations apply to fTBI at >=6 cGy/min, prescription point example midplane at umbilicus, testicular boost for very high risk only.
4. Plus or minus 10% uniformity attributed to AAPM Report 17 (TG-29), from standard teaching; not re-read here.
5. Thomas 1982: Thomas ED et al. IJROBP 1982;8:817-821; 53 AML CR1 randomised 10 Gy single vs 6 x 2 Gy daily after Cy; Deeg BMT 1986;1:151-157 update: 5-year survival 54% vs 33% (P = .04), more VOD and pneumonitis with single dose. Text corrected from "12 Gy in 6 fractions" to "2 Gy daily for 6 days".
6. City of Hope: Stein BBMT 2017;23:618-624 confirmed (51 patients, 12-20 Gy, 1.5-2 Gy BID, Cy/VP16, no DLT at 20 Gy, 1-year OS 55.5%, NRM 3.9% d100 and 8.1% 1 year). Wong Front Oncol 2022: first 57 patients at 20 Gy, 2-year OS 48%, 1-year NRM 6%; TMLI 12 Gy + Flu/Mel pilot 61 patients median age 55 (so "older patients" reworded to "not fit for full myeloablation"); haplo TMLI phase I 31 patients; organ median doses 20-70% of target in early plans; TMLI dose rate 130-180 cGy/min; no randomised trial vs TBI.
7. Chilukuri: affiliation confirmed from the article PDF: Department of Radiation Oncology, Apollo Proton Cancer Centre, Chennai. 5 adults, 12 Gy as 2 Gy BID x 3 days, in-room 9.25 h, staff hours about 64 (abstract and table differ slightly). The "first TMI in India" claim is the centre's own press release (May 2019), cited as such; "April 2019" removed.
8. Not verified, left as general statements: adult ALL registry data favouring TBI, AML Bu vs TBI equivalence (no numbers given), Luznik 2008 haplo regimen.
