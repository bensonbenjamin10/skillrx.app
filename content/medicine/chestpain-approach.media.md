# Media plan: chestpain-approach (Harrison's 21e ch. 14, Chest Discomfort, topic 1 of 1)

One line per level-1 section. 1 picture placed. This topic holds the chapter's one active lesson (`b-cp-lesson`,
undifferentiated chest pain from triage to disposition).

- `h-cp-killers`: one picture, `b-cp-boerhaave-image` after `b-cp-boerhaave`: chest X-ray with neck subcutaneous
  emphysema and pneumomediastinum. Why: oesophageal rupture is the one killer with no note of its own, and the film is
  subtle; the other killers' pictures live in their own notes (STEMI ECG, dissection CT, pneumothorax film,
  pericarditis ECG), so they are not repeated here.
- `h-cp-story`: none. History and examination are words and a table of likelihood; a picture would be decorative.
- `h-cp-hour`: none. The ECG patterns are pictured in the STEMI and ECG notes; the HEART score is a table.
- `h-cp-next`: none. Algorithm block plus the active lesson carry it.

## Notes this topic points to (by title, not repeated)

STEMI (`stemi`), NSTE-ACS (`nste-acs`, holds the 0/1-hour cut-off table), chronic coronary syndromes
(`ihd-ccs-diagnosis`), aortic aneurysm and acute aortic syndromes (`aorta-aneurysm-dissection`, ADD-RS), DVT and PE
diagnosis (`vte-diagnosis`, Wells, PERC, YEARS), pneumothorax (`pleura-pneumothorax`), pericarditis
(`peri-acute-pericarditis`), tamponade (`peri-effusion-constriction`), reflux and spasm (`oesoph-gerd-oesophagitis`,
`oesoph-dysphagia-motility`), myocarditis (`cmp-myocarditis`).

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
|---|---|---|---|---|
| boerhaave-pneumomediastinum-cxr | https://pmc-oa-opendata.s3.amazonaws.com/PMC6959951.1/medi-99-e18765-g005.jpg | Chest X-ray: subcutaneous emphysema of the neck and pneumomediastinum in Boerhaave syndrome (Figure 5) | Chest X-ray: Medicine (Baltimore) 2020;99(2):e18765, CC BY 4.0, via PMC | 7ee66c46feed15b19e616f67bae2ca9d7d5567b40568e0210bf195040deec893 |

Licence: PMC6959951 `license_code` "CC BY" (S3 .json, read 17 Dec 2026). 800 x 809 px. Looked at: frontal chest film,
arrow and arrowhead from the authors; no face, no brand. A cropped marker "TAIC" at the top right edge (hospital or
film label, not a brand). Europe PMC returned 503; found through OpenAlex.

## Drafting notes (builder, 17 Dec 2026)

- Source: Harrison's 21e ch. 14 as in book.json; `source.pages` is the chapter's whole range 100 to 107. Own words; no
  page or figure references.
- Approach note only: disease detail (0/1-hour cut-offs, ADD-RS items, Wells and PERC, reperfusion) stays in the notes
  above. The 0/1-hour logic is stated without numbers and sends the reader to NSTE-ACS, so the two cannot disagree.
- Tuning: 8 questions (2 to 3 per section), 16 cards (3 to 5 per section), 1 picture, 1 lesson of 4
  steps and 6 minutes. Warm-up `q-cp-features`, `q-cp-heart`.

## Verify

1. AHA/ACC 2021: "atypical" to be dropped; cardiac / possibly cardiac / noncardiac wording; low-risk defined as 30-day
   death or MACE under 1%; HEART pathway, EDACS, ADAPT named as accepted pathways.
2. AHA/ACC 2021 testing: intermediate risk, no known CAD: CCTA preferred under 65 (wording "younger"), stress imaging
   alternative; low risk no routine testing.
3. HEART point definitions (risk factors 1 to 2 = 1 point incl. obesity; troponin 1 to 3 times = 1) and the band
   meanings (0 to 3, 4 to 6, 7 to 10).
4. Likelihood features: radiation to both arms / right arm raises most (Panju JAMA 1998; Fanaroff JAMA 2015); written
   qualitatively.
5. Mackler's triad present in only a minority; left lower oesophagus is the usual site.
6. ICMR Standard Treatment Workflows (2019) contain a chest pain / ACS workflow with ECG at first contact, aspirin and
   early referral: check the exact workflow name.
7. Older-assay repeat troponin "3 to 6 hours" for conventional or card assays.
8. TB as a leading cause of pericardial effusion in India (INDEX-TB 2016 cites this); Kerala ACS Registry findings
   written qualitatively.

## Review notes (reviewer agent, 17 Dec 2026)

Confirmed: (1) AHA/ACC 2021: drop "atypical"; cardiac / possibly cardiac / noncardiac; low risk = 30-day death or MACE under 1%; HEART pathway, EDACS, ADAPT accepted; serial ECG every 15 to 30 min. (2) Low risk no routine testing; intermediate, no known CAD: CCTA or stress imaging, CCTA favoured in younger patients. (3) HEART (Six, Neth Heart J 2008) points and bands; risk-factor cell now lists the factors (obesity is one of them, not an alternative). (4) Likelihood features (Panju 1998; Fanaroff 2015), qualitative. (5) Mackler's triad in a minority; left distal oesophagus. (7) Conventional assays 3 to 6 h. (8) Kerala ACS Registry (Mohanan EHJ 2013), CREATE (Xavier Lancet 2008), INDEX-TB 2016. ESC 2023: 0/1-h preferred, single very low value only if pain over 3 h, third sample at 3 h in the observe zone. ADD-RS 0 to 1 with D-dimer under 500 ng/mL (ADvISED).
Fixed: (6) ICMR STW wording softened to "cardiology Standard Treatment Workflows (STEMI, NSTEMI)" (icmr.gov.in STW cardiology PDFs; no workflow named "chest pain" found). Read-next cells now match note titles (DVT and PE; Pericardial effusion, tamponade and constriction).
Cross-references: all 11 slugs above exist. Picture: re-downloaded, sha256 matches, 800 x 809, licence CC BY (S3 JSON); looked at it: arrow at right neck base, arrowhead beside trachea; alt and caption accurate.
