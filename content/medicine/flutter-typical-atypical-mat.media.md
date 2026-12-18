# Media plan: flutter-typical-atypical-mat (chapter 250, topic 1 of 1)

One line per level-1 section: what media it has, or none and why (`docs/agents/content-media.md` §1). 1 picture
placed, no video, no active lesson (the chapter is 4 pages; its decisions are carried by the algorithm block).

- `h-flut-ecg`: one picture, `b-flut-ecg-image` after `b-flut-ecg-table` (kind scan): a 12-lead ECG of typical
  counterclockwise flutter with 4:1 conduction, the sawtooth boxed on the lead II strip. Teaches the sign the whole
  topic turns on. A second candidate (PMC12514420 Figure 3, an adenosine strip unmasking flutter) was rejected: it
  carries a hospital's name on the trace.
- `h-flut-acute`: none. Cardioversion and anticoagulation are decisions, held by the algorithm `b-flut-algo`.
- `h-flut-ablate`: none. A CTI ablation map would be decorative for this audience without a labelled redraw; a
  Decode-style schematic of the right atrial circuit and the isthmus line could be added later.
- `h-flut-mat`: none found in the time cap. A clear MAT rhythm strip with three P shapes would teach well; left for
  a later pass.

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
| --- | --- | --- | --- | --- |
| flutter-typical-ecg-4to1 | https://pmc-oa-opendata.s3.amazonaws.com/PMC13560461.1/cureus-0018-00000114337-i01.webp | Twelve-lead ECG of typical atrial flutter with 4:1 conduction (Figure 1) | ECG: Cureus 2026;18(8):e114337, CC BY 4.0, via PMC | 50c06669fb51bdc4c8baa0258a217a4c92e09b17315b628126c6dcc8970aeb5a |

Licence read from the S3 article JSON: `license_code` "CC BY". 1600 x 681 px. No faces or brand names.

## Drafting notes (builder, 17 Dec 2026)

- Source: Harrison's 21e chapter 250; `source.pages` is the whole chapter, 1899 to 1902. No block-level pages, figure
  numbers or quotations.
- Cross-references: anticoagulation is taught once, in `af-stroke-prevention`, and only restated here; AF rhythm and
  rate control in `af-mechanisms-rhythm`; adenosine and regular SVT in `svt-approach`; incisional flutter after
  congenital heart surgery in `achd-adult-congenital`.
- Tuning: 4 sections, 31 blocks, 8 questions (2, 2, 2, 2), 14 cards (4, 4, 3, 3), 1 picture. Warm-up `q-flut-150`,
  `q-flut-anticoag`.

## Verify

1. Flutter atrial rate 250 to 350 (typically about 300); counterclockwise ECG polarity (negative in II, III, aVF;
   positive in V1) and clockwise the reverse.
2. Biphasic energy for flutter "50 to 100 J often enough" (ERC 2025 suggests lower energies for flutter than AF;
   check the stated figure).
3. Ibutilide: higher conversion in flutter than AF; monitor for at least 4 hours after infusion.
4. ESC 2024 uses CHA2DS2-VA (sex removed); ACC/AHA 2023 keeps CHA2DS2-VASc. Flutter anticoagulated as AF (ESC 2019
   SVT, ESC 2024 AF).
5. CTI ablation success over 90%; ESC 2019 SVT: ablation for recurrent symptomatic CTI-dependent flutter (I), and
   considered after a first episode (IIa). AF after CTI ablation "in a large share" (reported 20 to over 50% over
   years); left unquantified.
6. MAT: IV magnesium effective even with normal serum magnesium; verapamil or metoprolol for rate (ACC/AHA 2015
   SVT); DC cardioversion ineffective.
7. INVICTUS (Connolly, NEJM 2022): VKA superior to rivaroxaban in RHD-associated AF; Indian enrolment.

## Review (reviewer agent, 17 Dec 2026)

Picture: viewed; typical flutter, 4:1, negative sawtooth in II, III, aVF, purple boxes on lead II strip, as the source caption (PMC13560461 Fig 1) says. CC BY confirmed; sha256 and 1600 x 681 re-checked. A coffee-ring smudge on the paper only.

Fixed: Verify 2. ERC 2025 ALS advises a first synchronised shock of 70 to 120 J for flutter and PSVT, then stepwise increases (resus.org.uk 2025 ALS); `b-flut-acute` changed from "50 to 100 J".

Confirmed: 1; 3; 4 (CHA2DS2-VA ESC 2024, CHA2DS2-VASc ACC/AHA 2023; matches `af-stroke-prevention`); 5 (ESC 2019 SVT: CTI ablation I for recurrent, IIa after first episode); 6 (ACC/AHA 2015); 7 INVICTUS, consistent with `af-stroke-prevention` (VKA in moderate-severe MS). Anticoagulation 3 weeks before / 4 weeks after matches the AF note.
