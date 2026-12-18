Covers ch. 241, 242, pages 1832-1858

# Media plan: non-invasive imaging and catheterisation (grouped note, topic 1 of 1, Harrison's 21e ch. 241 and 242)

Wave 3 grouped note. `topic.chapter` is 241 and `source.pages` stays within ch. 241 (1832 to 1858), as WAVE3 requires;
the catheterisation content comes from ch. 242. Only ch. 241 is in book.json. 1 picture, no video, no active lesson
(the CCS test-choice lesson already lives in "Chronic coronary syndromes: angina and choosing the test").

- `h-cvi-echo`: none placed. An apical four-chamber TTE still would orient MBBS readers but teaches little alone; a
  short echo loop would be the right medium later.
- `h-cvi-modal`: one picture after `b-cvi-lge`: short-axis CMR showing subepicardial lateral LGE in myocarditis, with
  T2 oedema that resolves. Teaches the "outside in" pattern the LGE table names. An infarct (subendocardial) LGE image
  beside it would make the contrast; none chosen within the time cap.
- `h-cvi-ccs`: none. A CCTA or CAC image would show a plaque but not teach the choice, which is the point here.
- `h-cvi-cath`: none. An angiogram with a pressure-wire trace could teach FFR later.

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
| --- | --- | --- | --- | --- |
| cmr-myocarditis-lge-subepicardial | https://pmc-oa-opendata.s3.amazonaws.com/PMC9539345.1/PED-64-0-g001.jpg | Cardiac MRI of vaccine-related myocarditis with late gadolinium enhancement over 19 weeks (Figure 1) | Cardiac MRI: Pediatr Int 2022;64(1):e15291, CC BY 4.0, via PMC | df9e90d5ca6f16b73e77a4a579f4afcdde7639597438af46eb93a305d75667bc |

Licence code in PMC9539345.1.json: CC BY. Size 709 x 633. Looked at by eye: grayscale MRI panels with yellow arrows
and labels only; no faces, no brand names. Article caption (Figure 1) matches: LGE arrows on short axis at 6 days, 6
weeks and 19 weeks; T2 high signal in posterior wall and apex only at first. New picture, sha256 not used by any other
note.

## Drafting notes (builder, 17 Dec 2026)

- Source: Harrison's 21e ch. 241 (non-invasive imaging) and ch. 242 (catheterisation and angiography). Original
  writing.
- Tuning: 4 sections, 24 blocks (20 non-heading, 5 of them question blocks), 5 questions (0, 2, 2, 1 per section),
  12 cards (3, 3, 3, 3), 1 picture, 0 lessons. Warm-up: `q-cvi-lge`, `q-cvi-ccta`.
- Cross-references by exact title: "Chronic coronary syndromes: angina and choosing the test"; "Lowering LDL and
  triglycerides: risk, targets and the drugs"; "Pulmonary hypertension: definition, groups and diagnosis";
  "Myocarditis: viral, giant cell, checkpoint inhibitor and Indian causes"; "Hypertrophic and restrictive hearts: HCM,
  mavacamten, amyloid and EMF"; "Thalassaemias, HbE and methaemoglobinaemia".
- ESC 2024 likelihood bands match `b-ihdd-likelihood-table` in ihd-ccs-diagnosis.json; CAC thresholds match
  lipid-treatment.json.

## Verify

1. ESC 2024 CCS: above 5 to 15% CAC may reclassify and CCTA if testing; above 15 to 50% CCTA preferred; above 50 to 85%
   functional imaging; above 85% ICA. Exercise ECG not recommended for diagnosis when imaging is available.
2. Bone tracer ATTR rule: Perugini grade 2-3 plus no monoclonal protein on serum and urine immunofixation and serum
   free light chains (Gillmore 2016; ASNC multisociety consensus 2021).
3. LGE patterns, including transmural extent over 50% predicting poor recovery and mid-wall septal LGE in DCM
   predicting arrhythmia.
4. Gadolinium: group II (macrocyclic) agents and NSF risk (ACR-NKF 2021 consensus); avoid group I below eGFR 30.
5. PRESERVE trial (NEJM 2018): no benefit of bicarbonate or N-acetylcysteine.
6. Radial vs femoral: MATRIX (Lancet 2015) and RIVAL; mortality benefit in ACS (meta-analyses).
7. Diagnostic cath major complication rate under 1%.
8. PH definition mPAP over 20 mmHg (ESC/ERS 2022).
9. CAC 0 defers statin except diabetes, smoking, family history of premature ASCVD (2018 AHA/ACC); 100 or more or 75th
   centile favours statin.
10. PM-JAY packages for coronary angiography and PTCA (HBP 2.0); NHM hemoglobinopathies guideline 2016 title.
11. Global longitudinal strain: relative fall over 15% from baseline suggests cardiotoxicity (ESC 2022 cardio-oncology);
    not stated as a number in the note.

## Review (reviewer agent, 17 Dec 2026)

1. Aligned with "Chronic coronary syndromes: angina and choosing the test" (`b-ihdd-likelihood-table`): above 5 to 15%
   a calcium score can reclassify, CCTA if testing; above 15 to 50% CCTA preferred; above 50 to 85% functional imaging;
   above 85% ICA (ESC 2024). Text, card `c-cvi-esc`, summary and `q-cvi-ccta` explanation changed to match.
2-9. Confirmed (Gillmore 2016 and 2021 multisociety amyloid imaging consensus; LGE patterns; ACR-NKF 2021 gadolinium;
   PRESERVE NEJM 2018; MATRIX Lancet 2015 lower all-cause mortality; FFR 0.80/iFR 0.89; mPAP over 20 mmHg ESC/ERS 2022;
   2018 AHA/ACC CAC 0/100/75th centile).
10. PM-JAY source updated to HBP 2022 (current package master, as in svt-approach). NHM 2016 haemoglobinopathies
   guideline title confirmed.
SPECT "misses" softened to "can miss" balanced three-vessel disease.
Picture looked at: LGE arrow persists at 19 weeks (article title: LGE persisting beyond the acute phase), so alt and
caption no longer say it fades; caption names the vaccine-related cause. Licence CC BY confirmed in PMC9539345.1.json;
sha256 matches the S3 file; 709 x 633; no faces or brands.
