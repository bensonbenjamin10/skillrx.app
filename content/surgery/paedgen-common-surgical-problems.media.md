# Media plan: children in surgery

- `h-pgn-safe`: none. Doses and volumes are tables; a picture would not teach them.
- `h-pgn-groin`: none. A photograph of a child's groin or navel is not needed: the signs are told by touch and torch.
- `h-pgn-abdo`: none. The age tables teach best; the intussusception scan belongs to the bowel obstruction note.
- `h-pgn-fb`: three X-rays: `b-pgn-magimg` (chain of swallowed magnets), `b-pgn-fbimg` (air trapping from an inhaled kernel and bean), and `b-pgn-bb-image`, button battery in the oesophagus (front and side views). No face, no name or maker's mark seen. Two small yellow marks near the top of the front view are in the source file and hide nothing.

## Coverage map

- Weight-based care, fluids, analgesia, antibiotic dose: `b-pgn-fluid`, `b-pgn-hypo`, `b-pgn-drug`, `b-pgn-pain`
- Inguinal hernia, hydrocele, umbilical and epigastric hernia, irreducible hernia: `b-pgn-lump` to `b-pgn-irred`
- Neck lumps: `b-pgn-neck` (detail in "neck-lumps-larynx-pharynx")
- Acute abdomen, appendicitis in the young child: `b-pgn-age`, `b-pgn-exam` (treatment in "appx-appendicitis")
- Intussusception: pointer `b-pgn-intus` (full plan in "intobst-volvulus-ileus")
- Rectal bleeding, constipation: `b-pgn-bleed`, `b-pgn-constip`
- Swallowed and inhaled objects, choking: `b-pgn-bbwhy` to `b-pgn-choke`
- Left out: neonatal surgery (chapter 18), torsion and undescended testis in full (chapters 86 and 20), circumcision and phimosis (chapter 85 note), abuse (chapter 19 note)
- Added 26 Dec 2026: shock signs `b-pgn-shock`, worked sums `b-pgn-sums`, why hernias form and how to examine a groin `b-pgn-groinwhy`, `b-pgn-groinexam`, reducing a trapped hernia `b-pgn-taxis`

## Verify

Confirmed while building, 25 Dec 2026:
- NICE NG29 page read: bolus 10 mL/kg under 10 minutes; expert advice at 40 to 60 mL/kg; 100/50/20 mL/kg a day; sodium 131 to 154 mmol/L; 2.7% saline 2 mL/kg, maximum 100 mL.
- NICE CG99 page read: red flags, macrogol first, enemas only after oral treatment fails, manual evacuation last.
- HIP trial: 28% against 18%, 55 weeks (PMC10966421).
- Paracetamol, ibuprofen, morphine, intranasal fentanyl: Royal Children's Hospital Melbourne page (it allows paracetamol 90 mg/kg a day for 48 hours by mouth; the note keeps 60, and morphine up to 0.2 mg/kg after 12 months). IV morphine above 1 year lowered from 50 to 100 to 25 to 50 micrograms/kg on 26 Dec 2026: Benson chose the lower range, as in the Anaesthesiology note. From 1 to 12 months it is now 10 to 25 micrograms/kg, was 50: Benson chose this too (RCH Melbourne 10 to 20 under 12 months; Perth 25 at 6 to 12 months).
- Battery: removal ideally within 2 hours whatever the fasting state, honey or sucralfate over 1 year, multiple magnets (ESPGHAN 2026, PMC13539702); 10 mL every 10 minutes, up to 6 doses, within 12 hours (PMC10569471).
- Normal chest film in inhaled object: 19% (PMC13598887) and 32% (PMC12890345).

Reviewer (25 Dec 2026), note read whole; picture downloaded, looked at, sha256 and CC BY licence match:
- Confirmed: 50 to 80% of maintenance and the 2.7% saline dose (NICE NG29, 1.4.9 and 1.7.3); cefazolin 30 mg/kg, maximum 2 g (PMC12566662, PMC13708336); hydrocele watched for 12 months (EAU paediatric urology).
- HIP trial re-read (PMC10966421): 28% against 18%, incarceration 1.3% against 4%, hernia resolved unrepaired in 11% of the late group. Added; "never closes by itself" corrected. "hernia-groin-ventral" now agrees.
- Added: fasting row (the heading promised it; PMC13568165), pyloric stenosis in the age table, `b-pgn-bbafter` on care after battery removal (National Capital Poison Center guideline: acetic acid wash, CT or MRI near the aorta, fistula seen up to 27 days later).

