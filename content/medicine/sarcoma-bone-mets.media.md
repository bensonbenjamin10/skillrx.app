# Media plan: sarcomas and bone metastases (topic 1 of 1, Harrison's 21e ch. 91)

Wave 3 light note. One line per level-1 section: the media it carries, or none and why. 1 picture, no video, no
active lesson (the decisions here are single steps, taught by questions).

- `h-sarc-soft`: none. A photograph of a thigh lump does not show depth or grade; the teaching is the red-flag rule.
- `h-sarc-bone`: `b-bone-xray`, osteosarcoma radiographs showing a Codman triangle and a sunburst reaction. The
  periosteal patterns are the plain-film signs examiners ask for and are hard to picture from words.
- `h-sarc-mets`: none. The lytic and blastic patterns are taught by the table; a single film adds little.
- `h-sarc-sre`: none. Drug choice and radiotherapy dose are tables and rules.

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
| --- | --- | --- | --- | --- |
| osteosarcoma-codman-sunburst-xray | https://pmc-oa-opendata.s3.amazonaws.com/PMC11477067.1/jcm-13-05710-g001.jpg | Osteosarcoma radiographs: Codman triangle and sunburst periosteal reaction (Figure 1) | Radiographs: J Clin Med 2024;13(19):5710, CC BY 4.0, via PMC | 24bb13c41126c2751b06eb2a53559a626f238a28b13e80d329740c1c092e502f |

Licence checked in the S3 JSON: `license_code` "CC BY". 772 x 317 px; no faces, no brand names.

## Drafting notes (builder, 17 Dec 2026)

- Source: Harrison's 21e ch. 91, pages 712 to 715. Original writing; guidelines named only.
- Tuning: 4 sections, 27 blocks (23 non-heading), 5 questions (1, 1, 1, 2), 11 cards (4, 2, 2, 3), 1 picture,
  0 lessons. Warm-up: `q-sarc-lump`, `q-bmet-zol`.
- Cross-references by title: cord compression in "Oncologic emergencies: SVC obstruction, cord compression and
  tamponade"; hypercalcaemia in "Paraneoplastic syndromes: hormones, blood and the neurological picture"; work-up of
  an unknown primary in "Carcinoma of unknown primary: find the treatable subsets"; myeloma bone disease in the
  myeloma notes.

## Verify

1. Sarcoma about 1% of adult cancers; over 50 (WHO lists more than 70) subtypes.
2. Red flags: over 5 cm, deep to fascia, growing (ESMO 2021 and UK referral rules).
3. Radiotherapy indication: high-grade, deep, over 5 cm limb sarcoma (ESMO 2021).
4. Doxorubicin first line for metastatic soft tissue sarcoma; ifosfamide combination.
5. Osteosarcoma age 10 to 25 and MAP regimen; Ewing 5 to 20; chondrosarcoma 40 to 70.
6. Zoledronic acid 4 mg every 12 weeks non-inferior to every 4 weeks (CALGB 70604, OPTIMIZE-2, ZOOM); avoid below
   CrCl 30 mL/min.
7. Denosumab 120 mg every 4 weeks; slightly longer time to first SRE than zoledronate in breast and prostate cancer;
   rebound vertebral fractures after stopping (mainly described at the osteoporosis dose).
8. Single 8 Gy fraction equal pain relief to multiple fractions, higher retreatment (ASTRO 2024).
9. India block: Tata Memorial Centre EBM guideline volume on bone and soft tissue tumours exists under that name;
   ICMR consensus document on soft tissue sarcoma exists; zoledronic acid in NLEM 2022; Indian denosumab biosimilars
   on the market. Bonesetter delay is widely reported but cited without a single study.

## Review (reviewer agent, 17 Dec 2026)

- Picture checked: sha256 matches S3 file, 772 x 317 (long side over 640), licence JSON "CC BY". Source caption:
  A proximal tibia, Codman triangle (arrows); B distal femur, sunburst (dotted arrow); matches alt and caption.
  Caption's last sentence reworded (aggressive periosteal reaction: tumour outgrows the periosteum).
- Trimmed 27 to 25 blocks: SRE definition folded into the radiotherapy/surgery list; ONJ pearl folded into the
  bone-modifying agent table (new "Before and during" row); cards and q-bmet-zol re-pointed. b-bmet-labs kept so
  q-bmet-scan does not sit under the block it teaches.
- Confirmed: CALGB 70604, OPTIMIZE-2, ZOOM; zoledronate not below CrCl 30; denosumab 120 mg every 4 weeks, SRE delay
  vs zoledronate (Stopeck 2010, Fizazi 2011), rebound fractures; single 8 Gy (ASTRO 2024 update); ESMO 2021 sarcoma
  guidelines; MAP; t(11;22), t(X;18), PAX3/7-FOXO1.
- Accepted as stated: Verify 9 (Tata Memorial and ICMR document names, Indian biosimilars, bonesetter delay).
