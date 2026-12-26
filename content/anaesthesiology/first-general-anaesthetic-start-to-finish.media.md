# Media plan: Your first general anaesthetic, from start to finish (Morgan & Mikhail 7e, chapter 1)

- `h-ga-what`: none. Tables and prose.
- `h-ga-ready`: none.
- `h-ga-in`: none. The steps are a list.
- `h-ga-keep`: a monitor screen (`b-ga-scanpic`).
- `h-ga-out`: none.

## Pictures to import

| Library id | File | Title | Credit | sha256 |
|---|---|---|---|---|
| theatre-monitor-screen-numbered-photo | https://pmc-oa-opendata.s3.amazonaws.com/PMC9149329.1/12871_2022_1705_Fig1_HTML.jpg | The screen of a theatre monitor, with each value numbered (Figure 1) | Photo: BMC Anesthesiol 2022;22:167, CC BY 4.0, via PMC | 80ae7a1aef50d1c308df64436844c4c4da92f3544075983e9333aad2f38a45c7 |

## Drawings wanted

- A labelled drug tray for one adult: syringes in the order of use, each with name and strength, after `b-ga-tray`. The PMC photograph found is 539 px and handwritten.

## Coverage map

- Four jobs, balanced anaesthesia, three phases, words (capnograph, PEEP, MAC, train-of-four) -> `h-ga-what`
- Room set-up, suction, drug tray for 60 kg, dose in the frail, sign in, fasting, antibiotic time -> `h-ga-ready`
- Induction, ventilator settings, first fall in pressure -> `h-ga-in`
- Five-minute scan, depth, warming, pain and vomiting plan, change on the monitor, calling for help -> `h-ga-keep`
- Reversal by the monitor, extubation steps, laryngospasm, handover, India -> `h-ga-out`
- Left to other notes: machine check, airway skills, difficult airway, rapid sequence, each drug in depth

## Verify

- Depth and pictures pass, 26 Dec 2026 (writer):
  - Arithmetic: 4.3 kPa is 32 mmHg.
- Review of the deepened text, 26 Dec 2026 (second agent, not the writer). Every picture downloaded, hash and size matched, licence read, looked at.
  - First fact check of the whole note. All doses agree with `DOSES.md` (fentanyl as in the opioid note).
  - Confirmed: end-tidal oxygen 90%, 20 degrees head up, seven breaths of sustained carbon dioxide, no carbon dioxide means wrong place (AIDAA 2025, PMC12643155, quoting PUMA 2022).
  - Confirmed: fasting 6 h food, 2 h clear fluid; dexamethasone 4 to 8 mg, ondansetron 4 mg; mean pressure 60 to 65 (`DOSES.md`, cardiovascular physiology note).
  - Confirmed: bite block for an awake extubation (AIDAA extubation guideline 2025, PMC12643154).
  - Corrected: neostigmine 0.04 mg/kg was given for any ratio of 0.4 or more; now 0.4 to 0.6 only (`DOSES.md`). Keep the patient asleep until the ratio is 0.9.
  - Corrected: tube out "as they breathe out or at the top of a breath" contradicted itself; now at the top of a breath in.
  - Corrected: a lost carbon dioxide trace now also means "feel a pulse".
  - Removed: "Nobody has been harmed by those two minutes". Added what to do if the larynx closes.
  - Added: fasting times, antibiotic within 60 minutes, warming, bite roll, sevoflurane 1 MAC about 2% at 40 years (agrees with the machine note; age fall in `DOSES.md`).
  - UNCHECKED, standard teaching: fentanyl peak 3 to 5 minutes; propofol wears off in 5 to 10 minutes; rocuronium 0.6 mg/kg lasts 30 to 45 minutes; pressure every 2 to 3 minutes for the first ten; first settings of 12 breaths and PEEP 5; extubation at the top of a breath; half the induction dose in the frail.
