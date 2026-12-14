# Media plan: malaria (topic 1 of 3: the parasite, the mosquito and the disease)

One line per level-1 section: what media it has, or none and why (`docs/agents/content-media.md` §1). Reviewed with the
note. 0 pictures placed; 4 planned. Per the chapter brief, no `image` or `media-slot` blocks are written: the content
head sources each picture and inserts it as its block at the place named below. No active lesson in this topic (the
chapter's one lesson belongs to managing a severe case in `malaria-severe`).

- `h-mal-parasite`: two pictures.
  1. `b-mal-lifecycle-image`, after `b-mal-lifecycle` (before `b-mal-q-knowlesi`). Own Decode-style schematic (origin
     `own`): the life cycle as one loop. Mosquito bite with sporozoites, the liver (hepatocyte, liver schizont, and a
     separate dormant hypnozoite marked "vivax, ovale"), merozoites entering the blood, the red cell ring, trophozoite
     and schizont with rupture marked "fever", gametocytes taken up by the mosquito, the sexual cycle in the mosquito
     gut (ookinete, oocyst, sporozoites to the salivary gland). Labels: definitive host, intermediate host. Why: every
     later idea in the chapter (relapse, transfusion malaria, which drug kills which stage) hangs on where each stage
     lives, and that is read faster as a loop than as a paragraph.
  2. `b-mal-smear-image`, after `b-mal-species`. Thin-smear photomicrographs (Giemsa) side by side: falciparum
     (multiple fine rings, appliqué forms, a banana-shaped gametocyte), vivax (enlarged cell with Schüffner's dots, an
     amoeboid trophozoite), malariae (band form). Open-licence first (CDC DPDx images are public domain). Why: species
     on the smear is asked as a picture in MBBS and PG papers; the crescent gametocyte and Schüffner's dots are
     recognised by eye. The full smear technique stays in `malaria-diagnosis-treatment`.
- `h-mal-transmission`: one picture.
  3. `b-mal-anopheles-image`, after `b-mal-transmission`. Photograph of a resting female Anopheles (body held at an
     angle to the surface, palps as long as the proboscis) beside a Culex or Aedes resting parallel to the surface.
     Public-domain CDC PHIL image first. Why: the resting angle is the one field sign that separates the malaria vector,
     and it is a classic viva and image question.
- `h-mal-pathogenesis`: one picture.
  4. `b-mal-sequestration-image`, after `b-mal-sequestration-pearl` (before `b-mal-q-sequestration`). Own
     Decode-style schematic (origin `own`): a cross-section of a brain venule packed with infected red cells whose
     knobs carry PfEMP1, bound to CD36 and ICAM-1 on the endothelium; one rosette (an infected cell ringed by uninfected
     cells); a free-flowing vessel beside it for contrast; a small inset of the peripheral smear showing rings only.
     Why: cytoadherence, sequestration and rosetting are three words for one picture, and the inset explains why the
     smear underestimates the load.
- `h-mal-clinical`: none. The paroxysm and the differential read well as text and tables; a fever chart of tertian
  and quartan rhythm would teach the pattern the trap tells doctors not to rely on. Smear pictures for diagnosis belong
  in `malaria-diagnosis-treatment`.

## Drafting notes (author, 14 Dec 2026)

- Source: Harrison's 21e, chapter 224 as in book.json; `source.pages` is the chapter's whole range 1719-1734. No
  block-level pages, figure numbers or quotations; written in our own words from knowledge of the chapter and the
  guidelines named in `source.guidelines`.
- Scope kept to topic 1 of the brief. Left to `malaria-severe`: WHO severe criteria, cerebral malaria, AKI, ARDS,
  hypoglycaemia, acidosis, IV artesunate, severe vivax. Left to `malaria-diagnosis-treatment`: smear and RDT
  technique, HRP2 deletions, India's ACT choices by region, primaquine and G6PD testing details, tafenoquine,
  pregnancy treatment, chemoprophylaxis, vector control, vaccines. Where topic 1 touches these (radical cure, G6PD
  before primaquine, prophylaxis for hyperreactive malarial splenomegaly), it names them only.
- Verify before sign-off: (1) India's burden statements (largest in WHO South-East Asia; exit from the WHO high
  burden group in 2024; steep fall since 2015) against the latest World Malaria Report; no numbers given on purpose.
  (2) NFME targets (zero indigenous cases by 2027, elimination by 2030) and the NSP 2023-2027 title. (3) Vector list
  (An. baimaii as the north-east dirus-group vector). (4) Sickle trait protection "about 90%" against severe
  falciparum (Williams/Taylor meta-analyses). (5) Repeat-test advice for a negative smear in a febrile patient (every
  12 to 24 hours, up to three times) as stated by WHO/NCVBDC. (6) Falciparum incubation "about 9 to 14 days".
- Tuning: within it (10 questions, at most 3 per section; 17 cards, 3 to 5 per section; 0 pictures written, 4
  planned; no lesson). Warm-up: `q-mal-relapse`, `q-mal-sequestration`, each re-asked after its teaching block.
- Aliases avoid the chapter's printed title "Malaria".

## Review (reviewer agent, 14 Dec 2026)

- Confirmed: (1) India exited WHO's High Burden to High Impact group, World Malaria Report 2024 (WHO WMR 2024 Q&A; MoHFW press release). (2) NFME targets: zero indigenous cases by 2027, elimination by 2030 (NCVBDC Malaria Training Module for MPHW 2025; National Strategic Plan 2023-27). (3) An. baimaii as the north-east dirus-group vector: standard; kept. (4) HbAS ~90% protection against severe falciparum: Williams 2005 / Taylor 2012; kept. (5) Repeat-smear advice kept as clinical practice. (6) Falciparum incubation 9-14 days: Harrison; kept.
- Fixed: `q-mal-relapse` now uses chloroquine (India's vivax blood-stage drug), not an ACT. `b-mal-india-genes` no longer says the programme "asks for G6PD testing"; India's policy (NDP 2013; MPHW 2025 module) only contraindicates primaquine in known G6PD deficiency, with testing advised where available.
