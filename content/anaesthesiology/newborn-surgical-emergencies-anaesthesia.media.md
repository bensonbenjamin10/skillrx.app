# Media plan: The newborn and the child with a syndrome (Morgan & Mikhail 7e, chapter 42, note 2)

- `h-nb-base`: none.
- `h-nb-emerg`: X-ray of the coiled tube (`b-nb-tofpic`) and of a left diaphragmatic hernia (`b-nb-cdhpic`).
- `h-nb-pyl`: none.
- `h-nb-synd`: neck X-rays in Down syndrome, bent back and forward (`b-nb-aaipic`).

## Pictures to import

| Library id | File | Title | Credit | sha256 |
|---|---|---|---|---|
| oesophageal-atresia-coiled-tube-xray | https://pmc-oa-opendata.s3.amazonaws.com/PMC7781882.1/cureus-0012-00000011904-i01.jpg | X-ray: oesophageal atresia with a coiled tube and gas in the stomach | X-ray: Cureus 2020;12(12):e11904, CC BY 4.0, via PMC | 8a2631af510ea08fea01f6568e25afdfdcd36dff76087fd6ffe73712df2078b5 |
| congenital-diaphragmatic-hernia-left-xray | https://pmc-oa-opendata.s3.amazonaws.com/PMC9001027.1/cureus-0014-00000023095-i01.jpg | X-ray: left congenital diaphragmatic hernia in a newborn | X-ray: Cureus 2022;14(3):e23095, CC BY 4.0, via PMC | 9cff59e2c6a970a703603144fddf8fd8ea136ae49539a3b20962cb23dce3dd3f |
| down-syndrome-atlantoaxial-flexion-xray | https://pmc-oa-opendata.s3.amazonaws.com/PMC12734091.1/jcm-14-08731-g002.jpg | X-rays: unstable upper neck in Down syndrome, before and after fusion | X-rays: J Clin Med 2025;14(24):8731, CC BY 4.0, via PMC | d54494b3cbb2979c23278380281d0405c227a53e1dd2844cdceb6c6b4db5681e |

## Drawings wanted

- Oesophageal atresia with a lower fistula. Labels: blind upper pouch with suction tube, fistula into the back of the windpipe, tube tip past the hole, bevel forward, arrows for spit, acid and gas. After `b-nb-tof`.
- Gastroschisis in a spring-loaded silo beside omphalocele with its sac. After `b-nb-wall`. The open photograph found (PMC13711081) shows a maker's label and the baby's cheek, so it was not used.

## Coverage map

- Fetal circulation, ventilation, apnoea after early birth -> `h-nb-base`
- Oesophageal atresia, diaphragmatic hernia, belly wall defects, necrotising enterocolitis -> `h-nb-emerg`
- Pyloric stenosis -> `h-nb-pyl`
- Down syndrome, difficult airways, sudden blue spell -> `h-nb-synd`
- Stages and treatment of necrotising enterocolitis -> content/paediatrics/nnec-gut-surgical.json
- Active lesson -> left out: the algorithm carries the decision
- Added: fetal circulation explained, two rules for all emergencies, steps for the fistula and the diaphragmatic hernia, belly wall closure question, why alkalosis stops breathing, loose neck in Down syndrome -> all sections

## Verify

- Review, 26 Dec 2026 (second agent, not the writer).
- Confirmed: CDH EURO 2016 (PMID 27077664): right hand 80 to 95%, foot over 70%, carbon dioxide 50 to 70 mmHg; peak pressure 25 and timing of repair as in the paediatrics note; apnoea below 1% at 54 to 56 weeks, overnight stay under 60 (PMC6761779); GAS trial 1 against 3% early, same later (abstract, PMC4626294); caffeine 5 to 10 mg/kg of base (PMC6761779), citrate conversion as in the paediatrics note; chloride over 100, bicarbonate under 30 (PMC13130513); tube beyond the fistula (PMC4420322); ERNICA 2020 exists; tidal volume 4 to 6 mL/kg (PMC13796367).
- Corrected: saturation in early birth 90 to 95 changed to 91 to 95% (paediatrics notes); hernia target 85 to 95 changed to 80 to 95%; caffeine now names base and citrate; bicarbonate under 30, many under 28; sugar limit 45 mg/dL (ICMR); the wrong guideline under three questions replaced.
- Sources read on 26 Dec 2026 for facts that were open:
  - Confirmed: pH over about 7.2 in diaphragmatic hernia. Children's Mercy CDH ventilation pathway: goal pH 7.20 to 7.40 (childrensmercy.org).
  - Confirmed: Risk by weight under 1,500 g and heart fault in oesophageal atresia. Spitz groups, quoted in PMC11855674 (2025) and PMC13159534 (2026).
  - Confirmed: Urine over 1 mL/kg/h before pyloric surgery. CHOC pyloromyotomy care guideline (choc.org): urine of 1 mL/kg/h or more is the line for mild loss, less needs more fluid.
- Deepened for beginners, 26 Dec 2026 (new facts):
  - Confirmed: common type about 84 to 85% (PMC11362424). Gap 3 mm in extension and 6 mm in flexion (PMC12734091, figure 2; the paper excludes children, so the neck is an adult's).
  - Confirmed: closing under pressure can cause abdominal compartment syndrome with respiratory distress; staged closure with a silo (PMC11941308, PMC7765881).
  - Standard physiology and technique, no source opened: transition of the circulation, bevel turned away from the fistula, stomach emptied on the back and both sides.
- Beginner review, 26 Dec 2026 (second agent, not the writer). Every picture downloaded, hash and size matched, licence code read, looked at:
  - Every dose, target and limit compared with the text before the deepening: none changed.
  - Captions made exact: feeding tube seen as a double line in the neck (the film was photographed, so it is a little hazy; no better open film was found); stomach tube bowed to the right in the hernia, heart to the right as in the paper (dextrocardia); the neck films are an adult's.
  - Standard technique, no source opened: bevel away from the fistula, tube into the right lung and drawn back.
