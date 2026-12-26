# Media plan: The liver: cirrhosis, resection and transplant (Morgan & Mikhail 7e, chapters 33 and 34)

- `h-lv-phys`: none.
- `h-lv-cirr`: normal thromboelastography trace after `b-lv-clot`; varices after `b-lv-var`; ulcerated hernia with ascites after `b-lv-hernia`.
- `h-lv-surg`: none.
- `h-lv-txp`: none.

## Pictures to import

| Library id | File | Title | Credit | sha256 |
|---|---|---|---|---|
| thromboelastography-normal-trace | https://pmc-oa-opendata.s3.amazonaws.com/PMC11546942.1/jcm-13-06614-g001.jpg | Normal thromboelastography curve with its measurements (Figure 1) | Trace: J Clin Med 2024;13(21):6614, CC BY 4.0, via PMC | e62f637e41123a40d26350e40e7a92cb7ed1ae8e83c2bb16d61fcc6e3de82eec |
| cc-oesophageal-varices | https://pmc-oa-opendata.s3.amazonaws.com/PMC13834818.1/JPR3-9999-0-g001.webp | Endoscopy showing grade 2 varices in the lower third of the oesophagus (Figure 1) | Endoscopy: JPGN Rep 2026 (online ahead of print), doi 10.1002/jpr3.70315, CC BY 4.0, via PMC | b1e862c55776218725e076e85ebeecefd36f147b170ab9974cadcb6abaab4412 |
| umbilical-hernia-ulcerated-ascites | https://pmc-oa-opendata.s3.amazonaws.com/PMC10589406.1/PAMJ-45-159-g001.jpg | Ulcerated umbilical hernia with massive ascites in cirrhosis (Figure 1) | Photo: Pan Afr Med J 2023;45:159, CC BY 4.0, via PMC | 0c7053205bce485946e421f1f9994c1cae1366233777e009437cb9d8a9fb8b37 |

Every picture was looked at. `license_code` is "CC BY" for each in the PMC open-data JSON. No faces, hospital names or patient numbers.

## Drawings wanted

- Portal circulation with a blocked liver: portal vein, varices, navel veins, big spleen, ascites. After `b-lv-why`.
- Pressure, potassium and calcium through the three acts of a transplant, with the dip at reperfusion. After `b-lv-tx`.

## Coverage map

- Liver blood flow, liver tests, jaundice after surgery, acute hepatitis (chapter 33) -> `h-lv-phys`
- Child-Pugh, MELD, VOCAL-Penn, organ effects, clotting, conduct, pain relief, variceal bleed, hernia with ascites -> `h-lv-cirr`
- Resection, air embolism, blocked bile ducts -> `h-lv-surg`
- Transplant stages, reperfusion, portopulmonary hypertension, acute liver failure, India -> `h-lv-txp`
- Halothane hepatitis -> the inhalation anaesthetics note
- Ascites, infection of ascites and hepatorenal doses -> content/medicine/cirrhosis-complications.json
- Active lesson -> left out: the algorithm carries the decision
- Beginner pass, 26 Dec 2026. Added: why cirrhosis does what it does, bedside examination, the Child-Pugh points, how to read a thromboelastography trace.

## Verify

- Review, 26 Dec 2026 (second agent, not the writer).
- Confirmed: older mortality 10, 30 and 76 to 82% by Child-Pugh class, and MELD under about 12 acceptable (PMC7102012). ACG guideline 2025 (Am J Gastroenterol 120:1968): VOCAL-Penn preferred, transplant review at a 90-day risk of 15% or more, keyhole gall bladder surgery in A and B, INR not linked with bleeding, thrombopoietin drugs below 50,000, 2 weeks of feeding (ACG highlights sheet and Evidence-Based GI summary, read). VOCAL-Penn items (PMC7902392).
- Confirmed: no plasma for the INR, fibrinogen over 1.0 to 1.2 g/L in active bleeding (PMC13859002); albumin 6 to 8 g a litre, 8 g in the UK (PMC13050322, PMC13430399); paracetamol 2 g a day (PMC12403645); fentanyl or oxycodone preferred, no tramadol or regular morphine (PMC13135597).
- Confirmed: portopulmonary limits 35, 45 to 50 mmHg (PMC13742359, PMC13730752); postreperfusion syndrome (PMC12783009); venous pressure under 5 mmHg (PMC12876652); Pringle 15 and 5 minutes (PMC12612778); sodium 145 to 155 in acute liver failure (PMC12285479); vitamin K no faster than 1 mg a minute (US label); Baveno VIII exists, J Hepatol 2026;85:993; living donors 8 in 10 (content/surgery transplant note, NOTTO); causes of cirrhosis in India (PMC13671633).
- Agrees with the analgesics note: 3 g a day or less in liver disease, and 2 g in cirrhosis.
- Corrected: Baveno VII replaced by VIII; ISTH reference replaced by EASL 2022; airway tube for every variceal bleed (only if drowsy or vomiting blood); fibrinogen "over 1.5"; "potassium under 4 before unclamping" removed.
- Sources for the open facts, 26 Dec 2026:
  - Corrected: Go ahead when enzymes are under twice normal. University of Washington perioperative medicine sheet 2016 (go ahead without symptoms under 3 times normal; look further above it). Change: now two to three times normal.
  - Confirmed: Isoflurane and sevoflurane hardly change liver flow. PMC4558465, 2015 (less effect on liver blood flow than other volatile agents).
  - Confirmed: Tube in acute liver failure when he cannot be roused properly. Intensive care of severe acute liver failure 2015, PMC7121699 (grade III or IV, or GCS under 8).
- Beginner pass, 26 Dec 2026 (writer; reviewed, see below):
  - Confirmed: Child-Pugh points agree with content/medicine/cirrhosis.json (reviewed); albumin limits 2.8 and 3.5 (PMC13846682).
  - Confirmed: 69 of 106 cirrhotic patients with poor routine clotting tests (65.1%) had a normal trace (PMC11546942, 2024).
  - Hernia picture: man of 45 with cirrhosis, the hernia ruptured (PMC10589406).
  - Standard teaching, no source read: how to test for the flap; vitamin K needs bile.
  - `b-lv-childp` was a list and is now a table; `b-lv-tests` was a text. Ids kept.
- Review of the beginner pass, 26 Dec 2026 (third agent, not the writer). Every picture downloaded, sha256, size and licence checked, and looked at.
  - Child-Pugh points checked line by line. Varices alt text now says what is visible; the trace caption warns that normal ranges differ between test types (R of 12 to 26 minutes belongs to this test).
  - The risk question moved, because the algorithm right above gave its answer.
