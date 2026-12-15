# Media plan: Intestinal nematodes (Harrison's 21e ch. 232, topic 1 of 1)

One line per level-1 section: the media it carries, or none and why. 2 pictures placed, no video, 1 active lesson
(the chapter's only one).

- `h-nem-sth`: none. The routes and stool findings are a table; egg photographs of five species would be a lab
  atlas, not teaching for this audience.
- `h-nem-ascaris-hook`: one picture. After `b-nem-biliary`: `b-nem-biliary-image`, ultrasound of an Ascaris worm in
  the common bile duct (arrows, PV and CBD labelled). Teaches the echogenic tube in the duct that the text describes.
- `h-nem-strongy`: one picture and the active lesson. Before `b-nem-str-tests`: `b-nem-str-larvae-image`, a
  rhabditiform larva in stool and a filariform larva in a stained sputum smear. Teaches "larvae, not eggs" and what a
  sputum wet mount finds in hyperinfection. `b-nem-lesson` walks a COPD patient on steroids from missed screening to
  hyperinfection, confirmation and treatment: a sequence better done than read.
- `h-nem-pinworm-rx`: none. Pinworm, whipworm and treatment are text and a table; a perianal tape-test photograph
  would add little, and rectal prolapse photographs risk identifiable or distressing images of children.

## Pictures to import

| Library id | S3 file URL | Title | Credit | sha256 |
|---|---|---|---|---|
| nematode-ascaris-cbd-ultrasound | https://pmc-oa-opendata.s3.amazonaws.com/PMC13526313.1/cureus-0018-00000113723-i01.webp | Ultrasound: Ascaris lumbricoides in the common bile duct (Figure 1) | Scan: Cureus 2026;18(7):e113723, CC BY 4.0, via PMC | 117104a485573abe53c3b066287ee23c53a92b692fb86d682e4ded65de928b33 |
| nematode-strongyloides-larvae | https://pmc-oa-opendata.s3.amazonaws.com/PMC13680226.1/fimmu-17-1940986-g002.webp | Strongyloides stercoralis larvae in stool and sputum (Figure 2) | Smear: Front Immunol 2026;17:1940986, CC BY 4.0, via PMC | 1c73d206fe0144217cfa7f138f923549f76d01a48a85ca18d283b26c53430707 |

1600 x 1867 px and 1299 x 616 px; licence_code "CC BY" in the PMC open-data JSON for both. No faces or brand names.
Considered and not used: sputum larva from Front Med 2026;13:1892861 (lower resolution, one panel).

## Drafting notes (builder, 15 Dec 2026)

- Source: Harrison's 21e ch. 232, `source.pages` 1772 to 1776 (whole chapter). Under 10 pages, so one topic. No
  block-level page refs, no figure numbers from the book, no quotations.
- Tissue nematodes (Trichinella, Toxocara) belong to ch. 231 and are not taught here; cutaneous larva migrans is
  named only to contrast it with larva currens.
- Tuning: 4 sections, 42 blocks, 9 questions (1, 3, 2, 3 per section), 18 cards (3, 5, 5, 5), 2 pictures, 1 active
  lesson.

## Verify

1. WHO figure of about 1.5 billion people with soil-transmitted helminths.
2. Loeffler syndrome timing, about 9 to 12 days after ingestion of Ascaris eggs.
3. Biliary ascariasis: advice to defer the anthelminthic until the worm has left the duct (Khuroo's series and
   later reviews); whether current guidance still says so.
4. Hookworm blood loss per worm per day: A. duodenale 0.15 to 0.2 mL, N. americanus about 0.03 mL.
5. Larva currens speed "up to about 10 cm an hour".
6. Strongyloides: ivermectin 200 µg/kg daily for 1 to 2 days (CDC); hyperinfection treated until stool and sputum
   negative for 2 weeks; rectal or subcutaneous ivermectin off-label.
7. Pre-steroid screening advice (serology or empirical ivermectin) and which expert source to name.
8. Trichuris: albendazole 400 mg for 3 days; adding ivermectin raises cure rates.
9. Mebendazole 500 mg single dose for Ascaris; pyrantel pamoate regimens for hookworm and pinworm.
10. Pregnancy: single-dose albendazole after the first trimester (WHO 2017; Anemia Mukt Bharat). Ivermectin not
    under 15 kg.
11. WHO 2017 thresholds: annual at 20% or more, twice yearly at 50% or more.
12. National Deworming Day: started 2015; 10 February and 10 August; ages 1 to 19; 200 mg for 1 to 2 years; mop-up
    day. Anemia Mukt Bharat deworming for women of reproductive age and pregnant women after the first trimester.
13. Khuroo MS et al., Lancet 1990, title and year of the hepatobiliary and pancreatic ascariasis series.
14. Capillaria philippinensis: albendazole for 10 days.

## Review (reviewer agent, 15 Dec 2026)

Checked every block, question, lesson step and card against WHO 2017 STH preventive chemotherapy guideline, NDD and
Anemia Mukt Bharat operational guidelines, CDC strongyloidiasis/STH treatment pages and Harrison's 21e ch. 232. No
factual errors found; no edits.

1. "About 1.5 billion" is WHO's long-standing STH estimate (fact sheet); newer GBD 2021 estimates are lower; kept
   with "WHO counts".
2, 4, 5. Loeffler 9-12 days, hookworm blood loss (A. duodenale up to 0.2 mL, N. americanus 0.03 mL) and larva currens
   up to 5-10 cm/hour match Harrison's and CDC.
3, 13. Deferring the anthelminthic until the duct is clear follows Khuroo's Kashmir series (Lancet 1990) and later
   reviews; some centres deworm at once, so the note's "remove or wait, then deworm" is the safer teaching.
6-7. Confirmed (CDC): ivermectin 200 µg/kg daily 1-2 days; hyperinfection daily until stool/sputum negative 2 weeks;
   parenteral/rectal ivermectin off-label (veterinary SC formulation); pre-immunosuppression serology or empirical
   ivermectin (CDC, IDSA transplant guidance).
8-10. Confirmed: albendazole 3 days for Trichuris, ivermectin combination better; mebendazole 500 mg once;
   pyrantel 3 days for hookworm; albendazole after first trimester (WHO 2017, AMB); ivermectin not under 15 kg.
11-12. Confirmed: WHO thresholds 20%/50%; NDD since 2015, 10 Feb and 10 Aug, ages 1-19, 200 mg crushed at 1-2 years,
   mop-up day; AMB covers WRA and pregnant women (second trimester onward).
14. Capillaria: albendazole 400 mg/day for 10 days (CDC) confirmed.
Cross-topic: TPE and Strongyloides-before-steroid statements agree with the filaria and cestode notes.
