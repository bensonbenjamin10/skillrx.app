# Media plan: Tapeworms, neurocysticercosis and hydatid disease (Harrison's 21e ch. 235, topic 1 of 1)

One line per level-1 section: the media it carries, or none and why. 2 pictures placed, no video, 1 active lesson
(the chapter's only one).

- `h-ces-gut`: none. Host roles are a table; a photograph of proglottids or a whole worm would be decorative.
- `h-ces-ncc`: one picture. Before `b-ces-scolex`: `b-ces-ncc-ct-image`, contrast CT of a ring-enhancing cyst with
  its scolex, and the same lesion calcified three months after albendazole. Teaches the scolex dot and the stage
  change the table lists.
- `h-ces-ncc-rx`: the active lesson `b-ces-lesson` (fundoscopy first, regimen by cyst count, sort four patients into
  antiparasitic or not, find the household carrier). Treatment is a sequence of checks, better done than read.
- `h-ces-hydatid`: one picture. Before `b-ces-hyd-dx`: `b-ces-waterlily-image`, T2 MRI of a hydatid cyst with a
  detached, folded membrane (water-lily sign, CE3a). The cyst is in the pancreatic head, which the caption says; no
  CC BY liver ultrasound of CE stages was found inside the time cap.

## Pictures to import

| Library id | S3 file URL | Title | Credit | sha256 |
|---|---|---|---|---|
| cestode-ncc-scolex-calcified-ct | https://pmc-oa-opendata.s3.amazonaws.com/PMC13545700.1/cureus-0018-00000114048-i01.webp | Brain CT: ring-enhancing cysticercus with scolex, then calcification after albendazole (Figure 1) | Scan: Cureus 2026;18(8):e114048, CC BY 4.0, via PMC | be9e46611d6b1f44236f937168f8d6c1d117c7afdd482b011c9e164c5b7f75da |
| cestode-hydatid-water-lily-mri | https://pmc-oa-opendata.s3.amazonaws.com/PMC13672818.1/uaag042f1.webp | MRI: pancreatic hydatid cyst with a detached membrane, the water-lily sign (Figure 1) | Scan: BJR Case Rep 2026;12(5):uaag042, CC BY 4.0, via PMC | 654141987aa93cca0a52d03961a479d13dba5d1e1d8f18aa055f05f0db177b66 |

1600 x 778 px and 1600 x 1168 px; licence_code "CC BY" in the PMC open-data JSON for both. No faces or brand names.

## Drafting notes (builder, 15 Dec 2026)

- Source: Harrison's 21e ch. 235, `source.pages` 1789 to 1796 (whole chapter). Under 10 pages, so one topic. No
  block-level page refs, no figure numbers from the book, no quotations.
- Sparganosis and coenurosis left out (rare; not examined in India).
- Tuning: 4 sections, 44 blocks, 10 questions (2, 3, 2, 3 per section), 19 cards (5, 5, 4, 5), 2 pictures, 1 active
  lesson.

## Verify

1. WHO: neurocysticercosis in about 30% of epilepsy in endemic areas.
2. IDSA/ASTMH 2017 regimens: albendazole 15 mg/kg/day (max 1,200 mg) 10 to 14 days for 1 to 2 cysts; plus
   praziquantel 50 mg/kg/day for more than 2; single enhancing lesion albendazole 1 to 2 weeks with steroids; no
   antiparasitic for calcified-only disease or cysticercal encephalitis; neuroendoscopic removal of ventricular cysts.
3. Antiepileptic tapering advice (left vague: "seizure-free for a sustained period"); IDSA wording and the Indian
   single-lesion trials.
4. Drug interactions: steroids raise albendazole sulfoxide and lower praziquantel levels; phenytoin and
   carbamazepine lower praziquantel.
5. Del Brutto revised criteria 2017: absolute criteria list.
6. Single small enhancing lesion under 20 mm; Rajshekhar and Chandy, Acta Neurol Scand 1997 (full title "Validation
   of diagnostic criteria for solitary cerebral cysticercus granuloma in patients presenting with seizures").
7. "About a third of people with active epilepsy" in north Indian community studies (Prasad KN et al.; also Singh G
   et al. from Punjab); the Prasad 2007 taeniasis paper's journal (Trans R Soc Trop Med Hyg).
8. Taeniasis: praziquantel 5 to 10 mg/kg once; H. nana praziquantel 25 mg/kg once.
9. Hydatid: liver about 70%, lung about 20%; growth rate "a few millimetres to a centimetre or so a year".
10. WHO-IWGE 2010 stage-specific table: CE1/CE3a under 5 cm albendazole alone; 5 to 10 cm PAIR; CE2/CE3b
    non-PAIR percutaneous or surgery; CE4/CE5 watch and wait.
11. PAIR: 95% ethanol or 20% hypertonic saline, about 15 minutes; albendazole from before to about 1 month after.
12. Albendazole 10 to 15 mg/kg/day for 3 to 6 months for medical therapy; alveolar echinococcosis at least 2 years.

## Review (reviewer agent, 15 Dec 2026)

Checked every block, question, lesson step and card against IDSA/ASTMH 2017 NCC guideline, Del Brutto 2017 criteria,
WHO-IWGE 2010 expert consensus, WHO fact sheets and Harrison's 21e ch. 235.

Fixed: (a) the drug-interaction block said low praziquantel levels were a reason to combine the drugs; now says
praziquantel raises albendazole sulfoxide levels (Garcia et al., Lancet Infect Dis 2014; IDSA 2017). (b) Hydatid
growth widened to "a few millimetres to a few centimetres a year" (WHO: about 1-50 mm/year). (c) Rajshekhar and
Chandy 1997 source title corrected (journal Acta Neurol Scand, dropped for length); Prasad 2007 source given its journal (Trans R Soc Trop Med Hyg).

1. Confirmed: WHO fact sheet, NCC in about 30% of epilepsy in endemic areas.
2. Confirmed (IDSA/ASTMH 2017): albendazole 15 mg/kg/day, max 1,200 mg, 10-14 days for 1-2 viable cysts; add
   praziquantel 50 mg/kg/day for >2; steroids with antiparasitics; none for calcified-only or encephalitis;
   neuroendoscopic removal of ventricular cysts; MRI every 6 months until resolution. SEL "1 to 2 weeks" reflects
   Indian trials (7-day courses); IDSA gives albendazole with steroids.
3. AED tapering kept non-numeric (IDSA: consider after 24 months seizure-free if lesion resolved without calcification;
   Indian SEL trials taper earlier). Acceptable as written.
4. Confirmed: steroids raise albendazole sulfoxide, lower praziquantel; phenytoin and carbamazepine lower praziquantel.
5-6. Confirmed: absolute criteria (histology, subretinal cyst, scolex in a cyst); SEL under 20 mm (Rajshekhar).
7. "About a third" of active epilepsy: north Indian community studies range about 30-48% (Prasad 2008 pig-farming
   villages higher); kept as approximate.
8-12. Confirmed: praziquantel 5-10 mg/kg taeniasis, 25 mg/kg H. nana; liver ~70%, lung ~20%; WHO-IWGE stage table
   (CE1/CE3a <5 cm albendazole, 5-10 cm PAIR, CE2/CE3b non-PAIR or surgery, CE4/CE5 watch and wait); PAIR with 95%
   ethanol or 20% saline about 15 minutes; albendazole 10-15 mg/kg/day 3-6 months; AE at least 2 years.
Picture: the water-lily caption, alt and title all say the cyst is in the pancreatic head, which is honest.
Still uncertain: exact north Indian NCC-in-epilepsy proportion.
