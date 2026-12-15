# Media plan: lung abscess (topic 1 of 1, Harrison's 21e ch. 127)

One line per level-1 section: the media it carries, or none and why. 1 picture placed, no video, no active lesson
(the chapter's decisions are few and sit well in the algorithm block).

- `h-lungabs-forms`: none. Primary and secondary types and risk factors are a table and text; a drawing of dependent
  segments would repeat the pearl.
- `h-lungabs-organisms`: none. Organisms are a table; a Gram stain of mixed mouth flora teaches nothing a learner
  must recognise.
- `h-lungabs-diagnosis`: one picture. `b-lungabs-ct-image` after `b-lungabs-cxr`: axial CT, left upper-lobe round
  thick-walled cavity with an air-fluid level (scan). Teaches the round shape and flat fluid level that the
  abscess-versus-empyema table then contrasts. A paired empyema CT was not searched within the time cap.
- `h-lungabs-treat`: none. Regimens, duration and drainage are text and an algorithm block.

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
| --- | --- | --- | --- | --- |
| lungabscess-ct-air-fluid | https://pmc-oa-opendata.s3.amazonaws.com/PMC13401762.1/cureus-0018-00000111546-i01.jpg | CT chest showing a lung abscess with an air-fluid level (Figure 1) | Scan: Cureus 2026;18(6):e111546, CC BY 4.0, via PMC | 5181556a839bbda1c18987b341728ee7bd427baa6e170bef9ed80027adfdd50b |

Licence read from the PMC open-data JSON: `license_code` "CC BY". 750 x 576 px (JPEG). The case was a Salmonella
abscess; the caption describes only what is visible and does not name the organism.

## Drafting notes (builder, 15 Dec 2026)

- Source: Harrison's 21e ch. 127, pages 1020 to 1021 (whole chapter). Original writing; guidelines by name only.
- Tuning: 4 sections, 38 blocks, 7 questions (2, 1, 2, 2), 18 cards (5, 5, 3, 5), 1 picture, no active lesson.
- Cross-references: community-acquired pneumonia (`b-lungabs-def`), pleural effusion (algorithm outcome).

## Verify

1. "80 to 90% heal on antibiotics alone" and the "over 6 cm" size often quoted for drainage.
2. Fever settles in 3 to 4 days; non-response threshold 7 to 10 days; bronchoscopy at about two weeks.
3. Duration "often 4 to 6 weeks or more, until the film clears or a small stable scar" (no trial-based duration).
4. Metronidazole monotherapy failure (older trials, e.g. Perlino 1981) and clindamycin superiority to penicillin.
5. ICMR 2019 syndromic guideline wording for lung abscess (amoxicillin-clavulanate or ampicillin-sulbactam;
   ceftriaxone plus clindamycin or metronidazole): drafted from memory; confirm it is in the guideline.
6. Melioidosis states named (coastal Karnataka, Kerala, Tamil Nadu, Odisha) and the Mukhopadhyay 2018 citation.
7. Abscess versus empyema radiological table (air-fluid level length on PA vs lateral).
8. Bronchoscopy triggers (smoker over about 45, edentulous, no response).

### Review (reviewer agent, 15 Dec 2026)

- 1 to 4, 7, 8: consistent with standard references (80 to 90% medical cure; over 6 cm predicts failure; 4 to 6+ weeks; metronidazole monotherapy failure and clindamycin over penicillin, Levison 1983 and Gudiol 1990; equal air-fluid level lengths on PA and lateral for abscess).
- 5: FIXED. Read the ICMR 2019 syndromic guideline (pp. 39-40): it has no lung abscess regimen, only lists lung abscess among pneumonias needing more than 7 days. India block reworded; the regimens are now attributed to hospital practice, not ICMR.
- 6: Mukhopadhyay C et al. Trop Med Infect Dis 2018;3(2):51 kept; states named match the published Indian case series.
- Cosmetic: leading spaces removed from the organism table cells.
- Cross-topic: consistent with hai-hospital-infections and brainabscess-empyema.
