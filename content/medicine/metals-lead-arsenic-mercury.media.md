# Media plan: heavy metals, lead, arsenic and mercury, and chelation (topic 1 of 1, Harrison's 21e ch. 458)

One line per level-1 section: the media it carries, or none and why. 2 pictures placed, no video, no active lesson
(the chelation choice is carried by an algorithm block; a step-by-step case added little over it).

- `h-metals-lead`: none placed. A smear with basophilic stippling or a knee X-ray with metaphyseal lead lines would
  teach. No CC BY or CC0 figure with a long side of 640 px or more and a clear finding was found inside the chapter's
  20-minute picture budget. The organ table and the stippling text carry the section.
- `h-metals-arsenic`: 2 photos. `b-metals-as-raindrop-image` (raindrop pigmentation on trunk and limbs) and
  `b-metals-as-keratosis-image` (palmoplantar arsenical keratoses). Both are the signs a doctor in West Bengal or Bihar
  must recognise at a glance, and no prose describes them as well. No face is visible.
- `h-metals-mercury`: none. The three forms are a comparison, which a table carries; a photo of a thermometer or a
  fish would be decorative.
- `h-metals-chelation`: none. The teaching is the order and choice of agent, carried by the table and algorithm.

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
|---|---|---|---|---|
| arsenic-raindrop-pigmentation | https://pmc-oa-opendata.s3.amazonaws.com/PMC13571251.1/gr1.webp | Raindrop pigmentation of chronic arsenic exposure on the trunk and limbs (Figure 1) | Photo: JAAD Case Rep 2026;76:78-82, CC BY 4.0, via PMC | b297446581db1a50f1daf06cd01c6878cc89fc9354ca235f21ebb1e31f4a2a54 |
| arsenic-palmoplantar-keratoses | https://pmc-oa-opendata.s3.amazonaws.com/PMC13571251.1/gr2.webp | Palmoplantar arsenical keratoses (Figure 2) | Photo: JAAD Case Rep 2026;76:78-82, CC BY 4.0, via PMC | fa34821e8e53e29c72c7efddd6524c7648c3e65693da90d467d5a515546b69fc |

Licence checked in the S3 record `PMC13571251.1.json`: `license_code` "CC BY". Sizes 1600 x 1534 and 1600 x 760.
Both looked at: trunk, back, forearms and shins; palms and soles. No face, no brand name.

## Drafting notes (builder, 17 Dec 2026)

- Source: Harrison's 21e ch. 458, pages 3579 to 3581 (whole chapter range). Original writing; guidelines named only.
- Chapter split (3 pages, so 1 topic): `metals-lead-arsenic-mercury`.
- Tuning: 4 sections, 37 blocks, 7 questions (2, 2, 2, 1), 17 cards (4, 4, 5, 4), 2 pictures, no lesson.
  Warm-up: `q-metals-lead-source`, `q-metals-arsenic-water`.
- Cross-references: iron overdose and desferrioxamine stay in the poisoning chapter (`tox-approach`); the
  remedy-history habit matches the tox notes.
- Fixed in this pass: `q-metals-lead-source` sat directly under `b-metals-lead-india`, which it teaches; the India
  block now sits before the trap block.

## Verify

1. CDC blood lead reference value 3.5 µg/dL (lowered from 5 in October 2021), and its meaning (97.5th centile).
2. About 90% of the adult lead body burden in bone.
3. Lead inhibits ALA dehydratase, ferrochelatase and pyrimidine 5'-nucleotidase; stippling from retained RNA.
4. UNICEF and Pure Earth *The Toxic Truth* (2020): about 275 million Indian children above 5 µg/dL.
5. Saper et al. JAMA 2008: about 21% of Ayurvedic products bought online had detectable lead, mercury or arsenic.
6. WHO arsenic guideline 10 µg/L; BIS IS 10500:2012 limit 0.01 mg/L with no relaxation in the absence of an
   alternative source (the 2012 revision removed the 0.05 mg/L permissible limit).
7. Arsenic-affected states and the Bihar districts named (Bhojpur, Buxar, Patna, Bhagalpur).
8. Acute arsenic: QT prolongation and torsades; neuropathy at 1 to 3 weeks; Mees lines.
9. Arsenobetaine in seafood non-toxic; abstain 2 to 3 days (some labs say 3 to 5) before repeat urine arsenic.
10. BAL avoided in methylmercury and elemental mercury; DMSA or DMPS preferred.
11. Chelation thresholds in children: succimer at 45 to 69 µg/dL; 70 µg/dL or more admit with BAL plus CaNa2EDTA;
    EDTA starts with the second BAL dose about 4 hours after the first; course 5 days; succimer 19 days.
12. Fatal hypocalcaemia from Na2EDTA given in error (CDC MMWR 2006).
13. Thallium: Prussian blue; alopecia about 2 to 3 weeks after exposure.
14. Cadmium: chelation not advised (may increase renal cadmium).
15. Availability of DMSA, CaNa2EDTA, BAL, DMPS and Prussian blue in India, stated as general practice, not from a
    single national source.

## Review (reviewer agent, 17 Dec 2026)

Confirmed:
- Verify 1: CDC BLRV 3.5 µg/dL (Oct 2021), 97.5th centile of NHANES; note wording correct.
- Verify 4: UNICEF/Pure Earth *The Toxic Truth* 2020, about 275 million Indian children above 5 µg/dL.
- Verify 5: Saper JAMA 2008, about 21% of products bought online had detectable metals.
- Verify 6: WHO provisional guideline 10 µg/L; BIS IS 10500:2012 0.01 mg/L, no relaxation.
- Verify 11: child thresholds (45 to 69 succimer, 19 days; 70 or more admit, BAL plus CaNa2EDTA; EDTA from the second BAL dose) match CDC/AAP practice.
- Verify 12: MMWR 2006 deaths from Na2EDTA given in error.
- Adult chelation thresholds checked against Kosnett et al. EHP 2007 (≥100 almost always; 80 to 99 consider; 50 to 79 only if significant symptoms).
- Verify 2, 3, 8, 9, 10, 13, 14 consistent with standard toxicology texts.
- Pictures: both looked at; S3 `license_code` "CC BY"; sha256 re-computed and matches. Source is a Kuwait case with household well water (figures 1 and 2 captions match what is visible). No face.
- Consistency: no conflict with `tox-approach` (iron, whole bowel irrigation for lead).

Fixed:
- Card `c-metals-as-belt`: "no relaxation" applied only to BIS (WHO gives a guideline value).
- `b-metals-chel-principle`: added adult chelation thresholds (Kosnett 2007), which the note lacked.

Still uncertain: Verify 7 (district list) and 15 (antidote availability in India) are stated generally and left as written; no doses are given in the note, by design.
