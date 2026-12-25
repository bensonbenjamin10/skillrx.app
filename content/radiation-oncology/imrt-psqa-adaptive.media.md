# Media plan: imrt-psqa-adaptive (topic 3 of 3, chapter 10 Conformal and Intensity-Modulated Radiation Therapy Physics, Perez & Brady 8e, PDF pages 940-1013)

The chapter-wide coverage map is in imrt-volumes-reporting.media.md. Programme-level QA (TG-142, TG-100, chart checks, peer review, AERB licensing) is not repeated: it is in qa-tg142-fmea-checks, which this note cross-refers.

## Media per section

- `h-qa-commission`: none. Wanted later: photo of an anthropomorphic end-to-end phantom (CC BY), no brand names.
- `h-qa-psqa`: none placed. Wanted later: a CC BY gamma map from an array or EPID measurement with the failing points shown (Europe PMC search on "gamma index patient-specific quality assurance" gave only niche detector studies); or a drawn diagram of the gamma ellipse (to draw).
- `h-qa-treat`: none; text only.
- `h-qa-art`: none placed. Wanted later: a CC BY pair of planning CT and mid-course CBCT showing head and neck shrinkage with contours.

## Drafting notes (builder, 22 Dec 2026)

- Source: licensed Perez 8e ch 10 (read once). Gamma, TG-218, TG-119, IROC and adaptive types and evidence added from named primary sources; the chapter mentions online ART QA (secondary calculation and rules engine, Noel and Acharya) and the decline of measurement PSQA, which are kept.

## Verify

1. TG-218: 3%/2 mm, 10% threshold, global, absolute, true composite or perpendicular field by field; tolerance 95%, action 90%.
2. IROC head and neck phantom: criteria 7%/4 mm; "roughly one in six failed" in Molineu 2013 (about 18%); Kry 2014 finding that local QA passed most IROC-failed plans.
3. Nelms 2011: pass rates poorly predict DVH errors.
4. RO-ILS: about one-third of events in planning and plan review (chapter, ref 163).
5. MIRAGE (Kishan, JAMA Oncol 2023): acute grade ≥2 GU 24.4% vs 43.4%; GI 0% vs 10.5%; margins 2 vs 4 mm.
6. SMART (Parikh, Pract Radiat Oncol 2023): 50 Gy in 5 fractions, low serious GI toxicity (no number given).
7. Online ART session 20 to 60 minutes or more (typical reported range).
8. Noel 2014 Med Phys 41:081717 citation details.
9. TG-219 (Zhu, Med Phys 2021) and MPPG 11.a year as stated in qa-tg142-fmea-checks (2021).

## Review (independent reviewer, 22 Dec 2026)

Web search was not available in this pass (search budget used up); nothing below was checked on the web. Items are **unchecked** unless the licensed chapter confirms them.

1. TG-218 (3%/2 mm, 10% threshold, global, absolute, true composite or perpendicular field by field; tolerance 95%, action 90%): **unchecked** (not in the chapter; agrees with the reviewer's recall of Miften 2018). Gamma arithmetic checked: √(0.25 + 0.444) = 0.83; linear sum 1.17. **Web check 22 Dec:** checked. Miften M et al., Med Phys 2018;45(4):e53-e83: arrays calibrated for absolute dose (report section 4.D); true composite, global normalisation, 10% threshold, 3%/2 mm, universal tolerance 95% and action 90% (as applied in an AAPM 2019 abstract, programAbs aid=44002, and PMC11163510). The note agrees; no change.
2. IROC 7%/4 mm and **Molineu 2013** "roughly one in six failed": **unchecked**. Cause softened to "often traced to the beam model or dose calculation" because the stronger "mostly beam modelling" could not be checked. Kry 2014: unchecked. **Web check 22 Dec:** Molineu checked; **corrected**. Molineu A et al., Med Phys 2013;40(2):022101 (PMC3555917): ±7% dose and 4 mm DTA; 210 of 1,139 irradiations (18.4%) failed, so "one in six" is now "about 18% (nearly one in five)"; causes included wrong output factors or depth dose data in the TPS and poor beam modelling, so b-qa-e2e now says "dosimetry data or the beam model in the planning system". Kry 2014 still unchecked.
3. Nelms 2011: unchecked.
4. **RO-ILS** about one-third of events in planning and plan review: confirmed in the chapter (its ref 163, Hoopes, Pract Radiat Oncol 2015;5:312-318); not checked against Hoopes itself.
5. **MIRAGE** (24.4% vs 43.4% acute grade ≥2 GU; 2 vs 4 mm): **unchecked**. **Web check 22 Dec:** checked. Kishan AU et al., JAMA Oncol 2023;9(3) (PMC9857817): 156 randomised, 40 Gy in 5 fractions, PTV margin 2 mm (MRI) vs 4 mm (CT); acute grade ≥2 GU 24.4% vs 43.4%, GI 0% vs 10.5%. The note agrees; no change.
6. SMART 50 Gy/5: unchecked.
7. Online ART session length: unchecked.
8. Noel 2014, Med Phys 41(8):081717: confirmed in the chapter's reference list; Acharya IJROBP 2016 is the first clinical use.
9. MPPG 11.a (Xia, JACMP 2021) and TG-275 (Ford, Med Phys 2020): confirmed in the chapter. TG-219: unchecked.
Changes: MPPG 5 now names 5.b (2022), as in the chapter (b-qa-tps, c-qa-mppg5); therapist new-start check, ODI/CBCT depth check and verification set-up for new techniques added (b-qa-review, b-qa-rv), which the chapter teaches and the note had missed; 3%/3 mm sentence softened; q-qa-rv reference named (IAEA Human Health Reports No. 7, 2013, unchecked title).
