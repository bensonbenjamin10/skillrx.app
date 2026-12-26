# Media plan: Anaesthesia for children (Morgan & Mikhail 7e, chapter 42, note 1)

- `h-pc-diff`: child's airway on CT with cross-sections (`b-pc-airpic`).
- `h-pc-tube`: head position and tube depth (`b-pc-headpic`).
- `h-pc-day`: none. Laryngospasm is an algorithm.
- `h-pc-fluid`: ultrasound of a caudal needle (`b-pc-caudpic`).

## Pictures to import

| Library id | File | Title | Credit | sha256 |
|---|---|---|---|---|
| child-airway-ct-cross-sections | https://pmc-oa-opendata.s3.amazonaws.com/PMC8916633.1/pone.0264981.g001.jpg | CT: the upper airway from nose to trachea, with cross-sections | Scan: PLoS One 2022;17(3):e0264981, CC BY 4.0, via PMC | 913f9ac53f6cb6ca75cfdbd1ffbd3d2f28789cac82da02ae14674b1632f804bc |
| child-head-position-tube-depth-drawing | https://pmc-oa-opendata.s3.amazonaws.com/PMC9498351.1/fped-10-998294-g003.jpg | Drawing: head positions that move the tracheal tube in a child | Drawing: Zhuang et al., Front Pediatr 2022;10:998294, CC BY 4.0, via PMC | be1deccfe6a313efc6b08a01ca1d51352a3d27fd04c9d50600cbf52a640cc6d5 |
| caudal-needle-sacral-hiatus-ultrasound | https://pmc-oa-opendata.s3.amazonaws.com/PMC12839754.1/children-13-00033-g002.jpg | Ultrasound: needle in the sacral hiatus for a caudal block | Scan: Children (Basel) 2025;13(1):33, CC BY 4.0, via PMC | de6c720395506b96a12f0208449291d876b3371586c9620cd99083d27f8f5546 |

## Drawings wanted

- Infant and adult airway side by side in side view, same scale. Labels: large tongue, long folded epiglottis, larynx at C3 to C4 against C4 to C6, ring cartilage, large back of the head with a towel under the shoulders. After `b-pc-sys`. No open picture of 640 px or more was found (searched 26 Dec 2026; PMC10284523 has the shape of the larynx but only at 346 px).
- Caudal block landmarks: child on the side, triangle of the two posterior superior iliac spines and the sacral hiatus, cornua, needle at 30 to 45 degrees and then flattened. After `b-pc-caudhow`.

## Coverage map

- How children differ, normal numbers, shock -> `h-pc-diff`
- Tubes, laryngeal masks, doses, suxamethonium, preparation -> `h-pc-tube`
- Fasting, premedication, colds, induction, laryngospasm, extubation -> `h-pc-day`
- Fluid, blood loss, caudal, waking, brain effects -> `h-pc-fluid`
- Newborn emergencies and syndromes -> newborn note
- Tonsil, stridor, foreign body -> ear, nose and throat note
- Active lesson -> left out: the algorithm carries the decision
- Added: why children turn blue and slow, airway by hand, the tube moves with the head (text, picture, question), gas induction step by step, what laryngospasm looks like, caudal step by step, FLACC -> all sections

## Verify

