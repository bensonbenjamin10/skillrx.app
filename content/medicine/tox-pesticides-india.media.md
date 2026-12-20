# Media plan: organophosphates, phosphide, paraquat, methanol and oleander (topic 3 of 3, Harrison's 21e ch. 459)

One line per level-1 section: the media it carries, or none and why. 1 picture placed, no video, and the chapter's
one active lesson (`b-tox-op-lesson`: a farmer with organophosphate poisoning, from the trolley to the intermediate
syndrome on day 3).

- `h-tox-op`: none placed; the active lesson is the media for this section. A photograph of fasciculations or a
  pinpoint pupil was wanted. A Europe PMC search for open-access clinical photographs of organophosphate miosis
  returned no hits at all, so none was placed.
- `h-tox-alp`: none. A photograph of a fumigant tablet or a tablet packet would carry a brand name, which the picture
  rules exclude, and it teaches nothing clinical. The silver nitrate paper test is one line of text.
- `h-tox-paraquat`: none placed. The teaching picture here is the caustic tongue and oropharyngeal ulceration
  ("paraquat tongue") or the serial chest CT of fibrosis. Two candidates were looked at and rejected:
  PMC12695688 Fig 1 (Clin Case Rep 2025, CC BY) shows the lesions well but the frame includes the nose, lips and chin
  of an identifiable patient; PMC13646110 (Front Pharmacol 2026, CC BY) is a multi-panel strip of oral photographs of
  a pregnant patient, again with identifiable features. Both were rejected on the identifiable-face rule.
- `h-tox-methanol`: one picture. `b-tox-me-ct-image` after `b-tox-me-clin`: non-contrast brain CT with symmetrical
  putaminal low attenuation. Teaches the imaging signature of methanol, which prose only names.
- `h-tox-oleander`: none placed. A photograph of the seed ("lucky nut") beside the fruit would help a learner
  recognise the plant. Two open-licence candidates were rejected on size: PMC13517969 Image 1 (CC BY) is 500 x 441 px,
  under the 640 px long side; PMC10776454 Fig 1 (Cureus 2023, CC BY) is a three-panel strip 750 x 233 px, each panel
  too small to teach. An ECG of complete heart block from oleander was looked for; the available figures are small
  single-lead crops.

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
| --- | --- | --- | --- | --- |
| tox-methanol-putaminal-ct | https://pmc-oa-opendata.s3.amazonaws.com/PMC13527635.1/CRRA-2026-9972530-g001.webp | Bilateral putaminal necrosis on non-contrast brain CT in methanol poisoning (Figure 1) | CT: Case Rep Radiol 2026;2026:9972530, CC BY 4.0, via PMC | 215cd54e8c440b07aef27df0e79a3e645b31eb8817faafb524f7f912b1065c7a |

Licence read from the PMC open-data JSON for PMC13527635.1 (`license_code` "CC BY"). WebP, 600 x 834 px, an axial
head CT with yellow arrows, no brand name, no face. The sha256 does not appear in any other note (grep of
content/medicine, 15 Dec 2026). Source article: "Advanced Imaging in Methanol Toxicity: Bilateral Putaminal Necrosis
and Frontal-Occipital Ischemia - A Case Report", Case Rep Radiol 2026.

## Drafting notes (builder, 15 Dec 2026)

- Source: Harrison's 21e ch. 459, pages 3582 to 3595 (whole chapter range). Original writing; guidelines and trials
  named only, no block-level pages or figure references.
- Tuning: 5 sections, 41 blocks, 6 questions (2, 1, 1, 1, 1), 22 cards (5, 4, 4, 5, 4), 1 picture, 1 active lesson
  (5 steps, 7 minutes, closing its section). Warm-up: `q-tox-op-atropine`, `q-tox-paraquat-oxygen`.
- Scope: the general approach, decontamination rules and the antidote table are in `tox-approach`; paracetamol,
  opioids and benzodiazepines in `tox-paracetamol-opioids`. Atropine endpoints are stated here only, so the two
  notes cannot disagree.

## Verify

1. Atropine: starting bolus 1.8 to 3 mg, doubling every 5 minutes, endpoints (clear chest, dry axillae, heart rate
   above 80, systolic above 80 mmHg), and the maintenance infusion at 10 to 20% of the total loading dose per hour.
2. Pralidoxime: the WHO regimen (30 mg/kg over 20 to 30 minutes, then 8 mg/kg/h), the Sri Lankan randomised trial
   (Eddleston, PLoS Med 2009) finding no benefit, the Indian high-dose trial (Pawar et al, Lancet 2006) suggesting
   benefit, and the current Cochrane conclusion.
3. Intermediate syndrome timing (24 to 96 hours) and muscle groups; OPIDN at 2 to 3 weeks.
4. The drugs to avoid: succinylcholine, morphine, phenothiazines, aminophylline. Check whether current guidance
   still advises caution about atropine before oxygenation, which this note rejects.
