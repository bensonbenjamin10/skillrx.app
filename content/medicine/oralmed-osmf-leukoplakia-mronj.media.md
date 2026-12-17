# Media plan: the mouth in medicine (topic 1 of 1, Harrison's 21e ch. 36)

Wave 3 light note. One line per level-1 section: the media it carries, or none and why. 1 picture, no video, no
active lesson.

- `h-orl-pmd`: none placed. An intraoral photo of submucous fibrosis (blanching and bands) would teach; none with a
  CC BY licence and a clear view was found within the time cap. Leukoplakia is already pictured in "Head and neck
  cancer: oral cancer in India, HPV and the nasopharynx", and tobacco pouch keratosis in "Tobacco and nicotine
  dependence: bidi, smokeless tobacco and how to help a patient quit".
- `h-orl-ulcer`: none. Ulcers are told apart by pattern and time course; thrush is described in words and covered in "Candidiasis: mucosal disease, candidaemia and C. auris".
- `h-orl-systemic`: none. Ten signs in one table; a single photo would teach one row.
- `h-orl-mronj`: `b-orl-mronj-image`, intraoral photos of bare necrotic bone in unhealed extraction sockets, placed
  after `b-orl-mronj`. It shows the defining sign: exposed jaw bone.

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
|---|---|---|---|---|
| mronj-exposed-bone-extraction | https://pmc-oa-opendata.s3.amazonaws.com/PMC13732105.1/CCR3-14-e73659-g002.webp | Exposed necrotic bone at maxillary and mandibular extraction sites in MRONJ (Figure 2) | Case photographs: Clin Case Rep 2026;14(11):e73659, CC BY 4.0, via PMC | 52f9c3f4900debdd790ee74dd63d861378ac0af3b74fdc68d7393ba5b1423f64 |

Licence checked in PMC13732105.1.json: `license_code` "CC BY". 1064 x 428 px. Mouth and lips only; no
identifiable face, no brand names.

## Drafting notes (builder, 17 Dec 2026)

- Source: Harrison's 21e ch. 36, pages 256 to 262. Original writing; guidelines named only.
- Tuning: 4 sections, 24 blocks, 5 questions (1, 2, 1, 1), 12 cards (6, 2, 2, 2). Warm-up: `q-orl-osmf`,
  `q-orl-ulcer`.
- Cross-referred by exact title: "Head and neck cancer: oral cancer in India, HPV and the nasopharynx", "Tobacco
  and nicotine dependence: bidi, smokeless tobacco and how to help a patient quit", "Behçet syndrome: ulcers, eyes,
  veins and treatment by organ", "Opportunistic infections and cancers in HIV", "Osteoporosis: drugs, drug
  holidays and glucocorticoid bone loss".

## Verify

1. OSMF malignant transformation "roughly 4 to 8%" (meta-analyses give about 4 to 6%; Murthy 2022 pooled about
   6%). Arecoline and copper as drivers.
2. OSMF treatments: intralesional steroid with hyaluronidase, pentoxifylline, lycopene: modest, low-quality evidence.
3. Erythroplakia: highest transformation risk (dysplasia or carcinoma in a large share at biopsy).
4. GATS-2 2016-17: smokeless tobacco use 21.4% of adults.
5. Gutka bans from 2012 under FSS Regulations 2011, regulation 2.3.4; twin-pack sales.
6. NCD programme: oral visual examination for 30 and over (Operational guidelines 2016; now NP-NCD).
7. Sankaranarayanan R et al. Lancet 2005;365:1927-33: oral cancer mortality reduction in tobacco and/or alcohol
   users in the Trivandrum cluster RCT.
8. Oral cancer the commonest cancer in Indian men (GLOBOCAN 2020/2022: lip and oral cavity first in men).
9. Fluoride limit 1.5 mg/L (BIS IS 10500:2012 permissible limit in absence of alternative; acceptable 1.0 mg/L);
   NPPCF revised guidelines year (2014?) and affected states.
10. MRONJ (AAOMS 2022): exposed bone over 8 weeks; incidence with osteoporosis doses about 0.02 to 0.05%
    (bisphosphonates) and below 0.3% (denosumab); cancer doses about 1 to 5% (zoledronic acid under 5%, denosumab
    under 7%). Note states 1 in 10,000 to 1 in 1,000 patient-years for osteoporosis: confirm.
11. AAOMS 2022: drug holiday before extraction in osteoporosis patients not routinely supported; dental clearance
    before cancer-dose therapy.
12. Fluconazole 7 to 14 days for moderate to severe oropharyngeal candidiasis (IDSA 2016).

## Review (reviewer agent, 17 Dec 2026)

Validate tuning note fixed: `h-orl-pmd` had 6 cards; `c-orl-wipe` now sources from `b-orl-candida` (pmd 5, ulcers 3).

Picture checked: re-downloaded, sha256 and 1064 x 428 match; PMC13732105.1.json licence "CC BY" (Clin Case Rep 2026, MRONJ after high-dose denosumab in Paget disease). Lips and stubble only, no face. Alt corrected: panel B shows an extraction gap between two lower teeth, not "behind the molars".

Confirmed, with sources:
- Item 1: Murthy V et al. J Clin Med 2022;11:1793, pooled OSMF transformation 6% (16 cohorts); Kujan 2021 gives 4%. Note changed from "4 to 8%" to "about 4 to 6%".
- Item 10, 11: AAOMS 2022 position paper (Ruggiero et al., J Oral Maxillofac Surg 2022): definition includes no metastatic disease to the jaws (added to block and card); osteoporosis risk 0.02 to 0.05% bisphosphonates, 0.04 to 0.3% denosumab (the note's "per patient-year" figures replaced); cancer doses generally under 5% (zoledronate), 0 to 6.9% (denosumab). Drug holidays: no consensus, special concern about stopping denosumab (rebound vertebral fractures); trap reworded to "do not routinely stop".
- Item 5: gutka bans from 2012 under FSS regulation 2.3.4 (MP first, April 2012); twin packs and later court rulings (BMJ 2012 feature; tobaccocontrollaws.org).
- Item 4: GATS-2 smokeless tobacco 21.4%. Item 12: IDSA 2016 fluconazole 7 to 14 days.

Fixed: fluorosis programme source no longer cites an unconfirmed 2014 revision year.

Still uncertain: items 6, 7, 8, 9 kept as written (widely cited; not re-checked line by line).
