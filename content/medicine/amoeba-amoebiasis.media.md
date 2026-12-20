# Media plan: amoeba-amoebiasis (topic 1 of 1, ch. 223: Amebiasis and Infection with Free-Living Amebae)

One line per level-1 section: what media it has, or none and why (`docs/agents/content-media.md` §1). One picture placed,
no video. This topic holds the chapter's one active lesson (`b-amb-lesson`: one patient with amoebic liver abscess from
admission to discharge: diagnosis, metronidazole, aspiration for no response at day 5 with a thin rim, and the luminal
agent at discharge), closing `h-amb-liver`.

- `h-amb-parasite`: none placed. Wanted: an E. histolytica trophozoite with ingested red cells (erythrophagocytosis)
  on a trichrome or iron-haematoxylin stain, to teach the one microscopy feature that separates it from E. dispar.
  Not found under CC BY in this window. Next pass.
- `h-amb-colitis`: none. A colonoscopy photo of discrete caecal ulcers would help a little, but the trap and the test
  table carry the teaching; none found at the size needed.
- `h-amb-liver`: one picture. After `b-amb-ala-labs`: ultrasound of a large right-lobe amoebic liver abscess,
  hypoechoic and heterogeneous (`b-amb-us-image`, scan). Teaches the ultrasound appearance; the caption says this one was
  unusually large and later ruptured.
- `h-amb-fla`: none placed. Wanted: Naegleria fowleri trophozoites in a CSF wet mount or Giemsa stain (teaches the
  bedside test that the trap asks for). Not found under CC BY in this window. Next pass.

## Pictures to import

| Library id | S3 file URL | Title | Credit | sha256 |
|---|---|---|---|---|
| amoebic-liver-abscess-ultrasound | https://pmc-oa-opendata.s3.amazonaws.com/PMC12890575.1/CCR3-14-e71969-g003.jpg | Amoebic liver abscess on ultrasound (Figure 2) | Case report: Clin Case Rep 2026;14(2):e71969, CC BY 4.0, via PMC | de313f09bbe72535e20f643449dd91274edd530026610e6aca30e2055cafc7c2 |

## Drafting notes (builder, 15 Dec 2026)

- Source: Harrison's 21e, chapter 223 (Amebiasis and Infection with Free-Living Amebae); `source.pages` is the whole
  chapter, 1713 to 1718. No block-level pages, figure numbers or quotations. Guidelines cited by name only.
- One topic (6 pages). Cross-reference in `b-amb-steroid-trap` to ibd-mimics-complications (same steroid warning).
- Tuning: 4 sections, 42 blocks, 7 questions (1, 2, 2, 2 per section), 19 cards (4, 5, 5, 5), 1 picture, 1 lesson.

## Verify

1. Metronidazole 500 to 750 mg three times a day for 7 to 10 days; tinidazole 2 g daily for 3 days (colitis) and
   3 to 5 days (liver abscess); paromomycin 25 to 35 mg/kg/day in 3 doses for 7 days; diloxanide furoate 500 mg three
   times a day for 10 days (CDC 2024; Medical Letter).
2. Aspiration indications: no response at 3 to 5 days, left lobe, large (5 to 10 cm thresholds vary) or thin rim,
   diagnostic doubt, rupture. Sizes differ between sources; check ICMR STW wording.
3. Fever in about a third of amoebic colitis; under a third of liver abscess patients with prior dysentery.
4. Liver abscess up to ten times commoner in men; Indian series showing amoebic abscess predominates in tertiary centres.
5. "Up to half still carry cysts" after metronidazole alone (wording in `b-amb-liver-trap`).
6. Kerala PAM: 2024 cluster with deaths in children after pond bathing; the Kozhikode boy who survived with early
   miltefosine (July 2024); Kerala's state protocol as the first in India; 2025 rise with some cases lacking water
   exposure and a fatality rate well below the global figure. Confirm dates, numbers and the "first in India" claim.
7. PAM incubation about 5 days (1 to 9); global fatality over 95%; dexamethasone and targeted temperature management
   in the CDC regimen.
8. Acanthamoeba keratitis treatment: PHMB or chlorhexidine with propamidine.
9. Serology: positive in most liver abscess patients; stays positive for years.

## Review (reviewer agent, 15 Dec 2026)

Confirmed or fixed against sources:

- Items 1, 3, 4, 5, 7, 8, 9: consistent with CDC DPDx amebiasis treatment (tissue agent then paromomycin or a luminal
  agent; luminal agent alone for carriers), Medical Letter doses and Harrison's; kept as written.
- Item 2: aspiration indications (no response at 3 to 5 days, left lobe, imminent rupture or thin rim, diagnostic
  doubt, rupture) match standard texts; the size threshold stays hedged ("often taken as over 5 to 10 cm"). The ICMR STW
  wording could not be opened; still uncertain.
- Item 6, FIXED in `b-amb-kerala`, `c-amb-kerala` and summary point `p-ker`: Kerala technical guideline issued 21 July
  2024, reported as the first in India (ThePrint, 21 Jul 2024). The Kozhikode survivor (July 2024) was 14 years old.
  MoHFW reply in Parliament: 39 cases and 9 deaths in 2024, 170 cases and 42 deaths in 2025 (Gulf News, Dec 2025).
  EID 2026;32(9) (wwwnc.cdc.gov/eid/article/32/9/26-0492): of 76 PCR-typed 2025 cases, 67 were Acanthamoeba and 9
  N. fowleri; non-chlorinated domestic well water was a risk factor; fatality 25.8% overall. The note had framed
  2025 as Naegleria PAM; it now says most 2025 cases were Acanthamoeba and gives the case and death numbers.
  The old card wording "Gram-negative meningoencephalitis" (ambiguous) is gone.
- Picture search for LD bodies/PKDL (leishmaniasis topic) timed out once; not retried.
