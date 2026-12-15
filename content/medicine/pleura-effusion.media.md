# Media plan: pleural effusion (ch. 294, topic 1 of 2)

1 picture placed, no video, 1 active lesson (`b-eff-lesson`, the chapter's only one).

- `h-eff-find`: one picture, `b-eff-cxr-image` after `b-eff-signs`: PA film of a massive right effusion with
  mediastinal shift to the left (kind: scan). Teaches the meniscus and the shift away that the pearl after it contrasts
  with "white-out without shift". Wanted later: an ultrasound of an effusion with septations.
- `h-eff-light`: none. Light's criteria are a numbered list and the fluid tests a table.
- `h-eff-tb`: none placed. Wanted: pleural biopsy histology with caseating granuloma (CC BY), or thoracoscopy view of
  sago-grain nodules.
- `h-eff-other`: none placed; milky fluid in a tube would be the one candidate. Active lesson `b-eff-lesson` here: tap,
  classify by Light's, read ADA, treat, because reading a fluid report is a chain of decisions.

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
|---|---|---|---|---|
| pleura-massive-effusion-tb-cxr | https://pmc-oa-opendata.s3.amazonaws.com/PMC13664512.1/diagnostics-16-03249-g002.webp | Chest radiograph: massive right pleural effusion in tuberculosis (Figure 2) | X-ray: Diagnostics (Basel) 2026;16(19):3249, CC BY 4.0, via PMC | dda4bdbbc49f455226b61041475b2603502ae3032cc965c5d98ff410dd695581 |

1600 × 1176 px. Licence checked in the PMC open-data JSON: `license_code` "CC BY". Source caption: "Chest radiography
showing complete opacification of the lower two-thirds of the right hemithorax due to a massive right-sided pleural
effusion." The article is tuberculous cervical lymphadenitis with a massive effusion.

## Drafting notes (builder, 15 Dec 2026)

- Source: Harrison's 21e ch. 294; `source.pages` is the whole chapter, 2197 to 2199.
- Tuning: 4 sections, 32 blocks, 7 questions (1, 2, 3, 1), 15 cards (3, 4, 5, 3), 1 picture, 1 lesson (4 steps, 5 min).

## Verify

1. Light's criteria and the "about a quarter of transudates misclassified" figure; albumin gradient 1.2 g/dL; NT-proBNP
   about 1,500 pg/mL.
2. ADA cut-off 40 U/L and INDEX-TB 2016 wording on ADA in a high-burden setting; "steroids not routinely used".
3. BTS 2023: pH below 7.2 drain; ultrasound guidance for all fluid procedures; IPC vs talc by patient priority; IPC for
   non-expandable lung; 1.5 L per tap.
4. Cytology yield about 60%; second sample adds a little.
5. Chylothorax TG 110 mg/dL; pseudochylothorax cholesterol 200 mg/dL; haemothorax haematocrit half of blood.
6. 200 mL on PA and 50 mL on lateral film.

## Reviewer (15 Dec 2026)

- 1-6 consistent with Light's criteria literature and BTS 2023 pleural guideline (pH below 7.2 drain; ultrasound
  guidance; IPC or talc by patient choice; IPC for non-expandable lung). ADA 40 U/L matches tb-diagnosis.json and
  INDEX-TB. No changes.
