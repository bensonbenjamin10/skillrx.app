# Media plan: Capnography, oximetry, brain and other monitors (Morgan & Mikhail 7e, chapter 6)

- `h-rm-co2`: normal capnogram (`b-rm-capnpic`), two sets of abnormal ones (`b-rm-cap1pic`, `b-rm-cap2pic`).
- `h-rm-spo2`: light absorption (`b-rm-oxipic`).
- `h-rm-brain`: EEG and burst suppression (`b-rm-burstpic`).
- `h-rm-rest`: none. The desaturation search is an algorithm.

## Pictures to import

| Library id | File | Title | Credit | sha256 |
|---|---|---|---|---|
| capnogram-normal-phases-diagram | https://pmc-oa-opendata.s3.amazonaws.com/PMC5827051.1/emerg-6-e5-g001.jpg | A normal capnogram with its phases (Figure 1) | Diagram: Emerg (Tehran) 2018;6(1):e5, CC BY 4.0, via PMC | 0ef9505f6de80a442c14fc3a914591b0767d214b08c7e90265d571898b7f65ae |
| capnogram-abnormal-water-shark-fin-dislodged | https://pmc-oa-opendata.s3.amazonaws.com/PMC11024230.1/fped-12-1396846-g001.jpg | Capnograms: normal, water, raised resistance, tube out (Figure 1) | Traces: Front Pediatr 2024;12:1396846, CC BY 4.0, via PMC | ee38ca50b1e8946c9297f98f218f0225e50f368395593549382b065969c02a24 |
| capnogram-rebreathing-notch-ventilation | https://pmc-oa-opendata.s3.amazonaws.com/PMC11024230.1/fped-12-1396846-g002.jpg | Capnograms: rebreathing, own breaths, over- and under-ventilation (Figure 2) | Traces: Front Pediatr 2024;12:1396846, CC BY 4.0, via PMC | fa95399c0ab8527ca0d1d701ee549a2500fef76630cce6f5e22cf9ba34320097 |
| pulse-oximeter-absorption-diagram | https://pmc-oa-opendata.s3.amazonaws.com/PMC13298035.1/diagnostics-16-01812-g001.jpg | How a pulse oximeter separates arterial blood and its two colours (Figure 1) | Diagram: Diagnostics 2026;16(12):1812, reproduced there from J Biomed Opt 2024, via PMC | bfe16c6ffd56d5eec84578deea897b6115a14b550fdce3010f48c1e32afba1c3 |
| eeg-propofol-burst-suppression | https://pmc-oa-opendata.s3.amazonaws.com/PMC8222661.1/fpsyg-12-673529-g001.jpg | EEG as propofol deepens: awake, asleep, burst suppression (Figure 1) | EEG: Front Psychol 2021;12:673529, CC BY 4.0, via PMC | 73989621063fa2e8c7cca2e81500c95bbfeb5c47f9bdd40ada67d7e13518d5ca |

## Drawings wanted

- A sudden fall in end-tidal carbon dioxide (embolism, cardiac arrest) on a slow trend, beside a slow rise (malignant hyperthermia), after `b-rm-shapes`.

## Coverage map

- Capnography, sustained trace, gas analysis -> `h-rm-co2`
- Oximetry, carbon monoxide, methaemoglobin -> `h-rm-spo2`
- Processed EEG, evoked potentials, near-infrared -> `h-rm-brain`
- Temperature, relaxant monitor, urine, desaturation -> `h-rm-rest`
- Twitch patterns -> neuromuscular blocking notes
- Temperature control -> hypothermia note
- Added: introduction, what a normal wave proves, first action for each shape, why each monitor misleads, purpose of temperature and twitch monitoring

## Verify

- Review, 25 Dec 2026 (second agent, not the writer).
- Confirmed: sustained trace, 7 breaths, 7.5 mmHg (PUMA, PMC13178821, PMC11237171); methylene blue 1 to 2 mg/kg over 5 to 10 minutes (PMC13570158; 5 to 30 minutes in PMC11542940); darker skin 0.6 to 1.5 points higher (PMC12801414); ENGAGES and ENGAGES-Canada, no less delirium (PMC13869839); 0.7 MAC (PMC6053885); 20% fall in cerebral oximetry (PMC13388295); carbon monoxide half-life about 300 and under 90 minutes (PMC13725040); processed EEG with intravenous anaesthesia and relaxant, quantitative relaxant monitoring, temperature before and every 30 minutes (Association of Anaesthetists 2021, read); Indian standard of 2007 on oximetry and carbon dioxide (PMC3141143).
- Corrected: core temperature "in anaesthetics over 30 minutes" to before induction and every 30 minutes (agrees with the hypothermia note); "large trials disagree" on burst suppression to no reduction in delirium; dark skin "a few points" to a point or two.
- Removed: that oximeters are in nearly every Indian theatre and capnographs are not (no survey found).
- Checked in sources, 26 Dec 2026:
  - Sensory signal alert, 50% height or 10% delay: confirmed. Surgical innovations in neurofibromatosis tumours, 2026, PMC13806061.
  - Volatile limits for evoked potentials: confirmed. Neurophysiological monitoring during surgery on the central nervous system, 2015, PMC13524422: 0.5 MAC for motor, up to 0.8 MAC for sensory signals. Low-dose volatile still weakens motor signals (2025, PMC12326568).
  - Neurophysiology society reference: confirmed. Macdonald, Intraoperative motor evoked potential monitoring: a position statement by the American Society of Neurophysiological Monitoring, Clin Neurophysiol 2013, PMID 24055297.
  - Ketamine 0.5 mg/kg raises the index: confirmed. Effect of ketamine on the bispectral index during propofol and remifentanil, 2025, PMC12063679: over 60 at 4.4 min after about 0.57 mg/kg, peak at 16 min.
- Depth and pictures pass, 26 Dec 2026 (writer):
  - Confirmed: the eye fails to see fade above a ratio of 0.4 (PMC13124264).
  - Confirmed: cold causes coagulopathy, wound infection and slow waking (PMC13477116).
  - Arithmetic: 35 to 45 mmHg is 4.7 to 6.0 kPa.
  - No dose, limit or answer key was changed.
- Review of the deepened text, 26 Dec 2026 (second agent, not the writer). Every picture downloaded, hash and size matched, licence read, looked at.
  - New text agrees with the checked text; both sets of capnograms agree with the captions in their paper (PMC11024230).
  - Added: plain meaning of train-of-four, PaO2, co-oximetry and G6PD at first use. No dose, limit or answer key changed.
