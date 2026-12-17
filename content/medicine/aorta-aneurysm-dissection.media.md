# Media plan: Aortic aneurysm and acute aortic syndromes (ch. 280, topic 1 of 1)

One line per level-1 section: what media it has, or none and why (`docs/agents/content-media.md` §1). 1 picture
placed, no video, 1 active lesson (`b-aorta-lesson`, closing `h-aorta-aas`): a hypertensive man with tearing back
pain, ADD-RS, the CT decision, the inferior-STEMI trap and the order of anti-impulse therapy. The chapter's only lesson.

- `h-aorta-aneurysm`: none. Causes and risk are a table and prose; an ultrasound of a plain AAA adds little that the
  diameter numbers do not. A labelled Decode-style schematic of the aortic segments (root, ascending, arch, descending,
  abdominal) could help later; not needed for sign-off.
- `h-aorta-repair`: none. Thresholds are a table; an EVAR endoleak CT would teach type II, but no CC BY figure was
  found within the time cap.
- `h-aorta-aas`: one picture and the lesson. `b-aorta-ct-image`, after `b-aorta-imaging`: axial contrast CT with a
  flap in both the ascending and descending aorta (kind scan). Teaches what a flap looks like and why ascending
  involvement makes it type A. No brand names; a small scanner text overlay only.
- `h-aorta-treat`: none. The algorithm block teaches the pathway; a photo of a stent graft would be decorative.

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
|---|---|---|---|---|
| aortic-dissection-type-a-ct | https://pmc-oa-opendata.s3.amazonaws.com/PMC7075513.1/cureus-0012-00000006986-i07.jpg | CT angiogram: Stanford type A aortic dissection extending from the ascending to the descending aorta (Figure 7) | CT: Cureus 2020;12(2):e6986, CC BY 4.0, via PMC | 746e36073f3bde481d4048ebf9d5e03642e8453b89e8311ede5627dd36b9d1ed |

800 × 381 px. Licence checked in the PMC open-data JSON: `license_code` "CC BY". Europe PMC returned 503; found
through OpenAlex (CC BY filter) and fetched from the S3 copy. Rejected: PMC10332776 point-of-care ultrasound frames
(scanner brand name on every frame); PMC7140160 (CC BY-NC-SA).

## Drafting notes (builder, 17 Dec 2026)

- Source: Harrison's 21e, chapter 280; `source.pages` 2101 to 2106 (whole chapter). No block-level pages, figures
  or quotations.
- Cross-references, not repeated: Takayasu arteritis and GCA in `vasculitis-large-vessel`; Leriche syndrome and
  limb ischaemia in `pad-peripheral-artery-disease`; STEMI reperfusion in `stemi`.
- Tuning: 4 sections, 41 blocks, 8 questions (2, 2, 3, 1), 17 cards (4, 4, 5, 4), 1 picture, 1 lesson (4 steps).

## Verify

1. AAA screening: USPSTF 2019 (men 65 to 75 who ever smoked, B; selective in men never smoked) and ACC/AHA 2022 wording;
   ESC 2024 "all men from 65, selected women (smokers)": confirm class and exact population.
2. Repair thresholds: AAA 5.5 cm men / 5.0 cm women (ESC 2024, ACC/AHA 2022); ESC 2024 rapid growth 1 cm/year for AAA;
   ascending 5.5 cm (5.0 cm low-risk, expert centre), growth 0.3 cm/yr for 2 years or 0.5 cm in 1 year (ACC/AHA 2022);
   Marfan 5.0 cm (4.5 cm with risk factors); BAV 5.5 / 5.0 cm; descending 5.5 cm TEVAR, about 6.0 cm open.
3. AAA surveillance 3.0 to 3.9 every 3 years, 4.0 to 4.9 yearly, 5.0 or more every 6 months (ACC/AHA 2022 vs ESC 2024 intervals).
4. Fluoroquinolone avoidance in aneurysm patients (ACC/AHA 2022 class and wording).
5. Anti-impulse targets HR 60 or less, SBP 100 to 120 mmHg (ESC 2024 says SBP under 120 and HR under 60?).
6. ADD-RS with D-dimer below 500 ng/mL (ADvISED, Circulation 2018); ESC 2024 algorithm with bedside TTE.
7. Mortality of untreated type A "about 1 to 2 percent an hour" early: confirm current wording.
8. Post-dissection imaging at 1, 6, 12 months then yearly; long-term BP below 130/80 mmHg.
9. ESC 2024 TEVAR in uncomplicated type B with high-risk features (class IIa?).
10. India sources: Jain S et al. Int J Cardiol 1996 (Takayasu in India); Misra R et al. ITAS2010, Rheumatology 2013;
    Indian Takayasu angiographic pattern (type IV/V predominance) wording.
