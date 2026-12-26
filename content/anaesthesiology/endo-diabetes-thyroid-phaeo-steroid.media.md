# Media plan: Diabetes, thyroid, phaeochromocytoma and steroids (Morgan & Mikhail 7e, chapter 35)

- `h-en-dm`: none. Drugs are a table, high sugar is an algorithm.
- `h-en-thy`: CT of a goitre with a 7 mm trachea after `b-en-goitre`; Trousseau sign after `b-en-calp`.
- `h-en-adr`: anaesthetic record in phaeochromocytoma after `b-en-phaeop`.
- `h-en-ob`: ramped position after `b-en-obese`.

## Pictures to import

| Library id | File | Title | Credit | sha256 |
|---|---|---|---|---|
| goitre-trachea-7mm-ct | https://pmc-oa-opendata.s3.amazonaws.com/PMC13773634.1/jmc-17-12-712-g002.webp | CT of a giant retrosternal goitre with tracheal compression to 7 mm (Figure 2) | CT: J Med Cases 2026;17(12):712, CC BY 4.0, via PMC | a15d9e5627069284171200055d78a8a97a641c6ab4b6e577eed58c54b7219e6b |
| trousseau-sign-hand | https://pmc-oa-opendata.s3.amazonaws.com/PMC10710766.1/cureus-0015-00000048555-i02.jpg | Trousseau sign in severe hypocalcaemia after 3 minutes of cuff inflation (Figure 2) | Photo: Cureus 2023;15(11):e48555, CC BY 4.0, via PMC | af6e8293f2a0fdb2dadec1379dd333c65d9aa72aec1a5f38f2fa663b909d3183 |
| phaeo-anaesthetic-record | https://pmc-oa-opendata.s3.amazonaws.com/PMC13004649.1/cureus-0018-00000103864-i02.jpg | Intraoperative pressures and drugs during phaeochromocytoma surgery (Figure 2) | Chart: Cureus 2026;18(2):e103864, CC BY 4.0, via PMC | 274200d3d338b128ea53e4012b2771cfe034d270bf00fba4d545a38c7971c96f |
| ramped-position-obesity-diagram | https://pmc-oa-opendata.s3.amazonaws.com/PMC11932637.1/2359-4292-aem-69-01-e240411-g01.jpg | Flat and ramped positions for intubation in obesity (Figure 1) | Diagram: Arch Endocrinol Metab 2025;69(1):e240411, CC BY 4.0, via PMC | 1047c9a35c513c1ece7b83e533e7a09c48035b48025b422e03b8b0b6a7ffebd7 |

Every picture was looked at. `license_code` is "CC BY" for each in the PMC open-data JSON. No faces, hospital names or patient numbers.

## Drawings wanted

- Neck after thyroidectomy, layer by layer, with the five SCOOP steps. After `b-en-scoop`.

## Coverage map

- Diabetes: preparation, drugs, targets, type 1, ketoacidosis, low sugar -> `h-en-dm`
- Overactive and underactive thyroid, storm, after thyroidectomy -> `h-en-thy`
- Phaeochromocytoma, steroid cover, adrenal crisis -> `h-en-adr`
- Obesity, carcinoid, Cushing's, Conn's, acromegaly, high calcium -> `h-en-ob`
- GLP-1 agonists -> the preoperative note; neck haematoma steps -> content/surgery/thyr-surgery-complications.json
- Active lesson -> left out: the algorithm carries the decision
- Beginner pass, 26 Dec 2026. Added: what surgery does to sugar, what ketoacidosis looks like and its limits, how to plan the tube with a big goitre, SCOOP, why alpha before beta, steroid cover first in the adrenal section.

## Verify

