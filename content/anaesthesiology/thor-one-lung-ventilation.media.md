# Media plan: Chest surgery and one-lung ventilation (Morgan & Mikhail 7e, chapter 25)

- `h-tl-fit`: none. Cut-offs are a table.
- `h-tl-tube`: `b-tl-dltfig` (Bronchial end of a left-sided double-lumen tube); `b-tl-fobfig` (Bronchoscope views of the double-lumen tube at the carina); `b-tl-dltxfig` (Chest X-ray: left double-lumen tube in place).
- `h-tl-olv`: none. Falling saturation is an algorithm.
- `h-tl-danger`: `b-tl-massfig` (Anterior mediastinal mass narrowing the trachea: CT and bronchoscopy).

## Pictures to import

| Library id | File | Title | Credit | sha256 |
|---|---|---|---|---|
| double-lumen-tube-left-bronchial-tip | https://pmc-oa-opendata.s3.amazonaws.com/PMC11010390.1/12871_2024_2525_Fig1_HTML.jpg | Bronchial end of a left-sided double-lumen tube | Photo: BMC Anesthesiol 2024;24:142, CC BY 4.0, via PMC | 80b2b2328e28e1f44edb369c1ba01f2af2103e9a384cc3dc6f80512449d3ce24 |
| double-lumen-tube-carina-positions | https://pmc-oa-opendata.s3.amazonaws.com/PMC11104002.1/12871_2024_2567_Fig1_HTML.jpg | Bronchoscope views of the double-lumen tube at the carina | Photos: BMC Anesthesiol 2024;24:179, CC BY 4.0, via PMC | 49a25c22468b5e0d1a0a55695ecd94deeb66a401731030e3aa8e246d13a23f82 |
| double-lumen-tube-left-chest-xray | https://pmc-oa-opendata.s3.amazonaws.com/PMC11785421.1/cureus-0017-00000076756-i04.jpg | Chest X-ray: left double-lumen tube in place | X-ray: Cureus 2025;17(1):e76756, CC BY 4.0, via PMC | 56a66ff7cddd3e0d850841ed59fa6367fde2ee170b14a2f87814ef04dadda1b5 |
| anterior-mediastinal-mass-trachea-ct | https://pmc-oa-opendata.s3.amazonaws.com/PMC13549742.1/RCR2-14-e70756-g001.webp | Anterior mediastinal mass narrowing the trachea: CT and bronchoscopy | Images: Respirol Case Rep 2026;14(9):e70756, CC BY 4.0, via PMC | 21f54f40fdf0693b1ebe297f004120f7ca6dfc03ebc38828ddfc96d944b9086e |

## Drawings wanted

- One-lung ventilation on the side: blood and gas to the upper and lower lung, with shunt, gravity and hypoxic vasoconstriction as arrows. After `b-tl-phys`.
- Lung segments by lobe (3, 2, 5 and 5, 4) with a lobe removed. After `b-tl-ppo`.

## Coverage map

- Predicted lung function, exercise test, 2025 European view -> `h-tl-fit`
- Reasons to separate, tube or blocker, passing and checking -> `h-tl-tube`
- Physiology, settings, low saturation, closing, pain relief, pneumonectomy -> `h-tl-olv`
- Mediastinal mass, rigid scope and tracheal stenosis, fistula, haemoptysis, hydatid -> `h-tl-danger`
- Lung transplant, oesophagectomy, lung volume reduction -> left out: too long for this note
- Active lesson -> left out: the algorithm carries the decision
- Added 26 Dec 2026: segments by lobe, worked example -> `h-tl-fit`; passing the tube step by step, scope views -> `h-tl-tube`; going onto one lung, reasons for the order -> `h-tl-olv`; big bleeding into the airway -> `h-tl-danger`

## Verify

- Review, 26 Dec 2026 (second agent, not the writer), of the text before it was deepened.
- Checked by arithmetic: 60 x 14 / 19 = 44%; 160 cm woman 52 kg, 260 mL is 5 mL/kg.
- Confirmed: legacy cut-offs (stair climb 22 m, shuttle 400 m, VO2 20 and 10) and 2025 ERS and ESTS values (PMC13740760; agrees with the surgery note on chest surgery); malposition 25.3% tubes, 31.9% blockers (PMC13559257); sizes by sex and height (PMC13410308); 4 to 6 mL/kg, PEEP 5, plateau under 25 (PMC11900560); PROTHOR result (Lancet Respiratory Medicine 2026, abstract; PMC13358734); CPAP to the upper lung (PMC13559257); PROSPECT 2022 blocks (PMC13722546, PMC13559447); mass over 50% narrowing, femoral cannulation under local anaesthetic, rigid scope (PMC11059013); single tube in a flooded airway (PMC13655854).
- Corrected: "BTS and ACCP" and "ERS and ESTS: fitness for radical therapy" stood under airway questions; PEEP "5 to 10" now about 5; tube "moves in a third or more".
- Checked in sources, 26 Dec 2026:
  - Bronchial cuff 1 to 3 mL: confirmed. 2 mL (2026, PMC13654202); over 3 mL means the tube is too small (2026, PMC13871766).
  - Right upper lobe about 2 cm from the carina: confirmed. CT study, 2022, PMC9387006: 17.2 mm.
  - 29 cm at 170 cm: confirmed. Depth of placement of left double-lumen tubes, 1991, PMID 1952136; 1 cm for each 10 cm of height.
  - Shunt 20 to 30%: confirmed. Management of hypoxaemia (Stanford library): 20 to 25% at best; 27 to 33% in pooled trials (2021, PMC8579502).
  - Lowest saturation at 20 to 30 minutes: corrected. Slinger, one-lung ventilation chapter (mcgill.ca): lowest at 15 to 20 min. Change: now 15 to 20 minutes.
  - Carbon dioxide 60 mmHg, pH 7.2: confirmed. Guideline on ventilation for lobectomy, 2017, PMC5708473: 50 to 70 mmHg; pH 7.2 or more (OpenAnesthesia, permissive hypercapnia).
  - Opening the lung at 20 to 30 cmH2O: confirmed. Slinger chapter (mcgill.ca): pressure hold of 20 to 30 cmH2O.

## Deepened and illustrated, 26 Dec 2026 (writer)

- Quarter turn anticlockwise once the bronchial cuff is past the cords: confirmed, PMC7989477.
- Tube of size 8 or more in massive haemoptysis: confirmed, PMC11891843, PMC10332551.
- Scope positions A, B and C: from the legend of PMC11104002.
- Left main bronchus about 5 cm long: standard anatomy, UNCHECKED.
- Question `q-tl-bloodq` now teaches from the new block `b-tl-blood`; answer unchanged.

## Second review, 26 Dec 2026 (claude-opus-5-6, not the writer)

- Pictures: every file downloaded again, checksum, size and CC BY licence match, looked at beside its legend: kept.
- Predicted FEV1 redone: 52% and 44%; 260 mL is 5 mL/kg.
- Corrected: explanation of the "too far in" option in the double-lumen question; "gets worse if you turn up the pressure" removed (no basis).
- Added: what a French size is (a third of a millimetre).
- Moved: the double-lumen question now follows the film, not the picture that showed its answer.
- Confirmed again in the full text: 90 degrees anticlockwise after the bronchial cuff has passed the cords, PMC7989477; stylet out at the same point, PMC11010390.
- UNCHECKED, standard anatomy: left main bronchus about 5 cm.
