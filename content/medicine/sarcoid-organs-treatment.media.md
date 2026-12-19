# Media plan: sarcoidosis, the heart and other organs, and treatment (ch. 367, topic 2 of 2)

Harrison's 21e, chapter 367; `source.pages` 2829 to 2836 (whole chapter). No block-level pages, figure numbers or
quotations. 1 picture placed, no video, no active lesson (the chapter's one lesson is in `sarcoid-diagnosis`).

- `h-sxt-organs`: none. Eye, nerve and calcium findings are best taught in text; uveitis photos found were
  low-resolution or showed faces.
- `h-sxt-heart`: one picture. `b-sxt-cs-image`, after `b-sxt-heart-ix`: one patient's ventricular flutter ECG,
  baseline AV block with RBBB and LAFB, CMR oedema and septal LGE, and matching FDG-PET uptake (kind scan). Teaches
  the conduction-disease-plus-septal-scar pattern and how CMR and PET complement each other.
- `h-sxt-who`: none. A decision about when to treat is a table.
- `h-sxt-drugs`: none. A drug ladder is a table; a photo of a drug would be decorative.

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
|---|---|---|---|---|
| cardiac-sarcoid-ecg-cmr-pet | https://pmc-oa-opendata.s3.amazonaws.com/PMC13627202.1/11886_2026_2417_Fig1_HTML.webp | Cardiac sarcoidosis: ECGs, cardiac MRI and FDG-PET in one patient (Figure 1) | Review: Curr Cardiol Rep 2026;28(1):101, CC BY 4.0, via PMC | b9404855684053b3435f1b5129afc244e400d280d673b5c7d55216f6674ae687 |

1599 × 700 px. Licence checked in the PMC open-data JSON: `license_code` "CC BY" (CC BY 4.0 in the XML). Not used by
another note (sha256 grep, 15 Dec 2026).

## Drafting notes (builder, 15 Dec 2026)

- Scope: eye, nerves, calcium, liver and other organs; cardiac sarcoidosis (HRS 2014 criteria, CMR and PET, ICD);
  ERS 2021 on who to treat and with what; advanced disease (PH, fibrosis, transplant, fatigue). Diagnosis and TB
  versus sarcoid are in `sarcoid-diagnosis`. Antifibrotics for progressive fibrosis are cross-referred to `ild-ipf`.
- Tuning: 4 sections, 35 blocks, 7 questions (2, 2, 1, 2), 17 cards (5, 5, 2, 5), 1 picture, no lesson. One heart
  card (FDG-PET preparation) folded into the CMR card to keep the section at 5.

## Verify

1. Neurosarcoidosis "5 to 10%"; clinical cardiac involvement "about 5%" vs "a quarter or more" on imaging/autopsy.
2. HRS 2014 clinical criteria as listed in `b-sxt-hrs` (LVEF below 40%, Mobitz II or third-degree block, PET, LGE,
   gallium, steroid-responsive cardiomyopathy or block).
3. ICD table: HRS 2014 and ESC 2022 classes (LVEF 35% or less; pacing indication favours ICD; LVEF above 35% with
   extensive LGE, syncope or inducible VT). The ESC 2022 LGE threshold was not stated; check if one is given.
4. "Unexplained high-grade AV block under 60": proportion with cardiac sarcoid ("a sizeable minority"; Finnish and
   Japanese series around 20 to 34%).
5. ERS 2021 (Baughman et al., Eur Respir J 2021;58:2004079): prednisolone about 20 mg for lung disease; methotrexate
   as first steroid-sparing drug; infliximab for persistent disease; hydroxychloroquine for skin and calcium.
   Duration "6 to 12 months" and taper target 5 to 10 mg are common practice, not stated thresholds.
6. Methotrexate 10 to 20 mg weekly, about 6 months to act. Etanercept ineffective.
7. India block: WHO Module 1 (2024) lists people starting anti-TNF treatment for systematic testing and TPT; NTEP
   TPT guideline 2021 wording.
8. Nintedanib for progressive fibrosing sarcoidosis (INBUILD included a small number); kept as "can be considered".

## Reviewer check (15 Dec 2026)

- Confirmed: HRS 2014 clinical criteria as listed; HRS 2014 ICD classes (I: sustained VT/arrest, LVEF 35% or less;
  IIa: pacing indication, unexplained syncope, inducible VT); ESC 2022 IIa ICD for LVEF above 35% with significant
  LGE after inflammation resolves (no numeric LGE threshold given). ERS 2021 (Baughman, ERJ 2021;58:2004079):
  steroids, then methotrexate, then infliximab for pulmonary and neuro disease; steroid for cardiac disease, with
  evidence too thin to recommend adding an immunosuppressant (text changed from "usually with methotrexate" to say
  so); fatigue: rehabilitation, methylphenidate/armodafinil trial. ERS gives no numeric dose ("low to medium");
  20 mg and the 6 to 12 month course stay as common practice. WHO Module 1 lists anti-TNF starters for LTBI testing.
- Fixed: neurosarcoidosis "always treat" vs table "beyond a mild isolated facial palsy" contradiction; both now say
  isolated facial palsy usually gets a short steroid course.
- Still uncertain: AV block under 60 proportion (left unquantified); nintedanib in sarcoid kept as "can be considered".