- Review, 26 Dec 2026 (second agent, not the writer).
- Confirmed: UK consensus on perioperative diabetes, Association of Anaesthetists and JBDS (PMC13352544, 2026): 6 to 10 mmol/L, HbA1c 69 mmol/mol with judgement, act under 6 mmol/L in treated patients, no stopping of IV insulin before basal insulin, dexamethasone allowed. CPOC 2021, updated October 2023 (read): 80% of long-acting insulin, half of premixed, 0.1 units/kg, treat over 12 mmol/L, ketones over 3, 150 to 200 mL of 10% glucose, SGLT2 omitted the day before and the day. American advice: under 8%, 3 days, ertugliflozin 4 (American Family Physician, Dec 2026, quoting ADA 2026). Ketone bands 1.5 and 3 (PMC13760167).
- Confirmed: storm doses (PMC13402044, PMC13502199; carbimazole and Lugol doses from content/surgery/thyr-goitre-toxic.json); phaeochromocytoma targets and 7 to 14 days (PMC13897101), phenoxybenzamine 10 mg twice a day and phentolamine 5 mg (US labels); hydrocortisone 100 mg then 200 mg, dexamethasone 6 to 8 mg (PMC11015746, PMC13856506).
- Confirmed: carcinoid consensus 2026, vasopressor first, octreotide as an extra, echo first (PMC13711663, BJS Open 2026); obesity drug weights (PMC5029585) with sugammadex on actual weight (US label); 101 million and 11.4% (PMC13643840).
- Corrected: octreotide as the first drug in a carcinoid crisis; neostigmine on actual weight (adjusted, 5 mg at most); 100 mL of 10% glucose as enough; antithyroid drugs for "6 to 8 weeks"; "propranolol 1 mg IV steps" replaced by the tube dose; magnesium dose removed; sugar test for every adult; calcium check at 6 hours replaced by calcium and PTH within 24 hours, as in the surgery note.
- Clash outside this set: content/medicine/net-gep-neuroendocrine.json still teaches octreotide first in a carcinoid crisis.
- Sources for the open facts, 26 Dec 2026:
- Confirmed: Steroids over the counter for joint pain in India. Glucocorticoid misuse in North Bihar, Tropical Doctor 2012, https://www.cmcendovellore.org/wp-content/uploads/2020/10/2-2012-Glucocorticoid-misuse-in-a-rural-and-semi-urban-community-of-North-Bihar.pdf.
- Corrected: Enoxaparin 40 mg twice a day from BMI 40. Dosage of Anticoagulants in Obesity, Semin Thromb Hemost 2020, https://thieme-connect.de/products/ejournals/html/10.1055/s-0040-1718405 (advised for bariatric surgery only). Change: now only after weight-loss surgery; other surgery by the local rule.
- STILL OPEN: Steroids hidden in "joint powders" in India (steroid found in an unlabelled powder in Malaysia (PMC4267039, 2009); no Indian report read; kept: it only prompts a question to the patient).
- Beginner pass, 26 Dec 2026 (writer; reviewed, see below):
  - Confirmed: SCOOP, oxygen, head up, smaller tube (PMC9291554, DAS, BAETS and ENT UK 2021).
  - Confirmed: ketones 3.0 mmol/L or more with pH under 7.3 or bicarbonate under 18 (PMC13760167, 2026).
  - Confirmed: goitre case, 7 mm trachea, sizes 5, 5.5 and 6 prepared, size 6 (8.2 mm outside) passed (PMC13773634); size 7 is 9.6 mm outside (PMC13559257, PMC10209198); trouble lying flat as a warning (PMC13811076).
  - Confirmed: phaeochromocytoma chart, 258 mmHg after the gas went in, about 150 on nicardipine, sudden fall during handling (PMC13004649). The team suspected leakage of tumour content.
  - Confirmed: Trousseau sign after 3 minutes with the cuff inflated (PMC10710766).
- Review of the beginner pass, 26 Dec 2026 (third agent, not the writer). Every picture downloaded, sha256, size and licence checked, and looked at.
  - Numbers listed as missing (4, 6 and 8 h) are present as "every 4, 6 and 8 hours"; the storm doses did not change.
  - Confirmed: SCOOP steps, both muscle layers (PMC9291554). The calcium question moved, because the caption right above gave its answer.
