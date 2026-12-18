Covers ch. 42, 43, pages 278-286

# Media plan: A heart murmur and palpitations: who needs an echo, and catching the rhythm (grouped note, Harrison's 21e ch. 42 and 43)

Wave 3 light note. No pictures, no video, no active lesson. `source.pages` stays within ch. 42 (Approach to the
Patient with a Heart Murmur, 278-285) as the validator requires; the note also draws on ch. 43 (Palpitations, 286).
Only ch. 42 is in book.json.

- `h-mp-murmur`: none, why: murmurs need sound, not pictures; a phonocardiogram schematic would be redrawn art and the
  timing table carries it. A future audio set of murmurs would serve this note and "The cardiac patient: India's
  burden, the JVP, pulses, heart sounds and murmurs" together.
- `h-mp-india`: none, why: an echo still of rheumatic mitral valve belongs to "Mitral stenosis: cause, signs and
  grading".
- `h-mp-palp`: none, why: the ECG patterns (delta wave, long QT, Brugada) are pictured in "The ECG: a reading routine,
  axis, hypertrophy and the patterns that matter" and the SVT notes.

## Drafting notes (builder, 17 Dec 2026)

- Original writing from Harrison's 21e ch. 42 and 43; 2020 ACC/AHA valve guideline (echo indications for murmurs);
  2019 ESC SVT guideline.
- Not repeated, cross-referred by exact title: "The cardiac patient: India's burden, the JVP, pulses, heart sounds and
  murmurs" (grading, splitting, dynamic auscultation); "Aortic stenosis: causes, signs and grading severity";
  "Mitral stenosis: cause, signs and grading"; "Acute rheumatic fever: treatment and penicillin prophylaxis";
  "Diagnosing infective endocarditis and its complications"; "Narrow-complex tachycardia: read it, then stop it";
  "Ventricular ectopics, NSVT and AIVR: when extra beats matter"; "Syncope: is it a faint, why, and who is at risk".
- Tuning: 3 sections, 18 blocks, 4 questions (1, 1, 2), 10 cards (5, 2, 3), 0 pictures, 0 lessons.
  Warm-up: `q-mp-echo`, `q-mp-monitor`.

## Verify

1. ACC/AHA 2020 echo indications: diastolic, continuous, holosystolic, late systolic, ejection-click murmurs, murmurs
   radiating to neck or back, grade >= 3; grade 1-2 midsystolic in asymptomatic young people need none.
2. Most murmurs soften on standing; HCM and MVP louder.
3. Saxena A et al. Heart 2011;97(24):2018-22: echo prevalence about 20 per 1000 vs clinical about 1 per 1000 in
   school children near Delhi (confirm figures; numbers deliberately left out of the note).
4. WHF 2023 echo criteria for RHD (update of 2012 criteria).
5. Monitor by frequency: Holter 24-48 h daily; 7-14 day patch weekly; loop recorder monthly; ILR for rare serious.
6. Lateral T-wave inversion (V5-V6) is not a normal athlete pattern (international athlete ECG criteria 2017).

## Review (reviewer agent, 17 Dec 2026)

Confirmed: 1 (ACC/AHA 2020; ESC/EACTS 2025 VHD guideline keeps TTE as the first test for a suspected valve murmur;
added to source.guidelines); 2 (matches "The cardiac patient..." note: only HCM and MVP louder on standing);
3 (Saxena 2011: ~20.4/1000 echo vs ~0.8/1000 clinical; numbers stay out); 4 (Rwebembera et al., WHF 2023 criteria,
Nat Rev Cardiol 2024); 5 (Raviele et al., EHRA position paper, Europace 2011: Holter for daily, external loop for
less frequent, ILR for rare with serious features; added to sources); 6 (international criteria 2017).
Fixed: q-mp-ms option D explanation now allows the continuous mammary souffle instead of "never diastolic".
Monitor table and SVT wording consistent with "Narrow-complex tachycardia..." and "Ventricular ectopics..." notes.
Uncertain: none.
