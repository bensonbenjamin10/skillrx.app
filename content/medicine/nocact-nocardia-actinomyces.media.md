Covers ch. 174, 175, pages 1335-1343

# Media plan: Nocardia and Actinomyces (grouped note, topic 1 of 1, Harrison's 21e ch. 174 and 175)

Wave 3 grouped note. `topic.chapter` is 174 and `source.pages` stays within ch. 174 (1335 to 1339), as WAVE3 requires;
the actinomycosis content comes from ch. 175. Only ch. 174 is in book.json. One line per level-1 section: the media
it carries, or none and why. 1 picture, no video, no active lesson.

- `h-na-two`: none. The comparison table carries it.
- `h-na-noc`: none placed. The one CC BY Nocardia figure found (Rev Inst Med Trop Sao Paulo 2026, PMC13588563) shows
  CT nodules and colonies on a plate with handwriting; neither teaches the beaded acid-fast filament. A modified
  acid-fast smear would be worth adding later.
- `h-na-act`: one picture after `b-na-act-dx`: H&E of an Actinomyces colony (granule) in granulation tissue with a
  neutrophil rim. Teaches what the pathologist sees when actinomycosis is found in a "tumour".
- `h-na-india`: none. A Madura foot photograph would teach, but none was found under CC BY within the time cap.

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
| --- | --- | --- | --- | --- |
| actinomyces-colony-he | https://pmc-oa-opendata.s3.amazonaws.com/PMC13390187.1/CRID-2026-8093513-g001.jpg | Actinomycotic colony in granulation tissue of the tongue, H&E (Figure 5) | Histology: Case Rep Dent 2026;2026:8093513, CC BY 4.0, via PMC | d0662a997da66d41f3d496429345f295b7b36b33344077f93ba856ee5b74a8de |

Note: the S3 file name ends g001 but its caption in the article XML is Figure 5 (histology); checked by eye. Licence
code in PMC13390187.1.json: CC BY. Size 600 x 1232.

## Drafting notes (builder, 17 Dec 2026)

- Source: Harrison's 21e ch. 174 (Nocardiosis) and ch. 175 (Actinomycosis). Original writing.
- Tuning: 4 sections, 25 blocks (21 non-heading), 5 questions (0, 2, 2, 1), 10 cards (2, 4, 3, 1), 1 picture,
  0 lessons. Warm-up: `q-na-noc`, `q-na-act`.
- Cross-references: brain abscess is covered in "Brain abscess and subdural empyema: find the source, aspirate, treat".

## Verify

1. Co-trimoxazole dose for serious nocardiosis: trimethoprim 10 to 15 mg/kg/day; combination with imipenem and
   amikacin for CNS or severe disease; linezolid activity; durations 6 to 12 months, 12 or more for CNS.
2. Brain imaging in all pulmonary or disseminated nocardiosis (Harrison's and Margalit 2021).
3. Actinomycosis: IV penicillin G 2 to 6 weeks then oral 6 to 12 months for deep disease; shorter courses for
   cervicofacial disease; metronidazole inactive.
4. Mycetoma in India: proportion of actinomycetoma (said to be the majority in India); Welsh regimen citation
   (J Am Acad Dermatol 1987); WHO listing as NTD in 2016.
5. Grain colour rules (black = fungal; red = Actinomadura pelletieri).
6. "SNAP" mnemonic is common teaching, not from Harrison's.

## Review (reviewer agent, 17 Dec 2026)

Confirmed or kept:
- 1: TMP-SMX high dose for severe disease, imipenem plus amikacin for CNS/severe, linezolid active, 6-12 months and
  12 or more for CNS: consistent with Margalit 2021 (Clin Microbiol Infect) and Harrison's. Kept as "about 10 to 15
  mg/kg".
- 2: brain imaging in all pulmonary or disseminated disease: Margalit 2021. Kept.
- 3: penicillin IV 2-6 weeks then oral, 6-12 months in deep disease, metronidazole inactive: Könönen and Wade 2015.
- 4: WHO added mycetoma to the NTD list in 2016 (WHA69.21). Welsh citation corrected to the real title: Welsh O,
  Sauceda E, Gonzalez J, Ocampo J. Amikacin alone and in combination with trimethoprim-sulfamethoxazole in the
  treatment of actinomycotic mycetoma. J Am Acad Dermatol 1987;17(3):443-8 (shortened in the JSON to fit 120 chars).
- 5, 6: grain colour rule and SNAP mnemonic are standard teaching; kept as worded.
Fixed: card c-na-noc-host pointed at b-na-noc-clin, which does not list hosts; now points to b-na-compare.

Picture: looked at the S3 original (sha256 matches, 600 x 1232, PMC13390187 licence CC BY, Case Rep Dent
2026;2026:8093513). Article caption: "Figure 5 ... (A) low power, (B) small bacterial aggregates in granulation tissue,
(C) actinomycotic colony". Panels, arrowheads and colony match the alt and caption; no faces or brands. New picture,
sha256 not used by any other note.
