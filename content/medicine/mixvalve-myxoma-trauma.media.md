Covers ch. 268, 271, 272, pages 2005-2029

# Media plan: Multivalve disease, cardiac tumours and cardiac trauma (grouped note, Harrison's 21e ch. 268, 271 and 272)

Wave 3 grouped light note. `topic.chapter` 268; `source.pages` 2005 to 2007 (within ch. 268, as the validator
requires). Ch. 271 (Atrial Myxoma and Other Cardiac Tumors, 2025-2027) and ch. 272 (Cardiac Trauma, 2028-2029) are
covered in sections 2 and 3 and stay out of book.json. 1 picture, no video, no active lesson.

- `h-mvd-multi`: none. The point is how one lesion hides another; a table carries it better than an echo still.
- `h-mvd-tumour`: one echo (`b-mvd-myxoma-image`): left atrial myxoma falling through the mitral valve in diastole
  and back in systole. It teaches why the obstruction mimics mitral stenosis and varies with posture. The gross
  specimen (Figure 3) was not placed: it shows the tumour but teaches no bedside decision.
- `h-mvd-trauma`: none. Tamponade is in "Pericardial effusion, tamponade and constriction"; a FAST still adds little.

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
| --- | --- | --- | --- | --- |
| myxoma-la-echo-prolapse | https://pmc-oa-opendata.s3.amazonaws.com/PMC8088308.2/12872_2021_2036_Fig2_HTML.jpg | Left atrial myxoma prolapsing through the mitral valve in diastole, transthoracic echo (Figure 2) | Echo: BMC Cardiovasc Disord 2021;21:225, CC BY 4.0, via PMC | 5b27050616bfa1165002419956dae5110baa4070f875635c0b96804dc52ed7a4 |

Licence checked in PMC8088308.2.json on the S3 copy: `license_code` "CC BY". 1592 x 772 px. No face, no brand name.
Europe PMC returned 503; found through OpenAlex.

## Drafting notes (builder, 17 Dec 2026)

- Source: Harrison's 21e ch. 268 (2005-2007), 271 (2025-2027), 272 (2028-2029). Original writing; guidelines named only.
- Tuning: 3 sections, 22 blocks, 5 questions (2, 1, 2), 12 cards (5, 4, 3), 1 picture, 0 lessons.
  Warm-up: `q-mvd-myxoma`, `q-mvd-stab`.
- Cross-references by exact title: "Acute rheumatic fever: treatment and penicillin prophylaxis"; "Mitral stenosis:
  AF, anticoagulation, PTMC and pregnancy"; "Pericardial effusion, tamponade and constriction".

## Verify

1. ESC/EACTS 2021: tricuspid repair at left-sided surgery for severe TR (class I) and for mild or moderate TR with
   annular dilatation of 40 mm or more (or over 21 mm/m²) (class IIa). The note says "moderately leaking".
2. Moderate aortic stenosis replaced at the time of mitral or other cardiac surgery (ESC 2021 IIa).
3. PTMC contraindications: MR more than mild (ESC says moderate to severe), LA thrombus, severe calcification,
   severe concomitant aortic disease needing surgery.
4. Myxoma: about three quarters in the left atrium; women 30 to 60; IL-6 drives constitutional features.
5. Familial myxomas about 5 to 10%; Carney complex PRKAR1A; sporadic recurrence low (about 1 to 3%).
6. Metastases far commoner than primary cardiac tumours (often quoted 20 to 40 times); melanoma has the highest
   propensity to involve the heart.
7. Papillary fibroelastoma: commonest valve tumour, aortic most often; angiosarcoma the commonest primary malignant
   tumour in adults, right atrium.
8. EAST 2012: normal ECG plus normal troponin I rules out significant blunt cardiac injury.
9. Penetrating injury: right ventricle most often involved.
10. Commotio cordis vulnerable window: about 10 to 30 ms before the T-wave peak (note says "upstroke of the T wave").
11. India block: secondary prophylaxis continuing after valve surgery (Indian and WHF practice); sources are the IAP
    2008 consensus and WHA71.14.

## Review (reviewer agent, 17 Dec 2026)

Fixed:
- Guideline updated to ESC/EACTS 2025: concomitant tricuspid repair class I for severe TR, IIa for moderate TR, IIb for mild TR with annulus 40 mm or more (Rev Esp Cardiol 2025 summary; matches "Tricuspid regurgitation" note). Text, table row, question explanation, card and summary rewritten. q-mvd-tr key (B) unchanged.
- Moderate AS at other cardiac surgery softened to "often replaced" (2025 wording not seen).

Confirmed: 3 (PTMC: more than mild MR, LA thrombus; matches ms-management), 4-10, 11 (IAP 2008; WHA71.14, 2018).
Picture: viewed. Labels Diastole/Systole/LV match alt and caption. Licence CC BY (PMC8088308.2.json), sha256 matches, 1592 x 772, no face or brand.
