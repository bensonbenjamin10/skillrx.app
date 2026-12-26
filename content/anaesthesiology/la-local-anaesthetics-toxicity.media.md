# Media plan: Local anaesthetics: how they work, safe doses and treating toxicity (Morgan & Mikhail 7e, chapter 16)

- `h-la-how`: drawing wanted (the drug crossing the membrane).
- `h-la-dose`: none. The doses are a table and a worked sum.
- `h-la-drugs`: `b-la-img-methb` (chocolate-brown blood).
- `h-la-last`: `b-la-img-levels` (signs against the blood level).

## Pictures to import

| Library id | File | Title | Credit | sha256 |
|---|---|---|---|---|
| methaemoglobinaemia-brown-blood-syringe | https://pmc-oa-opendata.s3.amazonaws.com/PMC11806928.1/cureus-0017-00000077190-i01.jpg | Methaemoglobinaemia: chocolate-brown venous blood | Image: Cureus 2025;17(1):e77190, CC BY 4.0, via PMC | 7a1bec86169070e787bbfe0839d77e5d5adf409d6d5a30f4e70ecae9a901cba4 |
| local-anaesthetic-toxicity-levels-chart | https://pmc-oa-opendata.s3.amazonaws.com/PMC5667269.1/AMS2-4-152-g001.jpg | Signs of local anaesthetic toxicity as the lignocaine level rises | Image: Acute Med Surg 2017;4(2):152-60, CC BY 4.0, via PMC | 1f99bd1ccff1024c027fb1e7473e8744786d37f3a3db918dde301b114489c0f2 |

## Drawings wanted

- Local anaesthetic at the nerve: uncharged drug crossing the membrane, picking up a hydrogen ion, and the charged drug blocking the sodium channel from inside; a second panel with acid tissue. Labels: uncharged, charged, sodium channel, inside, outside. After `b-la-mech`.
- Bier block of the arm: double cuff, cannula in the hand, second cannula in the other arm, order of inflation. After `b-la-bier`. (The only open drawing found shows a foot and looks computer-made.)

## Coverage map

- Mechanism, use dependence, pKa, solubility, protein binding, infected tissue, amides and esters, order of block -> `h-la-how`
- Maximum doses, mixed drugs, site of injection, adrenaline -> `h-la-dose`
- Choice of drug, EMLA, methaemoglobinaemia, Bier block -> `h-la-drugs`
- Toxicity: signs, why bupivacaine is worse, prevention, lipid schedule, small adrenaline doses -> `h-la-last`
- Cocaine, liposomal bupivacaine, tumescent lignocaine -> left out: uncommon in Indian anaesthetic practice, or a separate protocol
- Single nerve blocks -> the peripheral nerve block notes
- Added in the deepening: nerve impulse in plain words, what an "allergy" to the dentist's injection usually is -> `h-la-how`; worked sum in three steps, how to numb the skin -> `h-la-dose`; methaemoglobinaemia as its own block, why a Bier block works -> `h-la-drugs`; why it causes fits, why fat treats it -> `h-la-last`

## Verify

- Review, 25 Dec 2026 (second agent). Confirmed: Bier block 3 mg/kg of 0.5%, lignocaine 200 mg at most, cuff 100 mmHg above systolic to 300, at least 20 and at most 45 minutes, and methylene blue 1 to 2 mg/kg over 5 minutes (RCEM guideline PDF; NHS Scotland Bier block guide agrees); repeat methylene blue after an hour, under 7 mg/kg in all (PMC12690400); serotonin syndrome (PMC13192286); EMLA 60 minutes (PMC13776886); watch 2 hours after brain signs, 4 to 6 hours after heart signs (PMC6813483). Lipid schedule and adrenaline 1 microgram/kg: `DOSES.md`.
- Plain lignocaine 3 mg/kg is the owner's choice.
- Corrected: EMLA sentence that joined two groups of babies; second India source (now the National List of Essential Medicines 2022).
- Added: chloroprocaine exception, why bupivacaine is worse, cuff limits, reasons to avoid a Bier block, two questions (mixed drugs, methaemoglobinaemia).
- Sources for the open facts, 26 Dec 2026:
  - Corrected: Chloroprocaine pKa 9. Sodium channels and local anesthetics 2022, PMC8996304 (8.7). Change: now 8.7 to 9.
  - Confirmed: Protein binding: bupivacaine 95%, lignocaine about 65%. US labels (95%; 60 to 80%); PMC6283528 (lignocaine 64%).
  - Confirmed: No Bier block in sickle cell disease. NYSORA intravenous regional block page; PMC8259182, 2021 (homozygous disease).
  - Corrected: Midazolam 1 to 2 mg for a fit. International Pain and Spine Intervention Society emergency protocol 2026, PMC13276539 (2 to 5 mg IV). Change: now 2 to 5 mg IV in small steps.
- STILL OPEN: Durations of action (chloroprocaine up to 60 min seen in the US label; the ranges for lignocaine, prilocaine and plexus bupivacaine not seen; safe to keep: common teaching, not a dose or limit).

## Deepened and illustrated, 26 Dec 2026 (writer; reviewed below)

- Fits come first because the brain's inhibitory pathways are blocked first: PMC13719066, PMC11682024, PMC11244727.
- Bier block numb "within about 10 minutes": sensory onset 4 to 7 minutes in PMC3988948, PMC3966418, PMC3836598.
- Lignocaine spinals leave pain in the buttocks and legs that starts within the first 24 hours (transient neurologic symptoms): PMC5994870, PMC2678701. The words "for a day or two" are standard teaching.
- UNCHECKED (standard teaching, no dose): most reactions to the dentist's injection are adrenaline or a faint.

### Review of the deepened text, 26 Dec 2026 (another agent)

- Second review, new text read line by line against the checked text: no dose, limit or time changed. Bier block order (upper cuff first, lower cuff over numb skin later) agrees with the text checked on 25 Dec.
- Corrected: the methaemoglobinaemia question and card now point to `b-la-methb`.
- Both pictures seen: hash, size and CC BY licence match.
- UNCHECKED (harmless): dentist's injection sentence; skin wheal timing.
