# Media plan: mitral stenosis, cause, signs and grading (MS topic 1 of 2)

Harrison's 21e ch. 263 (pp. 1991-1994). One picture placed, no video, no active lesson (none in this chapter:
the grading and the PTMC decision read better as a table and an algorithm than as steps).

- `h-msd-cause`: none. Causes and mimics are a table; a photo of a rheumatic valve would add little over the echo.
- `h-msd-patho`: none. The pressure chain is short prose; a pressure diagram would be decorative. (Optional later:
  Decode-style schematic of LA, PA and RV pressures upstream of the valve.)
- `h-msd-clinical`: none placed. A phonocardiogram showing S1, A2, the opening snap and the rumble with
  presystolic accentuation would teach the A2-OS interval; no open-licence tracing found in the time cap. Candidate
  for a redrawn schematic (ADR-0010) or a short auscultation video.
- `h-msd-tests`: picture after `b-msd-echo` (`b-msd-echo-image`): TTE apical view with hockey-stick doming, short-axis
  fish-mouth orifice, and 3D view. A chest X-ray with LA enlargement and an ECG with P mitrale were searched for and
  not found under CC BY in the time cap.

## Pictures to import

| Library id | S3 file URL | Title | Credit | sha256 |
|---|---|---|---|---|
| ms-echo-hockey-fishmouth | https://pmc-oa-opendata.s3.amazonaws.com/PMC13759976.1/ytag821f3.webp | Rheumatic mitral stenosis on echo: hockey-stick doming and fish-mouth orifice (Figure 3) | Echo: Eur Heart J Case Rep 2026;10(11):ytag821, CC BY 4.0, via PMC | e16bf2810f9fd3b18d7e7937bfe46b4fcabf7147959a9daf6da7e9a072e19439 |

Original 1598 x 397 px, WebP. Licence: `license_code` "CC BY" in the PMC OA JSON. The echo frames carry the
scanner's on-screen model label ("EPIQ CVx", small, top banner of panels A and B); no logo, no face. Reviewer: judge
whether that counts as a brand name under the brief; if so, drop the block.

## Drafting notes (builder, 14 Dec 2026)

- `source.pages` is the chapter's whole range; no block-level pages, figure numbers or quotations.
- Scope: aetiology, pathophysiology, clinical, ECG/CXR, echo grading. AF, anticoagulation, intervention and pregnancy
  are in `ms-management`. Secondary prophylaxis is a pointer only (rheumatic fever has its own chapter).

## Verify

1. Severe MS = MVA 1.5 cm² or less, very severe 1.0 or less; PHT 150 / 220 ms (ACC/AHA 2020 stages); ESC 2025
   "clinically significant" at 1.5 cm² or less.
2. Mean gradient "usually under 5" (progressive) and "usually over 10 at a normal heart rate" (severe): ACC/AHA 2020
   dropped the gradient from staging; ESC tables. Wording kept as supportive only.
3. A2-OS thresholds: under about 80 ms severe; over about 100-120 ms mild (textbook values, vary by source).
4. Wilkins score feature descriptors (thickness 4-5 mm normal, over 8-10 mm grade 4) and the cut-off 8 or less.
5. Exercise echo: mean gradient above about 15 mmHg significant (ACC/AHA 2020; ESC uses PASP/gradient).
6. Benzathine penicillin G 1.2 MU every 3 to 4 weeks; duration with moderate/severe RHD: to about 40 or 10 years after
   the last attack, whichever longer (AHA 2009 / WHO 2024; Indian practice every 3 weeks).
7. India block: Saxena A et al., Heart 2011 (echo screening in Indian schoolchildren); REMEDY (Zühlke, Eur Heart J
   2015) Indian enrolment and anticoagulation underuse; GBD 2019 India burden statement kept qualitative; ICMR Jai
   Vigyan Mission name.
8. "About two in three patients are women."
9. Haemoptysis types and Ortner syndrome mechanism.
10. MS often presents in the second or third decade in India ("juvenile MS" under 20).

## Reviewer check (14 Dec 2026, separate agent)

- Picture `ms-echo-hockey-fishmouth`: the small on-screen "EPIQ CVx" model label is a scanner label, not a dominant brand;
  kept (content head's ruling).
- Confirmed: severe ("clinically severe") MS = MVA 1.5 cm² or less (ESC/EACTS 2025 §10.2.1, Fig. 14; ACC/AHA 2020
  stages incl. PHT 150 / 220 ms, very severe 1.0 or less). ESC 2025 low-gradient severe MS = MVA under 1.5, gradient
  under 10, so the gradient wording "usually over 10" stays supportive only.
- Confirmed: ESC 2025 lists rheumatic and degenerative (MAC) MS as both commoner in women; MAC not amenable to PMC
  (no commissural fusion).
- Fixed: "pure MS ... commonest lesion of chronic RHD" reworded so it does not contradict the MR topic (pure MR
  commoner in children and teenagers).
- Fixed: AF trap now says a VKA (ESC 2025: DOACs avoided at MVA 2.0 cm² or less).
- Not independently re-verified (kept as textbook values): A2-OS ms thresholds, Wilkins descriptors, exercise
  gradient over 15 mmHg (ACC/AHA 2020), REMEDY/Saxena details in the India block.
