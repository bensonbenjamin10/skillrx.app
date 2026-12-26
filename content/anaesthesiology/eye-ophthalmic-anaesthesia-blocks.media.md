# Media plan: Anaesthesia for the eye (Morgan & Mikhail 7e, chapter 36)

- `h-ey-iop`: none. What moves eye pressure is a table.
- `h-ey-block`: diagram of sub-Tenon and in-cone spread; CT of blood behind the eye.
- `h-ey-ga`: diagram of the oculocardiac reflex.

## Pictures to import

| Library id | File | Title | Credit | sha256 |
| --- | --- | --- | --- | --- |
| subtenon-retrobulbar-spread-diagram | https://pmc-oa-opendata.s3.amazonaws.com/PMC8749498.1/fmj-7-105-g001.jpg | Sub-Tenon and retrobulbar spread of local anaesthetic (Figure 1) | Diagram: Fujita Med J 2021;7(3):105-9, CC BY 4.0, via PMC | 36c636350e87ee0108c56526d5c5711ab2a3c29ba4460e94eecd12aec2c5b74e |
| orbital-compartment-guitar-pick-ct | https://pmc-oa-opendata.s3.amazonaws.com/PMC6075486.1/cpcem-02-268-g001.jpg | CT: orbital compartment syndrome with a tented globe (Image 1) | Scan: Clin Pract Cases Emerg Med 2018;2(3):268-9, CC BY 4.0, via PMC | 7e44179a5905f8165b44dab699e43d16cfef3637cf1bd42856e6752eccb312d1 |
| oculocardiac-reflex-path | https://pmc-oa-opendata.s3.amazonaws.com/PMC11337609.1/CCR-20-E290424229476_F10.jpg | The oculocardiac reflex (Figure 10) | Diagram: Curr Cardiol Rev 2024;20(5):E290424229476, CC BY 4.0, via PMC | e9638367642fc9f9062bf7bcbeca0ebf135a1f9cf54650488f3e3440dae7073f |

## Drawings wanted

- After `ey-stdo`: front view of a right eye looking up and out, with the cut in the lower inner quadrant 5 mm from the edge of the cornea, and a side view of the curved cannula following the eyeball. Labels: cornea, limbus, medial and inferior rectus, Tenon's capsule, sclera, cannula.

## Coverage map

- Eye pressure, open globe, smooth waking -> `h-ey-iop`
- Drops, sub-Tenon, peribulbar, retrobulbar, mix, complications, blood thinners -> `h-ey-block`
- Oculocardiac reflex, squint, gas bubble, drops that reach the body, choice -> `h-ey-ga`
- Nausea score and child doses -> the adjuncts note; canthotomy detail -> content/surgery/eyeorbit-red-eye-trauma-proptosis.json
- Active lesson -> left out: the algorithm carries the decision
- Added 26 Dec 2026: introduction, anatomy of the cone and Tenon's capsule, sub-Tenon block step by step, how each complication shows itself, sharing the face with the surgeon -> all sections

## Verify

- Second writing pass, 26 Dec 2026 (depth and pictures; reviewed, see below):
  - Confirmed: sub-Tenon cut in the lower inner quadrant about 5 mm from the limbus, blunt curved cannula (PMC5141624, 2016; PMC10228847, 2023; PMC13302358, 2026 gives 5 to 7 mm).
  - Standard teaching, no open source read: waiting 5 to 10 minutes and testing movement; gentle pressure after the block.
  - The reflex diagram spells "ophthalmic" and "arrhythmias" wrongly; the path itself is right.
  - No dose, limit or answer key was changed.
- Review, 26 Dec 2026 (second agent, not the writer).
- Guideline: the 2012 joint document is still the current one; the RCoA 2025 ophthalmic chapter cites it and no newer joint guideline was found.
- Confirmed: sub-Tenon 3 to 5 mL and little pressure rise up to 5 mL (PMC3417980, EyeWiki); peribulbar needle 25 mm, long eyes from 26 mm (PMC3658342, PMC5100477); brainstem spread, signs and recovery (PMC5100477); drip before any sharp needle block (RCoA 2025, 3.17); suxamethonium and open eye (US label), rise 6 to 8 mmHg over within about 6 minutes (PMC12129440; one paper gives 10 to 20); SF6 1 to 2 weeks, C3F8 6 to 8 weeks (PMC12031774); blindness from nitrous oxide 37 days after surgery (Eye 2004 abstract), RCOphth alert 2018 (title read); phenylephrine 10% (PMC12969749); New York State guideline (Anesthesiology 2000, title read); reflex 37 to 71% in children (PMC13893471, PMC13532649) and first step (PMC13842414); atropine 0.01 to 0.03 mg/kg (US label).
- Corrected: "2 to 8 weeks" for every gas split by gas; "every eye block needs a drip" is now every needle block; brainstem recovery "1 to 3 hours" is now "usually within hours"; "up to 80% vomit" is now "more than half may"; squint alone as a malignant hyperthermia risk; the Quick Reference Handbook as a source for the open eye.
- Added: open eye in casualty, block mix and gaze, retrobulbar haemorrhage, oculocardiac and phenylephrine questions.
- Sources for the open facts, 26 Dec 2026:
- Confirmed: Cough raises eye pressure 30 to 40 mmHg. Cunningham and Barry 1986, https://link.springer.com/content/pdf/10.1007/BF03010831.pdf (34 to 40 for a cough; no figure for vomiting).
- Confirmed: Peribulbar 5 to 10 mL. EyeWiki, Anesthesia in Vitreoretinal Surgery, https://eyewiki.aao.org/Anesthesia_in_Vitreoretinal_Surgery.
- Confirmed: Retrobulbar 2 to 4 mL. NYSORA, ophthalmic surgery (2 to 4 mL classic; 3 to 5 mL also quoted).
- Confirmed: Nitrous oxide off 15 minutes before the gas. PMC2696718; Briggs, Eye 1997.
- Confirmed: Lignocaine 1 to 1.5 mg/kg before extubation. OpenAnesthesia, ocular trauma, https://www.openanesthesia.org/keywords/ocular-trauma/ (1 to 2 mg/kg); PMC13195052, 2026 (1.5 mg/kg).
- Reworded: Deaths after a beta blocker for phenylephrine. Phenylephrine toxicity and labetalol use, https://www.cambridge.org/core/product/0B2D90E814F1E911413D38DE0C3DB116/core-reader (labetalol given in all three cases that arrested; a child of 4 died after topical phenylephrine). Change: question rule now says exactly that; the advice is the same.
- Second check, 26 Dec 2026: "On a raw surface" taken out: the source only says topical phenylephrine.
- Review of the second writing pass, 26 Dec 2026 (another agent than the writer):
  - Corrected: time to lasting loss of sight "about 90 minutes" is now 60 to 90 (PMC12513446, 2025; other papers say 60 to 100 or 120, PMC13037910, PMC13691131).
  - Added: what lateral canthotomy is, in `ey-blockx`, because a question asked for it and the note had not explained it. The caption of the CT gave the answer away and was changed; the two block questions changed places.
  - Confirmed: lower inner cut 5 to 7 mm from the limbus, blunt cannula along the globe without resistance (PMC13302358, 2026; PMC12771858, 2025).
  - Three pictures looked at. The green and red arrows in the CT are now in the alt text.