- Review, 26 Dec 2026 (second agent, not the writer).
- Confirmed: ESAIC and BJA 2024 (PMC10720842): cuffed tubes over 3 kg, cuff 20 to 30 cmH2O at most, videolaryngoscope first, relaxant, nasal oxygen; suxamethonium 2 and 1 mg/kg, 4 mg/kg IM (US label); paracetamol IV 12.5 mg/kg in newborns, 15 mg/kg from 29 days, 60 mg/kg a day (US label); oral midazolam 0.25 to 0.5 mg/kg, 20 mg at most (US label, PMC13504523); nasal dexmedetomidine 1 to 2 micrograms/kg (PMC13504523); 1 to 2.5% glucose (PMID 21654319); propofol 0.5 to 1 mg/kg against agitation (PMC13639204, PMC13813405), dexmedetomidine 0.2 to 0.5 (PMC12371276, PMC12985773); wait 2 weeks after symptoms end (PMC12793997); NFHS-5 67.1% anaemia, 32.1% underweight (PMC10991083). Arithmetic redone.
- Agrees with the reviewed notes: caudal volumes and limits, laryngospasm doses, colds, midazolam limit, sickness drugs, calcium in arrest, and the paediatrics fluid note (50 to 80% after surgery; 3% saline 2 mL/kg).
- Corrected: caudal bupivacaine limit 2 to 2.5 mg/kg, and 1.25 mL/kg of 0.25% (over the limit) now says dilute; age of highest MAC; propofol in laryngospasm 0.5 to 1 down to 0.25 to 0.5 mg/kg; colds "2 to 4 weeks" to at least 2 weeks after it clears; undated "APAGBI guidelines" removed.
- Confirmed 26 Dec 2026: ketamine IM 5 to 10 mg/kg (Ketamine in Anaesthetic Practice, Bristol; US label 6.5 to 13), by mouth 3 (PMC12599264) and 6 mg/kg (PMC12915349), RCH Melbourne 5 to 10; tube depth age/2 + 12 (PMC10718635), newborn weight + 6 (PMC8870647); mask sizes (PMC13169901); ibuprofen 5 to 10 mg/kg (South African paediatric guideline 2023), every 6 to 8 h (PMC13309120), IV studied from 1 to 6 months (PMC13310400); boy of 5 at 14.1 kg is minus 2 SD (WHO table); US FDA warning over 3 hours (PMC11649317, PMC12333540).
- Corrected 26 Dec 2026: morphine under 1 year is 10 to 25 micrograms/kg (RCH Melbourne 10 to 20 under 12 months; Perth 25 at 6 to 12 months), was half or less under 6 months. Above 1 year it is 25 to 50 micrograms/kg (Perth 25 to 50; RCH Melbourne 40 a dose, 2 mg at most), was 50 to 100 (PMC13309120): Benson chose the lower range on 26 Dec 2026. Paracetamol 7.5 mg/kg applies to all up to 10 kg, at most 30 mg/kg a day (HPRA label, 2025).
- Second check, 26 Dec 2026: Paracetamol 7.5 mg/kg up to 10 kg, at most 30 mg/kg a day, is also the Indian product information (Zuventus Fevridol; Amanta Healthcare, Gujarat); the row now leads with it.
- Deepened for beginners, 26 Dec 2026 (new facts):
  - Confirmed: windpipe 4 to 6 cm in infants (PMC8820258); tube tip 0.5 cm down in flexion, 0.9 cm up in extension (PMC9498351).
  - Confirmed: two tries at laryngoscopy, two at a laryngeal mask, neutral head with a shoulder roll, straight blade lifts the epiglottis (AIDAA children 2025, PMC12643152).
  - Confirmed: glottis is the narrowest part on imaging, narrow from side to side (PMC10284523); the ring cartilage cannot stretch, as the note already said.
  - Confirmed: bone needle 1 to 2 cm below the tibial tuberosity, inner flat surface (PMC12440465, PMC12488527).
  - Confirmed: caudal needle 22 to 24 G at 30 to 45 degrees (PMC11566559), then flattened and 2 to 3 mm further (PMC8289659); test dose signs, T wave and pulse up by 10 (PMC3657927).
  - The caudal ultrasound is from a girl of 14 treated for coccyx pain: the caption gives her age.
- Beginner review, 26 Dec 2026 (second agent, not the writer). Every picture downloaded, hash and size matched, licence code read, looked at:
  - Every child dose, tube size and limit compared with the text before the deepening: none changed.
  - Corrected: sugammadex. Labels of copies start at 2 years, the original US label now covers birth to 2 years (openFDA). Caudal test: the jump in pulse needs adrenaline in the mixture; T wave does not. Nasal dexmedetomidine "hardly affects" breathing, not "does not". Tube that slips out goes back under vision.
  - Corrected: caption of the airway CT. The lower cut (e) is at the start of the windpipe, not at the ring cartilage (PMC8916633, table and text: trachea, figure 1E).
  - Head position drawing: 0.9 cm up and 0.5 cm down confirmed in PMC9498351 (children, mean height 124 cm).