5. Aluminium phosphide: that a fresh 3 g tablet can be fatal, the garlic or decaying fish odour, the silver nitrate
   paper test, and reported case fatality of roughly a third to two thirds in Indian series.
6. Aluminium phosphide regulation: the statement that 3 g tablets are restricted to licensed pest control users, and
   whether reported cases have fallen since. Name the CIBRC order and year if confirmed.
7. Unproven phosphide treatments named (potassium permanganate lavage, coconut oil, magnesium sulfate,
   N-acetylcysteine, lipid emulsion, intra-aortic balloon pump, ECMO): check none is stated as recommended.
8. Paraquat: the polyamine transporter uptake into type II pneumocytes, the oxygen threshold (saturation below about
   88 to 90%), the fibrosis window (days 5 to 14), the urine sodium dithionite test, and Fuller's earth dosing if a
   dose should be given.
9. Paraquat regulation in India: that it is restricted to trained applicators, and Kerala's move to prohibit sale.
   Confirm the current status and date before sign-off.
10. Methanol: the 12 to 24 hour latent period, fomepizole 15 mg/kg then 10 mg/kg 12-hourly, ethanol target blood
    level 100 to 150 mg/dL, folinic acid 50 mg every 4 to 6 hours, and dialysis indications.
11. Methanol picture: that the CT described (bilateral putaminal low attenuation with frontal subcortical change) is
    what the figure shows, and that alt text and caption match it.
12. Oleander: that hyperkalaemia predicts death, the Lancet 2000 Fab trial result, and the Lancet 2008 multiple-dose
    charcoal trial finding no benefit (the earlier 2003 single-centre trial was positive; the note says the evidence
    conflicts).
13. The calcium question in glycoside toxicity: the traditional avoidance and the newer case series questioning it.
    Check the wording stays on the safe side.
14. The claim that restricting the most toxic pesticides reduced suicide mortality in Sri Lanka (Gunnell, Knipe and
    colleagues) and the implication drawn for India.

## Verify: reviewer's record (15 Dec 2026)

Confirmed as written: atropine 1.8 to 3 mg doubled every 5 minutes to a clear chest, dry axillae, heart rate above 80
and systolic above 80 mmHg, then 10 to 20% of the loading dose per hour (WHO guidance and the Eddleston
atropinisation protocol); pralidoxime 30 mg/kg over 20 to 30 minutes then about 8 mg/kg/h (WHO), with the Sri Lankan
randomised trial showing no benefit and a trend to harm (Eddleston, PLoS Med 2009, PMID 19564902), the Indian
high-dose trial suggesting benefit (Pawar, Lancet 2006) and Cochrane finding the evidence insufficient; intermediate
syndrome at 24 to 96 hours and delayed polyneuropathy at 2 to 3 weeks; succinylcholine, morphine, phenothiazines and
aminophylline avoided, and atropine not withheld while oxygen is arranged; aluminium phosphide mechanism, garlic or
decaying fish odour, silver nitrate paper test, case fatality of roughly a third to two thirds, and the unproven
treatments all stated as unproven; paraquat uptake through the polyamine transporter, the 88 to 90% oxygen
threshold, fibrosis at days 5 to 14, urine sodium dithionite test, charcoal or Fuller's earth early; methanol latent
period 12 to 24 hours, fomepizole 15 mg/kg then 10 mg/kg 12-hourly, ethanol 100 to 150 mg/dL, folinic acid 50 mg
every 4 to 6 hours, dialysis indications; oleander hyperkalaemia as the best predictor of death, Fab fragments
(Eddleston, Lancet 2000) effective, the 2008 multiple-dose charcoal trial negative against the positive 2003
single-centre trial, so the note says the evidence conflicts; the calcium wording left on the safe side; the Sri
Lankan restriction evidence.

Fixed:
- Paraquat India block was out of date. It said paraquat is restricted and that Kerala "has moved to prohibit its
  sale". The central government banned paraquat dichloride outright by order S.O. 5234(E) of 22 September 2026
  (final order after draft S.O. 3800(E) of 10 July 2026), cancelling all registrations under section 9 of the
  Insecticides Act 1968. Rewritten, with the point that stock already in circulation still poisons people, and the
  source replaced with that order.
- Aluminium phosphide regulation was imprecise and carried an unverifiable claim that reported cases have fallen.
  The 3 g tablet tube packs (10 and 20 tablets) are banned completely, and the other formulations are restricted to
  government agencies and licensed pest control operators under approved expert supervision. Reworded to that, and
  the "cases have fallen" claim removed.

Still uncertain: whether a phase-out period applies to paraquat stock already in the distribution chain; the Gazette
order does not say, so the note claims nothing about it.
