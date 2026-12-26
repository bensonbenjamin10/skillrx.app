# Anaesthesiology notes: status, 26 Dec 2026

- **What:** notes that follow the chapters of Morgan & Mikhail's Clinical Anesthesiology 7e (`content/anaesthesiology`), written without
  the book, on Benson's request of 25 Dec 2026 to do the departments with the most seats next. The coordinator chose the book;
  Benson may change it.
- **Done:** the contents file (59 chapters) and 58 notes; chapters by note are in each file.  Each was checked by a separate agent.
- **Next:** every planned note is written and reviewed (chapter 1, on the specialty itself, has none by choice). What is left is loading, below.
  The sources, dose sheet and tools are in `content/chapter-maps/anaes-run/` in the project's shared files; edit the `.note` there, never only the JSON.
- **Known clashes in other subjects, not edited here:** `content/medicine/net-gep-neuroendocrine.json` gives octreotide first in carcinoid
  crisis (ours: vasopressor first); the surgery spine note allows suxamethonium until 48 hours after injury (ours: 24); the surgery and medicine
  transfusion notes predate the 2025 AABB advice for an acute infarct.
- **Loaded:** on 26 Dec 2026, on Benson's yes, the book and its 59 chapters went on staging (chapters by SQL, with an audit row) and 57 notes were
  loaded as drafts. `cardiac-arrest-cpr-theatre` was refused, as one of its other names repeated the chapter's own; fixed, it loads once the server carries
  the fix. **Nothing is live.** Benson publishes.
- **Left out on purpose:** the atropine regimen for organophosphate poisoning (the autonomic note does not teach it).

## Confirmation pass, 26 Dec 2026

On Benson's word ("use standard sources and confirm"), every fact left open was checked against guidelines, drug labels, open papers and teaching
sites: 262 facts, about 205 confirmed as written, the rest corrected, softened or taken out, and those below left. A separate agent then reviewed every
correction. The `.media.md` file of each note names its sources; the tables are in `content/chapter-maps/anaes-run/confirm/` in the shared files.
The same pass put back the title above each list, which the compiler had dropped. **Next:** put the corrected notes on staging as drafts; Benson publishes.

## Facts still not confirmed against a source (kept, as no harm rests on them)

- airway 1: DAS 2025 full text. charts and action cards read only
- autonomic: 0.25 trigger for steroids. PMC13845591: no single threshold is evidence-based
- circuits: Bag without reservoir 40 to 60%. only a general website
- `cvphys-heart-vessels-for-anaesthesia`: Ejection fraction 55 to 70%. not looked up in a source for this range
- `day-surgery-non-theatre-sedation`: Scan if no urine by 4 to 6 hours. time not seen in a source
- `day-surgery-non-theatre-sedation`: 24 hours: no signing, no lone care of a child. not in the guideline text read
- `endo-diabetes-thyroid-phaeo-steroid`: Steroids hidden in "joint powders" in India. steroid found in an unlabelled powder in Malaysia (PMC4267039, 2009); no Indian report read
- `kidney-aki-dialysis-anaesthesia`: Potassium over 6: planned surgery waits. no guideline gives 6 as a limit; safe to keep: it is stricter than the Edinburgh 6.5 and is marked as common practice
- `la-local-anaesthetics-toxicity`: Durations of action. chloroprocaine up to 60 min seen in the US label; the ranges for lignocaine, prilocaine and plexus bupivacaine not seen; safe to keep: common teaching, not a dose or limit
- `nerve-blocks-leg-trunk`: Which blocks ASRA 2025 itself names as deep. full text is behind a login; safe to keep: the list is the cautious one
- `nerve-blocks-principles-safety-arm`: Exact ASRA 2025 wording on surface blocks. full text is behind a login; safe to keep: agrees with the review above
- `neurax-spinal-epidural-technique`: Bupivacaine figure for babies under 6 months. none given in the note, which only says to use less; safe
- `opi-opioids-nsaids-paracetamol`: Peak time of pethidine, 5 to 15 min. no source found. Safe to keep: no dose or limit rests on it, and the note advises against the drug on the ward
- `pkpd-pharmacology-for-anaesthesia`: Propofol half-time under 25 min after 2 h. exact figure not seen. Safe to keep: Deranged Physiology, quoting a textbook, puts even the longest at about 20 min, and no dose rests on it
- `safety-quality-crisis-teamwork`: Treatment of intrathecal tranexamic acid. No trial or guideline found; case reports only
- `theatre-safety-gases-fire-electricity`: Ether and chloroform in India by the late 1840s. Only a teaching slide found (ether, Calcutta, 22 March 1847)
- `vol-inhalation-anaesthetics-mac`: Halothane and adrenaline, 1.5 micrograms/kg. No source seen for the limit itself; the product text only says to restrict the dose
