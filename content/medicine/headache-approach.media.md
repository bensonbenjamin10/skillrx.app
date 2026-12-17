# Media plan: acute headache, red flags and the first hour (Harrison's 21e ch. 16, topic 1 of 1)

One line per level-1 section: the media it carries, or none and why. 1 picture placed, no video, no active lesson
(the decisions here are short rules, taught by the algorithm and questions; the chapter's one lesson is not needed).

- `h-hap-frame`: none. Red flags are a list and a table; a picture of a patient in pain would be decorative.
- `h-hap-thunder`: none. The SAH CT already lives in "Aneurysmal subarachnoid haemorrhage: thunderclap to day 21";
  this note points there instead of repeating it.
- `h-hap-clues`: one picture, placed after `b-hap-papilloedema`: colour fundus photographs and fluorescein angiograms
  of papilloedema before and after treatment (kind: photo). Teaches what a swollen disc looks like, the sign that
  sends a headache to imaging before LP.
- `h-hap-first-hour`: none. The first-hour decisions are an algorithm block.

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
|---|---|---|---|---|
| papilloedema-fundus-before-after | https://pmc-oa-opendata.s3.amazonaws.com/PMC7992911.1/cureus-0013-00000013501-i01.jpg | Papilloedema at admission and after treatment, with fluorescein angiography (Figure 1) | Fundus photo: Cureus 2021;13(2):e13501, CC BY 4.0, via PMC | fd80a6b7b14207bbbce1aa954198791970c328c5f752edefe3aed492c9fc1b4b |

Licence checked from the PMC open-data JSON: `license_code` "CC BY". 800 x 1117 px. No face, no brand.

## Drafting notes (builder, 17 Dec 2026)

- Source: Harrison's 21e ch. 16 (pp. 112 to 116), whole chapter range; own words, no figures or tables copied.
- Scope: a symptom approach only. Migraine, TTH and cluster detail, SAH management, meningitis, GCA and CVT are
  pointed to by note title, not retaught. SNOOP4 and the Ottawa rule overlap with "Headache: red flags, and
  recognising migraine" and the SAH note; wording kept consistent with them (four Ps: pattern change, positional,
  precipitated by Valsalva, papilloedema).
- Tuning: 4 sections, 34 blocks, 8 questions (2, 2, 2, 2), 16 cards (5, 5, 4, 2), 1 picture.

## Verify

1. "About one in ten thunderclap headaches are SAH" (figure varies by series, roughly 10 to 25%).
2. CT within 6 hours near 100% sensitive (Perry BMJ 2011, modern scanner, experienced reader); LP at 12 hours or more.
3. Ottawa rule exclusions as stated (new deficit, prior aneurysm or SAH, brain tumour, 3 or more similar headaches);
   CMAJ 2017 validation citation.
4. Medication-overuse thresholds (15 days simple analgesics; 10 days triptans, ergots, opioids, combinations), ICHD-3.
5. India block sources: the puerperal CVT predominance in Indian series and the named "Indian Academy of Neurology
   consensus on neurocysticercosis" need a precise citation or removal; WHO indoor air quality guideline 2010 for CO.
6. AHA 2024 scientific statement on CVT (title and year).
7. American Headache Society ED migraine guideline 2016 (Orr SL et al., Headache 2016) recommends metoclopramide,
   prochlorperazine, and dexamethasone to prevent recurrence; opioids discouraged.

## Review (reviewer agent, 17 Dec 2026)

Fixed in place:
- `b-hap-thunder`: "about one in ten are SAH" replaced. Series vary from a few per cent (Australian ED cohort, 2022: SAH 3.6%, any serious cause 10.9%; PubMed 35144978) to about a quarter in older series. Now reads "a few per cent to about a quarter SAH, around one in ten some serious cause".
- India block sources: the vague CVT source is now Patil VC et al., J Neurosci Rural Pract 2014;5(3):218-24. About a third of the women were peripartum, and the authors say most Indian series are puerperal. The unverifiable "Indian Academy of Neurology consensus on neurocysticercosis" is replaced by Sankhyan N et al., Indian Pediatr 2021;58:871-80 (Association of Child Neurology consensus; it covers children).
- GCA cross-reference now uses the full title "Large-vessel vasculitis: giant cell arteritis and Takayasu arteritis". The short form matched no note.
- q-hap-snoop reference: Do 2019 is the SNNOOP10 paper (Neurology 2019;92(3):134-44), and the title now says so. SNOOP4's P4 items match it.

Verify list, confirmed:
1. See the fix above.
2. CT within 6 h about 100% sensitive (Perry BMJ 2011), LP at 12 h or more, CTA as an alternative: consistent with AHA/ASA aSAH 2023 and NICE NG228. Kept.
3. Ottawa SAH rule: the six items, the inclusion (alert, 15 or older on MDCalc/CMAJ 2017; JAMA 2013 says "older than 15", a trivial difference) and the exclusions (new deficit, prior aneurysm or SAH, known tumour, 3 or more similar headaches over 6 months or more) are correct (MDCalc; Perry CMAJ 2017;189(45):E1379).
4. MOH thresholds (15 days simple; 10 days triptan, ergot, opioid, combination) match ICHD-3. Correct.
5. Done above. WHO indoor air quality guideline 2010 (CO) correct.
6. AHA 2024 scientific statement on CVT exists (Saposnik et al., Stroke 2024). Kept.
7. AHS 2016 (Orr et al.): metoclopramide, prochlorperazine and SC sumatriptan, dexamethasone against recurrence, and avoid opioids as first line. Consistent.
- No contradiction with headache-migraine-diagnosis, sah-aneurysmal or the coma and neuro notes. Every cross-referenced title is checked against content/medicine. Picture re-checked: the S3 JSON licence is "CC BY", sha256 and 800 x 1117 px match, and the legend (Cureus 2021;13(2):e13501, Fig 1 A-F) matches the alt text and caption. No face or brand.
