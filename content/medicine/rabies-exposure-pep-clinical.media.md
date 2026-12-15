# Media plan: rabies-exposure-pep-clinical (topic 1 of 1, ch. 208: Rabies and Other Rhabdovirus Infections)

One line per level-1 section: what media it has, or none and why (`docs/agents/content-media.md` §1). One picture placed,
no video. This topic holds the chapter's one active lesson (`b-rab-lesson`: sorting six exposures into WHO categories,
RIG for category II in advanced HIV, and the two-dose booster without RIG for a previously vaccinated student), in
`h-rab-exposure`.

- `h-rab-disease`: none. A hydrophobia photo or video would identify a dying patient; the forms are taught by a table.
- `h-rab-exposure`: none; the active lesson carries it. A wound-washing picture would be decorative.
- `h-rab-pep`: none placed. Wanted: an intradermal bleb (peau d'orange) after a 0.1 mL ID dose, which teaches the
  "no bleb, repeat" rule. Not found under CC BY in this window. Next pass.
- `h-rab-diagnosis`: one picture. After `b-rab-diagnosis`: rabies brain histology with
  Negri bodies (arrows) and perivascular cuffing (`b-rab-negri-image`, micrograph, deer brain; the caption says so).
  Teaches what a Negri body looks like and where. A human sample would be better; none found under CC BY.

## Pictures to import

| Library id | S3 file URL | Title | Credit | sha256 |
|---|---|---|---|---|
| rabies-negri-bodies-brain | https://pmc-oa-opendata.s3.amazonaws.com/PMC13415640.1/pathogens-15-00715-g002.jpg | Rabies brain histology with Negri bodies (Figure 2) | Histology: Pathogens 2026;15(7):715, CC BY 4.0, via PMC | b6b18c2f7e595e54796fea054160a9cc02e6124f22fa0590abc9cb33c63e7f21 |

## Drafting notes (builder, 15 Dec 2026)

- Source: Harrison's 21e, chapter 208 (Rabies and Other Rhabdovirus Infections); `source.pages` is the whole chapter,
  1617 to 1622. No block-level pages, figure numbers or quotations.
- One topic (6 pages). Cross-references in `b-rab-others` to enceph-viral-hsv and enceph-autoimmune-aes.
- Consistency flag for the content head: `enceph-viral-hsv` calls the Updated Thai Red Cross schedule "days 0, 3 and
  7"; that is WHO's 1-week IPC regimen. Updated TRC is days 0, 3, 7 and 28 (this note). Not edited here.
- Tuning: 4 sections, 35 blocks, 6 questions (1, 2, 1, 2 per section), 16 cards (5, 4, 5, 2), 1 picture, 1 lesson.

## Verify

1. India's share of global rabies deaths (about a third; 18,000 to 20,000 a year by WHO estimates) and 96% from dogs.
2. NAPRE launch (28 September 2021) and the zero-by-2030 goal; NAPRE's ask that states notify human rabies.
3. National Guidelines for Rabies Prophylaxis 2019: IM Essen 5 doses (0, 3, 7, 14, 28) and ID Updated Thai Red Cross
   (0, 3, 7, 28) as the national schedules; PrEP days 0, 7 and 21 or 28; rodent bites not needing PEP.
4. WHO 2018: category II RIG for immunocompromised; no remainder of RIG IM at a distant site; no skin test before eRIG;
   RIG up to day 7 after the first vaccine dose; previously vaccinated re-exposure days 0 and 3.
5. Rabishield licensed in India 2016 (single mAb, Serum Institute of India); Twinrab (Zydus) 2019. Label doses were
   left out on purpose (Rabishield 3.33 IU/kg; Twinrab 40 IU/kg: confirm before adding).
6. Nerve-tissue vaccine ban in India, 2004.
7. Furious about 80%, paralytic about 20%; furious death within about a week of neurological signs.
8. Chandipura outbreaks: Andhra Pradesh 2003; Gujarat 2024 (WHO Disease Outbreak News, August 2024).
