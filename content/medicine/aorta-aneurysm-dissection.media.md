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

## Review (reviewer agent, 17 Dec 2026)

Verify list, item by item:

1. Screening: USPSTF 2019 men 65 to 75 who ever smoked (B) confirmed. ACC/AHA 2022 (Table, PMC9876736): men 65 or over who
   ever smoked (1, no upper age); women 65 or over who ever smoked (2a); first-degree relatives 65 or over (1). ESC 2024
   full text: men 65 or over with a smoking history (I), first-degree relatives from 50 (I); women only selectively.
   **Fixed**: the note said ESC 2024 screens "all men from 65" and gave ACC/AHA a 65 to 75 window.
2. Thresholds: AAA 5.5 men / 5.0 women, ascending 5.5 (5.0 expert centre), growth 0.3/yr x2 or 0.5 in 1 yr, Marfan 5.0
   (4.5), BAV 5.5 (5.0) consistent with ACC/AHA 2022. **Fixed**: "ESC 2024 rapid growth 1 cm/yr" not confirmed;
   replaced with ACC/AHA 2022 0.5 cm a year. Descending 5.5 TEVAR / about 6.0 open kept (ESC wording; not re-checked).
3. Surveillance confirmed in ACC/AHA 2022 (PMC9860464, Table): 3.0 to 3.9 every 3 yr; 4.0 to 4.9 yearly; 5.0 or more
   (women 4.5 or more) every 6 months. Women's 4.5 cm added. ESC 2024 differs (40 to 44 mm every 2 yr, 45 mm or
   more yearly): noted in the text without numbers.
4. Fluoroquinolone avoidance: ACC/AHA 2022 "reasonable to avoid" (2a): kept, wording matches.
5. **Fixed**: ACC/AHA 2022 (PMC9876736 Table T88): SBP below 120 mmHg (or lowest that keeps perfusion), target HR 60 to
   80, IV beta-blocker first (1), non-DHP CCB if beta-blocker contraindicated (2a), vasodilator after. "HR 60 or less,
   SBP 100 to 120" replaced everywhere (impulse block, lesson, pearl, card, question, summary) with "HR about 60,
   SBP below 120".
6. ADD-RS and D-dimer below 500 ng/mL: ADvISED, Nazerian, Circulation 2018: confirmed.
7. **Fixed**: IRAD (Harris KM et al. JAMA Cardiol 2022;7(10)): 0.5% an hour over 48 h with medical management alone
   (23.7% at 48 h), 4.4% at 48 h with surgery. The classic 1 to 2%/h is now framed as old teaching.
8. **Fixed**: ESC 2024 imaging after medically treated type B AAS/IMH at 1, 3, 6 and 12 months then yearly (I, C);
   text now "1, 3 to 6 and 12 months, then yearly". BP below 130/80 kept (ESC 2024 SBP target 120 to 129 in PAAD).
9. ESC 2024: TEVAR in the subacute phase should be considered in selected uncomplicated type B with high-risk features
   (IIa, B): text matches (no class stated).
10. Jain S et al. Int J Cardiol 1996 and Misra R et al. ITAS2010 Rheumatology 2013: real; Indian IV/V pattern agrees
    with vasculitis-large-vessel.

Also fixed: DeBakey IIIb wording ("extends below the diaphragm"). Consistency: Takayasu, Numano IV/V and ITAS2010 match
vasculitis-large-vessel; Leriche matches pad-peripheral-artery-disease.

Picture: re-downloaded from S3; sha256 and 800 x 381 match; PMC JSON license_code "CC BY". Looked at it: axial CTA,
two red arrows on flaps in ascending and descending aorta; small "HU std" ROI overlay, no brand or face. Original
legend ("Stanford type A AAD originating from the ascending and extending down the descending aorta") supports the
caption and title.
