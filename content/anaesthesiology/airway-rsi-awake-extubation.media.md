# Media plan: Emergency airway: rapid sequence, awake intubation and safe extubation (Morgan & Mikhail 7e, chapter 19, note 2)

- `h-ax-rsi`: none: the sequence is a list and the relaxants a table.
- `h-ax-awake`: vocal cords through the flexible scope (`b-ax-scopepic`).
- `h-ax-asp`: chest X-rays of aspiration, day 1 and day 7 (`b-ax-asppic`).
- `h-ax-ext`: chest X-rays of negative-pressure oedema and 48 hours later (`b-ax-npopic`). The decision is an algorithm.

## Pictures to import

| Library id | File | Title | Credit | sha256 |
|---|---|---|---|---|
| awake-scope-glottis-view | https://pmc-oa-opendata.s3.amazonaws.com/PMC13816498.1/cureus-0018-00000118839-i03.webp | The vocal cords seen with a flexible scope in an awake patient | Endoscopy: Cureus 2026;18(10):e118839, CC BY 4.0, via PMC | 4e4580c452fc134ae05f5036f9612597c32e3619a3f7b9f6e4a7248624d19a0e |
| aspiration-pneumonitis-xray-day1-day7 | https://pmc-oa-opendata.s3.amazonaws.com/PMC12928926.1/medi-105-e47816-g001.jpg | X-rays: aspiration pneumonitis on day 1 and day 7 | X-rays: Medicine (Baltimore) 2026;105(8):e47816, CC BY 4.0, via PMC | 56cd8fdd3e1dc47e41d3bebdc2fba05ebd38a10bb2addea9f821cb0a020ece63 |
| negative-pressure-oedema-before-after-xray | https://pmc-oa-opendata.s3.amazonaws.com/PMC11867986.1/40981_2025_777_Fig1_HTML.jpg | X-rays: negative-pressure pulmonary oedema and 48 hours later | X-rays: JA Clin Rep 2025;11:13, CC BY 4.0, via PMC | 412a602f6973745477347fe38052bfa2945c1302f437fbcb8d825272ae1c50f3 |

## Drawings wanted

- Cricoid pressure: thumb and first finger on the cricoid ring, side section with trachea, cricoid, oesophagus and spine. After `b-ax-cricoid`.

## Coverage map

- Rapid and modified rapid sequence, preoxygenation, cricoid pressure, relaxant and hypnotic choice, physiologically difficult airway -> `h-ax-rsi`
- Awake intubation: indications, topical lignocaine, sedation, two-point check, failure -> `h-ax-awake`
- Pulmonary aspiration -> `h-ax-asp`
- Extubation: readiness, risk, cuff leak, exchange catheter, thyroid haematoma, laryngospasm, negative-pressure oedema -> `h-ax-ext`
- Assessment, tools, failed intubation plan, front of neck -> note 1 of the chapter
- Acid prophylaxis -> the adjunct drugs note
- Added: reason for each step of the rapid sequence, how cricoid pressure is done, the three nerves of the airway, passing the scope, why aspiration is a burn, why the airway is worse at the end -> all sections
- Active lesson -> left out: the algorithm carries the decision

## Verify

- Confirmed: lignocaine 9 mg/kg lean weight, 3 plus 1 attempts, two-point check, failure 1 to 2%, glycopyrrolate times, remifentanil target (DAS 2020, PMC7078877); oxygen 10 L/min, end-tidal oxygen over 0.9, 20 to 30 degrees, mask pressure to 20 cmH2O, cricoid "may be considered" (AIDAA obstetric 2025, PMC12643153); cricoid trial 0.6 v 0.5%, 3,472 patients (IRIS, PMID 30347104); PREOXI 9.1 v 18.5% (PMC11282951); cuff leak 110 to 130 mL or 25%, tube kept 24 hours, PerEOx, ratio above 0.9 (AIDAA extubation 2025, PMC12643154); median 110 mL and 15%, steroid 4 hours before (Korean guideline, PMC11002621); SCOOP and early signs (PMC9291554); laryngospasm doses (Quick Reference Handbook 3-6, read direct); negative-pressure oedema 12 to 48 hours (PMC13374696); almost 30% of events at the end or in recovery (NAP4, quoted in PMC4606761); PUMA extubation 2026 (PMID 42644413, abstract).
- Corrected: the note cited an AIDAA rapid sequence guideline of 2025, which was not found in the 2025 AIDAA series (adults, obstetrics, children, extubation); end-tidal oxygen 85 to 90% is now 0.9; mask pressure 15 is now under 20 cmH2O; glycopyrrolate "half an hour before" now by route; "a third" is now almost 30%; a wrong reference for aspiration replaced.
- Confirmed 26 Dec 2026: exchange catheter never beyond 25 cm in an adult (DAS extubation guideline 2012, read); cricoid 10 N awake, 30 N asleep (PMC11382819; LITFL); ventilator rate up to 32 in ketoacidosis (PMC11446492), 28 used in a reported case (PMC7487120).
- Deepened for beginners, 26 Dec 2026 (new facts):
  - Nerves: glossopharyngeal to the throat, superior laryngeal above the cords, recurrent laryngeal to the cords and trachea (PMC8354742, PMC5903111).
  - The aspiration films are from a case report in which steroids were given; the note keeps "no routine steroid".
  - The oedema films are of a patient after tracheostomy; the caption says so.
  - Worked figure: 9 mg/kg for a lean 50 kg is 450 mg, 45 sprays of 10 mg (arithmetic).
- Review of the deepened text and pictures, 26 Dec 2026 (second agent). All pictures downloaded, sha256, size and licence checked, and looked at.
  - Corrected: alt text of the scope picture (the cords form a V with its point below). The arrow marks the glottic opening, as in the paper (PMC13816498).
  - Changed: CPAP, AIDAA and Ludwig's angina explained; oesophagus instead of gullet.
