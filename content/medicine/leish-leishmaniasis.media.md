# Media plan: leish-leishmaniasis (topic 1 of 1, ch. 226: Leishmaniasis)

One line per level-1 section: what media it has, or none and why (`docs/agents/content-media.md` §1). No picture placed,
no video. This topic holds the chapter's one active lesson (`b-lsh-lesson`: one Bihar patient from rK39 at the PHC to
single-dose liposomal amphotericin B, the HIV test, and PKDL three years later), closing `h-lsh-treat`.

Europe PMC search returned 503/500 errors and timeouts for most of the picture window on 15 Dec 2026; the pictures
below were wanted but not found in the 20-minute cap. Next pass.

- `h-lsh-parasite`: one picture, after `b-lsh-ldbody`: LD bodies in and around macrophages on a Giemsa bone
  marrow smear (`b-lsh-ldbody-smear`, picture pass 18 Dec 2026).
- `h-lsh-vl`: none. Splenomegaly photographs would show the abdomen of a real patient and add little to the text;
  the test table teaches better.
- `h-lsh-treat`: none placed. Wanted, after `b-lsh-pkdl`: macular or polymorphic PKDL. Picture pass 18 Dec 2026: the
  one clinical candidate found (PMC10993836 Fig 2) shows faces with only an eye bar; rejected.
- `h-lsh-cl`: one picture, after `b-lsh-cl-clinical`: an ulcer with a raised, crusted rim on the back of the hand
  (`b-lsh-cl-ulcer`, picture pass 18 Dec 2026).

## Pictures to import

| Library id | S3 file URL | Title | Credit | sha256 |
| --- | --- | --- | --- | --- |
| ld-bodies-marrow-smear | https://pmc-oa-opendata.s3.amazonaws.com/PMC12714998.1/fmed-12-1693178-g001.jpg | Leishman-Donovan bodies within macrophages on a bone marrow smear, Giemsa (Figure 1) | Smear: Front Med (Lausanne) 2025;12:1693178, CC BY 4.0, via PMC | 4e883c88be80af23eefdac5ec7c9378173b1b12eef6d38785509030a66b22d6c |
| cl-ulcer-hand | https://pmc-oa-opendata.s3.amazonaws.com/PMC12883231.1/cureus-0018-00000101114-i01.jpg | Cutaneous leishmaniasis ulcer with raised margins on the dorsum of the hand (Figure 1) | Photo: Cureus 2026;18(1):e101114, CC BY 4.0, via PMC | 6f54cae9ab99d596b0f2c904a9457de6f583a05143dff83671578b3ac3a4713f |

## Drafting notes (builder, 15 Dec 2026)

- Source: Harrison's 21e, chapter 226 (Leishmaniasis); `source.pages` is the whole chapter, 1740 to 1746. No
  block-level pages, figure numbers or quotations. Guidelines cited by name only.
- One topic (7 pages). Consistent with malaria.json, which names kala-azar and rK39 as the eastern-India
  differential of a big spleen.
- Tuning: 4 sections, 41 blocks, 8 questions (1, 2, 3, 2 per section), 17 cards (5, 4, 5, 3), 0 pictures, 1 lesson.

## Verify

1. Elimination definition (under 1 per 10,000 per year at block level) and the claim that every endemic block reached
   it by 2023; current annual case numbers ("well under a thousand"). NCVBDC reports.
2. Indoor residual spraying with alpha-cypermethrin, twice a year, replacing DDT (from about 2015 to 2016).
3. rK39 sensitivity over 90% in India; splenic aspirate over 90%; marrow about 60% to 85%; node about 50% to 65%.
4. Splenic aspiration contraindications: platelets below about 40,000/µL, PT prolonged by more than about 5 s,
   spleen under 3 cm, pregnancy, jaundice.
5. Regimen table: L-AmB 10 mg/kg single dose (cure over 95%); combinations (miltefosine plus paromomycin 10 days;
   L-AmB 5 mg/kg plus miltefosine 7 days or paromomycin 10 days); AmB deoxycholate 1 mg/kg daily or alternate days
   for 15 to 20 doses; miltefosine 28 days; paromomycin 15 mg/kg (11 mg/kg base) for 21 days; SSG 20 mg Sb/kg for
   30 days and its abandonment in Bihar.
6. Miltefosine contraception "during and for 3 months after" (some PKDL documents say 5 months); eye toxicity
   reported with long PKDL courses in India.
7. WHO 2022 HIV-VL South Asia regimen: L-AmB 5 mg/kg days 1, 3, 5, 7, 9, 11 plus miltefosine 100 mg/day for 14 days;
   secondary prophylaxis interval.
8. PKDL in about 5% to 15% of treated Indian VL, typically 2 to 3 years later; current NCVBDC PKDL regimen
   (miltefosine 12 weeks by weight) and the L-AmB alternative.
9. Cutaneous foci: Bikaner (L. tropica), Sutlej valley of Himachal Pradesh (skin-tropic L. donovani), sporadic Kerala.
10. Simple CL systemic antimony course 20 days (IDSA 2016).

## Review (reviewer agent, 15 Dec 2026)

- Item 1: confirmed. All endemic blocks reached under 1 per 10,000 in December 2023; three years must be sustained
  before a dossier goes to WHO; 524 VL cases in 2023 (PMC12364345, 2025 review). Bangladesh was validated in 2023.
- Item 7, FIXED in `b-lsh-hiv-rx`: WHO 2022 South-East Asia regimen confirmed (L-AmB 5 mg/kg days 1, 3, 5, 7, 9, 11
  plus miltefosine 100 mg/day for 14 days; East Africa uses 28 days). Secondary prophylaxis was "L-AmB every 2 to 4
  weeks while CD4 low"; now L-AmB 3 to 5 mg/kg every 3 to 4 weeks until CD4 at least 350/µL or viral load
  suppressed for 6 months (WHO 2022 via Guideline Central summary).
- Item 8: PKDL miltefosine 12 weeks (84 days) is the current Indian recommendation (PMC12364345); a 20 mg/kg L-AmB
  regimen is proposed but not programme policy. Kept.
- Items 2 to 5, 9, 10: consistent with WHO TRS 949 and IDSA/ASTMH 2016; not changed.
- Item 6: contraception "3 months after" matches WHO/NCVBDC; the US label says 5 months. Not changed; uncertain.
- Picture: one Europe PMC search for LD bodies timed out; no picture placed.
