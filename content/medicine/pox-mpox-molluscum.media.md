# Media plan: Poxviruses, mpox, smallpox and molluscum contagiosum (ch. 196, topic 1 of 1)

One line per level-1 section: what media it has, or none and why (`docs/agents/content-media.md` §1). 2 pictures
placed, no video, no active lesson (a 3-page chapter of recognition facts; no step-by-step decision fits).

- `h-pox-family`: none. The rash comparison is a table; no open-licence smallpox photograph of teaching quality was
  searched for within the time cap, and a historical photo would add little beyond the table.
- `h-pox-mpox`: one picture. `b-pox-mpox-image`, after `b-pox-ulcer-pearl`: clade Ib mpox pustules on the backs of
  the hands, palms and foot, all at one stage (kind photo). Teaches the deep, same-stage pustules and palm
  involvement that separate mpox from chickenpox. No face; no brand.
- `h-pox-mollusc`: one picture. `b-pox-mc-image`, after `b-pox-mc`: clustered umbilicated papules on the trunk with
  dermoscopy of the central core (kind photo). Teaches the umbilicated papule. Patient has advanced HIV (fits the
  pearl that follows). No face.

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
|---|---|---|---|---|
| mpox-clade-ib-hands-pustules | https://pmc-oa-opendata.s3.amazonaws.com/PMC12568009.1/viruses-17-01327-g003.jpg | Clade Ib mpox: pustules at one stage on the hands, palms and foot (Figure 3) | Photo: Viruses 2025;17(10):1327, CC BY 4.0, via PMC | 1f1ee7cba6b9b04217fa684e626dbe65d148b918cbdaa56b43a227688a388521 |
| molluscum-umbilicated-papules-dermoscopy | https://pmc-oa-opendata.s3.amazonaws.com/PMC11951948.1/cureus-0017-00000079686-i02.jpg | Molluscum contagiosum: clustered umbilicated papules on the trunk and their dermoscopy (Figure 2) | Photo: Cureus 2025;17(2):e79686, CC BY 4.0, via PMC | 9a8c38fdc9ec9b4df147062f0463346356e99e8b5cee83056db83c05ca76bfa2 |

743 × 256 px and 750 × 398 px. Licence checked in the PMC open-data JSON: `license_code` "CC BY" for both. Europe
PMC returned 503; found through OpenAlex (CC BY filter) and fetched from the S3 copies. Source captions: Fig 3
(Viruses), monomorphic pustules on hands, palms and sole in the first clade Ib case from Kinshasa; Fig 2 (Cureus),
skin-coloured umbilicated papules and dermoscopy with clover-like white-yellow structures and crown vessels.
Note: the mpox picture's long side is 743 px, above the 640 px floor; it is a wide three-panel strip.

## Drafting notes (builder, 17 Dec 2026)

- Source: Harrison's 21e, chapter 196; `source.pages` 1492 to 1494 (whole chapter). No block-level pages, figures
  or quotations. Kept short in proportion to a 3-page chapter.
- Cross-references: chickenpox detail in `vzv-varicella-zoster`; HIV-related skin disease in `hiv-opportunistic-infections`.
- Tuning: 3 sections, 30 blocks, 7 questions (2, 3, 2), 12 cards (3, 5, 4), 2 pictures, no lesson.

## Verify

1. Smallpox dates: last natural case Somalia October 1977; WHO declaration May 1980; India's last case May 1975.
2. Tecovirimat mechanism (p37, VP37) and FDA smallpox approval (2018); brincidofovir smallpox approval (2021).
3. Clade Ib emergence (Kamituga, South Kivu, late 2023); PHEIC declared 14 August 2024 and ended 5 September 2025.
4. Incubation "usually 6 to 13 days (up to 21)" (WHO).
5. STOMP stopped for futility December 2024 (NIH); PALM007 published NEJM 2025; mortality lower than expected in
   both arms.
6. MVA-BN: WHO prequalification 13 September 2024; adolescent extension October 2024; effectiveness "two thirds to
   four fifths" for 2 doses; PEP within 4 days, up to 14. LC16m8 WHO EUL November 2024 and use in DRC children.
7. India: first case Kerala 14 July 2022 (clade IIb); first clade Ib case Kerala September 2024 (Malappuram).
   Contact monitoring 21 days. Statement that India has not used an mpox vaccine in its programme: confirm.
8. Cantharidin (FDA July 2023) and berdazimer (FDA January 2024) approvals; imiquimod RCTs in children negative.
9. Molluscum natural course "6 to 18 months".
10. Buffalopox outbreaks: states named and the Singh RK 2007 reference: confirm citation (journal, year) or replace.

## Review (reviewer agent, 17 Dec 2026)

Confirmed: clade Ib PHEIC declared 14 Aug 2024 and ended 5 Sep 2025 (WHO DG remarks 5 Sep 2025); 2022 PHEIC July 2022
to May 2023; LC16m8 WHO EUL 19 Nov 2024, single dose, for people over 1 year (WHO news item); MVA-BN 2 doses SC 4
weeks apart; STOMP stopped for futility Dec 2024 and PALM007 showed no faster healing; tecovirimat and brincidofovir
smallpox approvals; cantharidin 2023 and berdazimer 2024; India first case Kerala July 2022, first clade Ib Kerala
Sept 2024. Mpox picture source (Viruses 2025) is the first clade Ib case in Kinshasa; caption matches Figure 3.

Fixed: buffalopox source was miscited; now Singh RK et al., Anim Health Res Rev 2007;8(1):105-14. "Punjab" removed
from outbreak states (only Maharashtra and Karnataka verified). LC16m8 sentence made exact (November 2024, over
1 year) and softened on DRC use.

Pictures: both looked at; alt and captions match; S3 JSON `license_code` "CC BY" re-checked; sha256 matches.

Still uncertain: "India has not yet used an mpox vaccine in its programme" (no contrary report found).
