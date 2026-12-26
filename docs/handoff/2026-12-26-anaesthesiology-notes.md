# Anaesthesiology notes: status, 26 Dec 2026

- **What:** notes that follow the chapters of Morgan & Mikhail's Clinical Anesthesiology 7e (`content/anaesthesiology`), written without
  the book, on Benson's request of 25 Dec 2026 to do the departments with the most seats next. The coordinator chose the book;
  Benson may change it.
- **Done:** the contents file (59 chapters) and 36 notes; chapters by note are in each file.  Each was checked by a separate agent.
- **Next:** the rest of the plan, in `content/chapter-maps/anaes-run/PLAN.md` in the project's shared files, beside the brief, the dose
  sheet, the tools and the sources (`src/*.note`). A `.note` with an `@reviewed` line has been reviewed; one without has not, and is not in the
  repository yet. A new session can carry on from there.
- **To load:** once the specialty (R1-299) and these files are deployed, create the book with `pagesVerified: false`; Benson presses the
  contents import on SkillRx's own card; then the notes load as drafts. **Nothing is loaded or live.** Benson publishes.
- **Left out on purpose:** the atropine regimen for organophosphate poisoning (the autonomic note does not teach it).

## Facts still not confirmed against a source

- `adj-aspiration-nausea-prevention`: citrate works within minutes and adds volume (standard teaching). Serotonin syndrome warning: US label.
- `airway-assessment-failed-intubation`: single-test cut-offs (3 cm, 6 cm, 40 cm); oxygen stores of 450 mL and 2.5 L and about 8 minutes; adult and child tube sizes; usual depth 21 and 23 cm; mask pressure 20 cmH2O (standard teaching). The full text of the DAS 2025 paper could not be opened; its charts and action cards were read instead.
- `airway-rsi-awake-extubation`: exchange catheter depth of 25 cm (DAS 2012, from memory); cricoid force of 10 and 30 N; ventilator rate of 28 to 32 in ketoacidosis (usual practice).
- `anaes-complications-anaphylaxis-awareness`: NAP7 1 in 3,000 and compressions below 50 mmHg (RCoA pages refused access; standard figures, the second is in the QRH); awareness 1 to 2 in 1,000 on direct questioning; safe after 2 hours without signs after aspiration; oxygen below 30% near a spark; glucagon 1 mg.
- `auton-anticholinergics-vasopressors`: atropine 300 micrograms as a minimum adult dose; one panel paper says the 2026 guideline has no validated noradrenaline trigger for steroids (PMC13845591), so 0.25 is the guideline remark, not a trial result.
- `cardsurg-cardiopulmonary-bypass`: systolic 90 to 100 mmHg at cannulation; clotting time every 30 minutes; platelet fall by half at 5 to 10 days; glucose under 180 mg/dL; 18 to 20 °C; one patient in three with atrial fibrillation (one series 24%).
- `circ-breathing-systems-mapleson-circle`: self-inflating bag 40 to 60% without a reservoir; the 3 L/min floor for a baby on a T-piece; B and C controlled flow over 2 times minute volume.
- `cvdis-valves-coronary-failure-pacemaker`: cut-offs for aortic and mitral regurgitation, very severe mitral stenosis at 1 cm² and the 30 and 50 mmHg outflow gradients (ACC and ESC values from memory); 24 to 48 hours of watching after birth (ESC); most infarcts in the first 48 hours without chest pain.
- `cvmon-pressure-ecg-lines-output`: CM5 electrode positions (standard teaching); lead sensitivities (II with V5 about 80%, over 90% with V4); right heart and pulmonary artery pressures other than the wedge; mixed venous saturation 65 to 75%; cuff bladder 40% and 80%; 300 mL shifted by a leg raise.
- `cvphys-heart-vessels-for-anaesthesia`: atrial kick 20 to 25% and 40%; extraction of about 70%; coronary flow 250 mL/min; resting normal values; autoregulation 60 to 150 mmHg.
- `endo-diabetes-thyroid-phaeo-steroid`: steroids hidden in "joint powders" in India (common teaching; the preoperative note says the same); enoxaparin 40 mg twice a day from BMI 40 is from the surgery note.
- `gu-turp-laparoscopy-robotic`: spinal and general anaesthesia equal for death and heart events after TURP; watch for 6 hours after PCNL.
- `hypot-lowering-pressure-in-theatre`: hydroxocobalamin 70 mg/kg in a child; ACC and AHA 2022 dissection figures taken from the medicine note, not read again.
- `ivag-intravenous-induction-agents`: heparin after arterial thiopentone as routine; which TCI model suits which target; NAP5 detail on TIVA outside theatre; hydrocortisone line after etomidate (usual septic shock practice).
- `kidney-aki-dialysis-anaesthesia`: potassium levels of 5.5 and 6 for going ahead (common practice, marked so in the note); autoregulation from 80 to 180 mmHg; dialysis heparin worn off after 4 to 6 hours; intra-abdominal pressure over 20 mmHg stops the kidneys.
- `la-local-anaesthetics-toxicity`: chloroprocaine pKa 9; protein binding figures; durations of action; sickle cell disease as a reason to avoid a Bier block; repeat midazolam 1 to 2 mg.
- `liver-cirrhosis-resection-transplant`: go ahead when enzymes are under twice normal without symptoms; isoflurane and sevoflurane hardly change liver flow; tube in acute liver failure at the stage named.
- `mach-anaesthesia-workstation-check`: 660 L and 137 bar, 1,590 L and 51 bar, a quarter left when the nitrous oxide gauge falls; flush 35 to 75 L/min; hypoxic guard about 25%; leak test 30 cmH2O for 10 seconds.
- `neurax-complications-anticoagulants`: restart of prasugrel and ticagrelor at about 24 hours (a 2018 pain-procedure guideline, seen second hand; not confirmed in ASRA 2025); first high-dose enoxaparin 24 hours after the needle, 48 to 72 after high-risk surgery (fourth edition; fifth not seen).
- `neurax-spinal-epidural-technique`: 12.5 to 15 mg for lower abdominal surgery; saddle block 5 to 7.5 mg; repeat after a failed spinal; a set figure for bupivacaine in babies under 6 months (none given); breathing slowing 6 to 18 hours after spinal morphine.
- `neurophys-brain-flow-pressure-anaesthetics`: 3% saline 2 to 5 mL/kg over 10 to 20 minutes; optic nerve sheath 5 to 6 mm; flow thresholds 20, 15 and 10; lignocaine 1 to 1.5 mg/kg before laryngoscopy; CRASH, SAFE, BEST-TRIP and craniectomy results are from memory of the trials.
- `neuropsych-epilepsy-parkinson-ect`: alcohol withdrawal at 6 to 72 h; clozapine restart after 48 h (one NHS guide); spinal in multiple sclerosis.
- `neurosurg-craniotomy-aneurysm-spine`: systolic 140 before the vessel is open (SNACC 2014, read second-hand); waking pressure 140 to 160; nimodipine 30 mg every 2 h; propofol 10 to 30 mg for a fit while mapping; a quarter of people with a hole between the atria; protamine 1 mg for 100 units; CRASH-3 doses.
- `nmb-neuromuscular-blocking-drugs`: halving the relaxant with magnesium; receptor shares of 70 to 75% and 90 to 95%; paralysis of 4 to 8 hours in cholinesterase deficiency; suxamethonium kept to the first 24 h after spinal cord injury (the 24 h figure was seen for burns).
- `nmdis-myasthenia-dystrophy-anaesthesia`: rocuronium a tenth to a quarter of the dose (a 2024 review, PMC11623016, says titrate 0.1 to 0.2 of the ED95); thymoma 10 to 15%; vital capacity 15 to 20 mL/kg as the line for support.
- `opi-opioids-nsaids-paracetamol`: naloxone steps as small as 40 micrograms (usual anaesthetic practice, below the label); sufentanil and pethidine equal doses; opioid saving of a third with NSAIDs; peak times; ketamine 0.25 to 0.5 mg/kg.
- `pkpd-pharmacology-for-anaesthesia`: propofol half-time under 25 and 40 minutes (figures from memory of Hughes 1992; the abstract gives only the range); S-ketamine about twice as potent as the mix; spare-receptor figures of 70 to 75% and over 90% (standard teaching).
- `preop-assessment-fasting-drugs`: wait of 60 days after an infarct without a stent; metoclopramide 10 mg and sodium citrate 30 mL; midazolam 1 to 2 mg IV; herbal medicine 2 weeks.
- `resmon-capnography-oximetry-eeg`: sensory signal alert of 50% height or 10% delay, and volatile limits for evoked potentials (usual practice); title and year of the neurophysiology society reference; ketamine 0.5 mg/kg raising the index (agrees with teaching).
- `respdis-asthma-copd-sleep-apnoea`: prednisolone 40 mg for 5 days as a preoperative course (common review advice; dose is GINA's flare dose); alteplase 50 mg bolus in arrest; noradrenaline first and 500 mL at most (ESC 2019 from memory); two to three times more trouble with a cold; COPD rate 6 to 10 and pH 7.25; 3 months after a clot; lignocaine 1 to 1.5 mg/kg at extubation.
- `resphys-breathing-under-anaesthesia`: apnoea times for the child, the ill and the very obese (standard figures from a 1997 model); closing capacity ages; FRC fall of 15 to 20%; collapse in nine of ten; carbon dioxide rise of 6 then 3 to 4 mmHg a minute; 0.1 MAC and the drive from low oxygen; PROBESE cited from memory.
- `rev-reversal-neostigmine-sugammadex`: slower sugammadex in old age and poor cardiac output; peak time of edrophonium; that sugammadex is often kept for rescue in India.
- `temp-hypothermia-malignant-hyperthermia`: pethidine 12.5 to 25 mg for shivering; size of heat loss by route; methylene blue warning by FDA (2011), cited from memory.
- `theatre-safety-gases-fire-electricity`: marking of medical air and carbon dioxide cylinders in IS 3933; pin index of air, carbon dioxide and Entonox, and minus 6 °C; 860 L of gas per litre; 93% oxygen from Indian concentrator plants; history dates (standard teaching); title of the NFPA 99 reference.
- `thor-one-lung-ventilation`: bronchial cuff 1 to 3 mL; right upper lobe about 2 cm from the carina; 29 cm at 170 cm; shunt 20 to 30%; lowest saturation at 20 to 30 minutes; accepted carbon dioxide 60 mmHg and pH 7.2; recruitment at 20 to 30 cmH2O.
- `vol-inhalation-anaesthetics-mac`: the 1.5 micrograms/kg halothane limit itself (standard teaching, below the measured 2.1); MAC of nitrous oxide 104% and halothane 0.75%; share metabolised; MAC-BAR 1.5 to 2; practice of European departments at low flow.
