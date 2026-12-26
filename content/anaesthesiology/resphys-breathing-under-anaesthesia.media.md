# Media plan: Lungs under anaesthesia (Morgan & Mikhail 7e, chapter 23)

- `h-rp-vol`: `b-rp-volfig` (Spirometer trace with the lung volumes and capacities).
- `h-rp-hyp`: none. Causes are a table and low saturation an algorithm.
- `h-rp-carry`: `b-rp-curvefig` (Oxygen dissociation curve: adult and newborn blood).
- `h-rp-mech`: `b-rp-atelfig` (CT: collapse of the dependent lung after surgery).

## Pictures to import

| Library id | File | Title | Credit | sha256 |
|---|---|---|---|---|
| lung-volumes-spirogram | https://pmc-oa-opendata.s3.amazonaws.com/PMC8521879.1/fdgth-02-559483-g0001.jpg | Spirometer trace with the lung volumes and capacities | Diagram: Front Digit Health 2020;2:559483, CC BY 4.0, via PMC | 61cbb426a2d68214c3b978ee3d0e71f1d6bdc087e56527e1fe51081712e4118e |
| oxygen-dissociation-curve-shifts | https://pmc-oa-opendata.s3.amazonaws.com/PMC8145233.1/children-08-00361-g001.jpg | Oxygen dissociation curve: adult and newborn blood | Graph: Children (Basel) 2021;8(5):361, CC BY 4.0, via PMC | ca98267730a5db8c7cde9584f5d587a58ab3d21707095df7791cb37c8f8163e2 |
| atelectasis-postoperative-ct | https://pmc-oa-opendata.s3.amazonaws.com/PMC10408131.1/12871_2023_2226_Fig2_HTML.jpg | CT: collapse of the dependent lung after surgery | Scan: BMC Anesthesiol 2023;23:265, CC BY 4.0, via PMC | 67fca4755e30778cbe00bdfa90fb22f77969dccc68cacb8d114f5a334ae2c6f4 |

## Drawings wanted

- Lung volumes, wider and with full names: tidal wave, FRC shaded twice (standing, then lying and asleep), with the closing capacity line crossing it at 45 and 65 years. After `b-rp-cc`.
- Shunt and dead space side by side: one alveolus without gas, one without blood, with the two streams mixing at 87%. After `b-rp-pair`.

## Coverage map

- Volumes, FRC, closing capacity, preoxygenation, apnoea times -> `h-rp-vol`
- Five causes, gas equation, hypoxic vasoconstriction, gravity, dead space, shunt -> `h-rp-hyp`
- Oxygen content and curve, carbon dioxide, drive to breathe -> `h-rp-carry`
- Compliance, collapse, oxygen harm, lung protection, theatre positions -> `h-rp-mech`
- Oxygen delivery -> the heart physiology note; acid-base -> left out: a later chapter
- Active lesson -> left out: the algorithm carries the decision
- Added 26 Dec 2026: oxygen store worked in mL -> `h-rp-vol`; shunt as two streams, shunt against dead space, low saturation algorithm -> `h-rp-hyp`; oxygen delivery -> `h-rp-carry`; how to recruit, peak and plateau -> `h-rp-mech`

## Verify

- Review, 26 Dec 2026 (second agent, not the writer), of the text before it was deepened.
- Checked by arithmetic: alveolar oxygen 0.21 x 713 - 50 = 100 mmHg; question on the gap: 150 - 90 = 60, gap nil; predicted weight 150 cm woman 43 kg, 170 cm man 66 kg, 155 cm woman 48 kg; anaemia at 6 g/dL carries 40 to 46% of normal.
- Confirmed: 8 minutes in the healthy adult (litfl.com; agrees with the airway note); starting PEEP 5 and 6 to 8 mL/kg, PROVE Network 2019 (PMC13559257); tailored PEEP without gain, DESIGNATION (PMC13491605, PMC13063132); predicted weight formula (PMC6460685); 57% of women anaemic, NFHS-5 (PMC12742117).
- Corrected: "European Respiratory Society and ESAIC: lung protection in anaesthesia" could not be found and was removed; physiology questions no longer cite a ventilation guideline; "PEEP by driving pressure" softened.
- Checked in sources, 26 Dec 2026:
  - Apnoea time, child of 10 kg: corrected. Age and the onset of desaturation in apnoeic children, 1994, PMID 7954992: 160 s at 2 to 5 years, 97 s in infants. Change: row now: child of 2 to 5 years under 3 min, infant about 1.5 min (was 3 to 4 min).
  - Apnoea time, ill adult and very obese: confirmed. Benumof figures quoted in the trial protocol NCT03396094: just under 5 min; 2.5 to 3 min at 127 kg.
  - Closing capacity ages: confirmed. Part One LITFL, Volumes and capacities: 44 lying, 66 standing.
  - FRC fall of 15 to 20%: confirmed. Same page: about 20% with anaesthesia.
  - Collapse in nine of ten: confirmed. PEEP optimisation in obesity, 2026, PMC12975369: up to 90%.
  - Carbon dioxide rise 6, then 3 to 4 mmHg a minute: corrected. Stock 1989, PMID 2516732: 12 mmHg in the first minute, 3.4 a minute after; PMC6629420 quotes 1.6 to 1.73 kPa. The figure of 6 was not seen in any source. Change: 6 changed to 12 in the text and the card.
  - 0.1 MAC and the drive from low oxygen: confirmed. Volatile anaesthetic depression of the carotid body, 2014, PMC3997855.
  - PROBESE: confirmed. PMC13303039 (2026): high PEEP with recruitment did not cut lung complications.
- Second check, 26 Dec 2026: Apnoea times seen again (PMID 7954992: 160 and 97 seconds); child and infant are now two rows.

## Deepened and illustrated, 26 Dec 2026 (writer)

- Recruitment at 30 cmH2O for 30 seconds: confirmed, PMC12632041 (preset inflation on the anaesthesia machine, no marked fall in pressure).
- Mixing example (half the flow at 75%, half at 100% gives about 87%) and oxygen store (2 L at an alveolar fraction of 0.13 and 0.9): arithmetic.
- Oxygen use about 250 mL a minute, delivery about 1,000 mL a minute, infant use about twice the adult for each kg: standard physiology, not looked up.

## Second review, 26 Dec 2026 (claude-opus-5-6, not the writer)

- Pictures: every file downloaded again, checksum, size and CC BY licence match, looked at beside its legend: kept.
- Every calculation redone and right (oxygen store, alveolar oxygen, shunt mixture, oxygen content, tidal volumes).
- Corrected: Bohr needs mixed expired, not end-tidal, carbon dioxide; plateau shows lung and chest wall, not "the lung alone".
- Added: before recruiting, look for a large bulla; ask a senior if the right heart fails or the pressure in the head is raised (standard teaching, UNCHECKED).
- Moved: question on dead space no longer stands under the line that gave its answer.
- Confirmed again in the full text: held breath of 30 cmH2O for 30 seconds, PMC12632041.