UNCHECKED, standard teaching:
- Codeine limits; lower bupivacaine dose under 6 months; clear-fluid limit of 1 hour (ESAIC) recalled, not read.
- Hernia recurrence about 1 in 100. Burn within 15 minutes, full thickness within 2 hours. Coin removal within 24 hours.
- Node watch of 4 to 6 weeks; sternomastoid surgery after about a year; no nuts before about 5 years.
- RBSK ages and free surgery; NTEP molecular testing of nodes.

- Fact check 25 Dec 2026: confirmed No codeine under 12, none after tonsil surgery under 18 (PMC8705209 (FDA warnings), PMC9492592 (EMA)); Less bupivacaine in infants under 6 months (principle only: clearance low in young infants, adult level at about 8 months, bupivacaine SmPC https://www.medicines.org.uk/emc/product/5763/smpc; South African EML 2023 caps at 2 mg/kg under 12 months. No source gives a set figure under 6 months, and the note gives none); Clear fluid until 1 hour (ESAIC) or 2 (ASA) (PMC10947285, PMC12016447); Battery burn within 15 minutes (PMC13539702 (ESPGHAN 2026), PMC12350048); Coin out of the gullet within 24 hours (PMC13510863, PMC9911172, PMC12264791).

- Book check 26 Dec 2026 (Bailey & Love 28e ch 17, pp 254-262): confirmed clear fluid 1 hour, breast milk 4 hours, reduced maintenance after major surgery, Meckel's bleed, herniotomy steps and early removal of oesophageal batteries; corrected the torch test for hydrocele (infant bowel glows too); added supraumbilical hernia, ovary or testis in the sac (reviewer: biopsy, replace and repair, NBK542206), pelvic appendicitis and non-specific pain, rectal prolapse; book differs on bolus size, hydrocele age, sodium rescue and age of referral for undescended testis (note kept).

- Deepened 26 Dec 2026: introduction, section openings, reasons for doses, spelt-out terms, worked sums, groin examination and reduction steps, two pictures. No dose, limit, cut-off or answer key changed.
  - New facts and sources: low blood pressure a late sign of shock in children, early signs a fast pulse and slow refill (PMC13025005, PMC13632900); reduction by hand, analgesia first, pressure backwards then up, not with compromised bowel, not when an ovary is in the sac (Perth Children's Hospital emergency guideline, inguinal hernia, https://pch.health.wa.gov.au/For-health-professionals/Emergency-Department-Guidelines/Inguinal-hernia); funnel at the superficial ring, thick cord sign (RACGP, Aust J Gen Pract Jan-Feb 2020, inguinal hernias in children); ball-valve air trapping (PMC11638315). Both guideline pages read through a page summariser.
  - UNCHECKED, standard teaching: capillary refill test of 5 seconds with 2 seconds as the limit; steroids hiding a lymphoma or leukaemia; the 1% lignocaine sum is arithmetic (10 mg/mL).

## Drawings wanted

- Processus vaginalis in three panels: sealed, narrow (hydrocele), wide open (hernia), with testis, deep ring and cord labelled. Follows `b-pgn-groinwhy`.
- Hands reducing a trapped hernia: funnel at the external ring, direction of pressure. Follows `b-pgn-taxis`.

## Pictures to import

| Library id | S3 file URL | Title | Credit | sha256 |
|---|---|---|---|---|
| paedgen-button-battery-oesophagus-xray | https://pmc-oa-opendata.s3.amazonaws.com/PMC13499919.1/cureus-0018-00000113261-i01.webp | Chest X-rays, front and side views, of a button battery in the lower oesophagus of a child (Figure 1) | X-ray: Cureus 2026;18(7):e113261, CC BY 4.0, via PMC | b3deb8e9cd1993ae277045889b2c3d1cdda416a4158ca0fc4c3be078597c208d |
| paedgen-magnet-beads-axr | https://pmc-oa-opendata.s3.amazonaws.com/PMC12977819.1/cureus-0018-00000104994-i01.jpg | Abdominal radiograph showing a chain of swallowed magnet beads in a child (Figure 1) | X-ray: Cureus 2026;18(3):e104994, CC BY 4.0, via PMC | db8f3a89bac760e424c120fcd0fe1d328b3d0c098a279a2ec43fabafb4858745 |
| paedgen-inhaled-object-air-trapping-cxr | https://pmc-oa-opendata.s3.amazonaws.com/PMC13598887.1/3086-3910-rrcp-52-02-e20250514-gf4.webp | Chest radiographs of air trapping from an inhaled popcorn kernel and an inhaled bean (Figure 4) | X-ray: Respir Res Clin Pract 2026;52(2):e20250514, CC BY 4.0, via PMC | 6d32611fc79d8457d892bb1cda7b82ada7479f9937abd0ff672bb144cabfe749 |
