# Media plan: Diabetes, thyroid, phaeochromocytoma and steroids (Morgan & Mikhail 7e, chapter 35)

- `h-en-dm`: none. Drugs are a table, high sugar is an algorithm.
- `h-en-thy`: none.
- `h-en-adr`: none. A pressure trace before and after the vein is clamped would help later.
- `h-en-ob`: none. A ramped position picture belongs to the airway note.

No picture was placed.

## Coverage map

- Diabetes: preparation, drugs, targets, type 1, ketoacidosis, low sugar -> `h-en-dm`
- Overactive and underactive thyroid, storm, after thyroidectomy -> `h-en-thy`
- Phaeochromocytoma, steroid cover, adrenal crisis -> `h-en-adr`
- Obesity, carcinoid, Cushing's, Conn's, acromegaly, high calcium -> `h-en-ob`
- GLP-1 agonists -> the preoperative note; neck haematoma steps -> content/surgery/thyr-surgery-complications.json
- Active lesson -> left out: the algorithm carries the decision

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
