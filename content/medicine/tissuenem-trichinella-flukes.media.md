Covers ch. 231, 234, pages 1769-1771 (ch. 231) and 1783-1788 (ch. 234; source.pages stays within ch. 231)

# Media plan: tissue nematodes and flukes (grouped note, Harrison's 21e ch. 231 + 234)

Wave 3 grouped light note. One line per level-1 section: the media it carries, or none and why. Three pictures (added in the
18 Dec picture pass), no video, no active lesson.

- `h-tnem-trich`: `b-tnem-trich-image` after `b-tnem-trich-rx` (kind: micrograph), muscle biopsy with coiled Trichinella
  larvae inside a fibre; it shows what "encysted larvae" means.
- `h-tnem-larva`: `b-tnem-clm-image` after `b-tnem-clm` (kind: photo), a serpiginous larva migrans track on the foot.
- `h-tnem-eosmen`: none. CSF findings are numbers.
- `h-tnem-fluke`: `b-tnem-schisto-egg` after `b-tnem-schisto-rx` (kind: micrograph), an S. haematobium egg in urine with
  its terminal spine.

## Pictures to import

| Library id | S3 file URL | Title | Credit | sha256 |
| --- | --- | --- | --- | --- |
| trichinella-muscle-larvae | https://pmc-oa-opendata.s3.amazonaws.com/PMC13868985.1/medi-105-e51922-g001.webp | Muscle biopsy with coiled Trichinella larvae within muscle fibres, H&E (Figure 1) | Biopsy: Medicine (Baltimore) 2026;105(50):e51922, CC BY 4.0, via PMC | f64460250cac7cfd9e0be33db56b14117d371325205d6cbdb914560edf6e6343 |
| larva-migrans-foot-track | https://pmc-oa-opendata.s3.amazonaws.com/PMC13876394.1/cureus-0018-00000119751-i01.webp | Cutaneous larva migrans, raised serpiginous track on the dorsum of the foot (Figure 1) | Photo: Cureus 2026;18(11):e119751, CC BY 4.0, via PMC | 311c79bcb549f4e001ee892388dea9c1179b16e1ea3cb8df7bb02d5d308cd535 |
| schistosoma-haematobium-egg | https://pmc-oa-opendata.s3.amazonaws.com/PMC13209931.1/pathogens-15-00536-g003.jpg | Schistosoma haematobium egg with a terminal spine in urine, unstained (Figure 3) | Microscopy: Pathogens 2026;15(5):536, CC BY 4.0, via PMC | 70e6e23c5bc3b999af264bd93e07828391748b3d34a2d3e4767766a92c942e4f |

## Drafting notes (builder, 17 Dec 2026)

- Tuning: 4 sections, 27 blocks (23 non-heading; a little over the wave 3 band because it groups two chapters),
  6 questions (1, 1, 1, 3), 12 cards (3, 2, 2, 5), 0 pictures, 0 lessons. Warm-up: `q-tnem-trich`, `q-tnem-angio`.
- Cross-references by exact title: "Lymphatic filariasis, tropical pulmonary eosinophilia and other filariae",
  "Intestinal nematodes: Ascaris, hookworm, Strongyloides and pinworm", "Tapeworms: taeniasis, neurocysticercosis
  and hydatid disease" (summary p5). Strongyloides, filariae and cysticercosis are not repeated here.
- Ch. 234 pages: 1783 to the start of ch. 235 minus 1 (check against the contents file).

## Verify

1. Trichinellosis: albendazole 400 mg twice daily for 8-14 days (CDC); serology positive from about week 3;
   freezing does not reliably kill sylvatic species (T. nativa, T. britovi).
2. Sethi B et al., Trop Doct 2012;42(4):243-5, Uttarakhand outbreaks: exact citation and that the meat was wild
   boar/pork.
3. Toxocara: albendazole 400 mg twice daily for 5 days (CDC); ocular disease often without eosinophilia.
4. Cutaneous larva migrans: ivermectin 200 µg/kg single dose; albendazole 400 mg daily for 3 days.
5. Eosinophilic meningitis definition (≥10 eosinophils/µL or >10% of CSF leucocytes); incubation 1-3 weeks;
   prednisolone shortens headache (Chotmongkol, Thai RCTs).
6. Kerala Angiostrongylus: Panackel C et al. Indian J Med Microbiol 2006;24(3):220-1 and Parameswaran K, Ann Indian
   Acad Neurol 2006;9:217-22: exact citations; monitor lizard link; giant African snail as host in Kerala.
7. Praziquantel 40 mg/kg (60 mg/kg japonicum); acute schistosomiasis: steroids, repeat praziquantel at 6-12 weeks.
8. Gimvi, Ratnagiri focus and Gadgil and Shah 1952 citation (Indian J Med Sci 1952;6:760-3).
9. Paragonimus in Manipur, Arunachal, Nagaland; Singh TS et al. Indian J Med Res 2012;136(2):192-204;
   praziquantel 25 mg/kg three times daily for 2 days.
10. Fasciolopsis buski foci in Assam, Bihar, West Bengal; Fasciola triclabendazole 10 mg/kg.

## Review (reviewer agent, 17 Dec 2026)

Checked end to end: title matches content; no pictures.

Fixed:
- Item 2: Sethi B, Butola KS, Kumar Y, Mishra JP, Trop Doct 2012;42(4):243-5 confirmed; the outbreaks followed wild
  boar, not pork: "or pork" removed from the India block.
- Item 8: Gadgil RK, Shah SN, Indian J Med Sci 1952;6:760-3 confirmed (IJMR qualitative study on Gimvi); the focus has
  since been eliminated, now said.
- CLM card implied single-dose albendazole: now "albendazole for 3 days".
- Trim 27 to 24: trichinellosis pearl folded into the life-cycle text; Angiostrongylus treatment merged into its
  text block; Paragonimus pearl folded into the fluke India block (question teaches lists updated).

Confirmed: items 1, 3, 4, 5, 6 (Parameswaran K, Ann Indian Acad Neurol 2006;9(4):217-22: eight men ate raw monitor
lizard, central Kerala; Panackel, Indian J Med Microbiol 2006;24(3):220-1), 7, 9 (Singh TS, IJMR 2012), 10.
