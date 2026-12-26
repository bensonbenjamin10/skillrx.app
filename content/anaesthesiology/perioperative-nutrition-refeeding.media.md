# Media plan: Feeding the surgical and critically ill patient (Morgan & Mikhail 7e, chapter 53)

- `h-nu-who`: none.
- `h-nu-how`: X-rays of a stomach tube in the right place and in the right main bronchus, after `b-nu-place`.
- `h-nu-ref`: none. The decision is an algorithm.

## Pictures to import

| Library id | File | Title | Credit | sha256 |
|---|---|---|---|---|
| ng-tube-gastric-position-xray | https://pmc-oa-opendata.s3.amazonaws.com/PMC13629512.1/cureus-0018-00000115588-i01.webp | Chest and abdominal X-ray of an enteric feeding tube correctly placed in the stomach (Figure 1) | Radiograph: Cureus 2026;18(9):e115588, CC BY 4.0, via PMC | 36e5e43db3ac45cec571224612429bb7f80383217004870ab9c8e3ee853af12c |
| ng-tube-right-bronchus-xray | https://pmc-oa-opendata.s3.amazonaws.com/PMC13629512.1/cureus-0018-00000115588-i03.webp | Chest X-ray of an enteric feeding tube misplaced into the right main bronchus (Figure 3) | Radiograph: Cureus 2026;18(9):e115588, CC BY 4.0, via PMC | 00f25ae1bbd7bdcac0bfb05e90f76edb8c6ca7789fae535444fb686c37cdbcc0 |

Every picture was looked at. `license_code` is "CC BY" for each in the PMC open-data JSON. No faces, hospital names or patient numbers.

## Drawings wanted

- Where to measure a stomach tube: nose, earlobe, lower end of the breastbone. After `b-nu-tube`.

## Coverage map

- Severe risk, GLIM, feeding before surgery, muscle loss -> `h-nu-who`
- Energy, protein, propofol, route, tube position, fasting, shock -> `h-nu-how`
- Refeeding, feeding by vein in theatre, India -> `h-nu-ref`
- Carbohydrate drink and early food -> the enhanced recovery note; long-term feeding by vein -> content/medicine/ennutr-enteral-parenteral.json
- Active lesson -> left out: the algorithm carries the decision
- Beginner pass, 26 Dec 2026. Added: finding the starved patient, a worked feed order, how to pass a stomach tube, why sugar causes the refeeding fall.

## Verify

- Review, 26 Dec 2026 (second agent, not the writer).
- Confirmed: ESPEN surgery update 2025 (Clin Nutr 2025;53:222, read): risk signs, 10 to 14 days (at least 7), immune formula 5 to 7 days, tube feed within 24 h. NUTRIREA-2 dead bowel 19 against 5 (PMC13882260). Thigh muscle down 17.7% in 10 days (PMC13646096). Propofol 1.1 kcal/mL (US label). pH 5.5 (PMC13087631). Indian guideline 2018 on kitchen feeds (PMC5930530, read in part). Insulin from 180 mg/dL (Surviving Sepsis 2026). NICE and ASPEN refeeding figures agree with content/medicine/malnut-assessment-refeeding.json.
- Checked by arithmetic: 25 x 24 x 1.1 = 660; 1,225 - 660 = 565; 20 x 24 x 1.1 = 528 kcal.
- Corrected: "7 to 14 days" (2021) is now 10 to 14 (2025); "1 kg of muscle a day" removed; kitchen feed advice now follows the Indian guideline; aim of vein feeding 3 to 7 days.
- Sources read on 26 Dec 2026 for facts that were open:
  - Confirmed: 70% of need, protein 1.3 g/kg, 48 h restriction. ESPEN intensive care guideline 2023, full text read (Clin Nutr 2023;42:1671, edepot.wur.nl/637160), recommendations on early low energy feeding, 25 and 59.
  - Confirmed: Feed stopped only shortly before theatre with a cuffed tube in place. UTHealth Houston pre-operative protocol: stop when called for theatre; PMID 38029630 (2024, abstract): under 6 h against longer, same rate of aspiration.
  - Confirmed: Tube feed at 10 to 20 mL/h. PMC7035530 (2020): trophic feeding 10 to 20 mL/h once vasopressors are stable or falling.
- Beginner pass, 26 Dec 2026 (writer; reviewed, see below):
  - Confirmed: nose, earlobe, xiphoid measurement in use (PMC13858962, JIPMER 2026; PMC13757115). It can be a little short, so position is always proved.
  - Confirmed: a skull base fracture is a contraindication to a tube through the nose (PMC12396971, 2025).
  - Confirmed: standard feed of 1 kcal/mL (PMC13363418, PMC12364390). 40 g of protein in a litre is an example, and the note says to read the bag.
  - Checked by arithmetic: 25 x 60 = 1,500; 1,500 / 24 = 62.5; 1.5 L x 40 = 60 g; 72 - 60 = 12.
  - Standard teaching, no source read: the steps for passing the tube.
- Review of the beginner pass, 26 Dec 2026 (third agent, not the writer). Every picture downloaded, sha256, size and licence checked, and looked at.
  - Added to the stomach tube steps, because leaving them out could harm: nothing down the tube, not even water, before its place is proved; a guide wire is never pushed back in; never push against resistance; ask first with varices, oesophageal disease or bleeding tendency; swallow water only if safe; straight neck if it may be injured; check again after vomiting or hard coughing; tube goes 5 to 10 cm past the measured mark. Confirmed: Ashford and St Peter's NHS policy, Nasogastric and orogastric feeding tubes (Oct 2023, sections 6.3 and 6.6, appendix); Sherwood Forest NHS policy v3.0 (2024); NHS Scotland guideline 496 v5.
  - Reworded: a healthy faster spares muscle only after the first days.
  - Standard teaching, no source read: straight neck in suspected neck injury; laryngoscope or jaw lift in an unconscious patient.
