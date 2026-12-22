# Media plan: spinal-benign-srs-cord-tolerance (topic 2 of 2, chapter 43 Spinal Canal Tumors, Perez & Brady 8e)

Coverage map for the whole chapter: see spinal-intramedullary-ependymoma-astrocytoma.media.md.

## Media per section

- `h-sx-ide`: none placed. Wanted later: a CC BY sagittal and axial MRI of a thoracic meningioma with dural tail, or a dumbbell schwannoma (searched Europe PMC 22 Dec; only atypical case reports found).
- `h-sx-srs`: none placed. Wanted later: a CC BY axial isodose plan of spine radiosurgery for a benign intradural tumour or haemangioblastoma showing the fall-off at the cord (search returned none in the time cap).
- `h-sx-cord`: none; tables carry it.
- `h-sx-reirr`: none; calculation text.

## Drafting notes (builder, 22 Dec 2026)

Cord numbers deliberately identical to mscc-spine-sbrt-noms (HyTEC table `b-sb-dose`, Nieder `b-sb-reirr-cord`, Sahgal/HyTEC reirradiation `b-sb-reirr-sbrt`, EQD2 examples). The SBRT reirradiation details are cross-referred to that note by exact title, not repeated. Where the 8e text quotes QUANTEC SRS limits (13 Gy/1, 20 Gy/3) and the Ryu 10%-at-10 Gy partial-volume rule, the note says HyTEC 2021 has replaced them.

## Verify

1. HyTEC cord maximum 12.4-14 / 17 / 20.3 / 23 / 25.3 Gy for 1-5 fractions (Sahgal, IJROBP 2021;110:124-136): same as mscc-spine-sbrt-noms Verify 5.
2. QUANTEC spinal cord (Kirkpatrick, IJROBP 2010): 50/60/69 Gy → 0.2/6/50%; SRS 13 Gy/1, 20 Gy/3 under 1%; reirradiation at 6 months or more with cumulative EQD2 about 60 Gy (book wording "60 Gy or less"). Alpha/beta fit under 1 Gy (0.87) from memory.
3. Nieder 2005/2006: 135.5 Gy2, 98 Gy2, 6 months, risk under about 3% (as in mscc note).
4. Sahgal/HyTEC SBRT reirradiation: cumulative thecal sac EQD2 about 70 Gy, SBRT 25 Gy, 5 months (as in mscc note).
5. Gerszten 2008 (Neurosurgery): 73 patients, 16-30 Gy in 1-5 fractions, control 98%, median follow-up 37 months, pain improved 70% meningioma, 50% schwannoma, 0% neurofibroma, 3 cord injuries at 5-13 months. From the chapter.
6. Daly 2011 (IJROBP): 27 spinal haemangioblastomas, 18-25 Gy in 1-3 sessions (book says 2-3 sessions in one place); 3-year local control 86% from memory (the chapter text omits the number); mean cord maximum 22.7 Gy (17.8-30.9) with 1 myelopathy in 24 treatments.
7. Radiological response of benign intradural tumours 28 to 39% (book), written as "about 30 to 40%".
8. Bijl 2002 rat cord ED50: 20.4 Gy (20 mm), 53.7 Gy (4 mm), 87.8 Gy (2 mm). From the chapter.
9. Ang 2001 rhesus recovery estimates 76%, 85%, 100% at 1, 2, 3 years. From the chapter.
10. Belzutifan: LITESPARK-004 (Jonasch, NEJM 2021); FDA approval August 2021 for VHL-associated RCC, CNS haemangioblastomas and pNET not needing immediate surgery. From memory.
11. Spinal meningioma female predominance "three to four times" and thoracic predominance; clear cell meningioma spinal predilection. From general knowledge; the book says only "more frequent in females".
12. Simpson II recurrence up to about 30% at an average of 12 years (book).
13. Dumbbell nerve sheath tumours 10 to 15% (book).
14. Benign spine radiosurgery doses "about 12 to 16 Gy in 1 or 18 to 25 Gy in 3 to 5": a summary of the series ranges, not a guideline; check or remove.
15. Schwannoma transient enlargement after spinal radiosurgery: extrapolated from vestibular schwannoma experience.
16. Lhermitte onset 2 to 6 months and delayed myelopathy peaks near 13 and 29 months (book); written as "near 1 and 2.5 years".

## Reviewer checks (independent reviewer, 22 Dec 2026)

- Item 5 Gerszten 2008 (Neurosurgery 62:887, PMID 18496194) checked against the abstract: 73 tumours, **single fraction**, tumour maximum 15-25 Gy, radiological control in all at median 37 months, long-term pain relief 73%, 3 cord injuries at 5-13 months. The 8e "16 to 30 Gy in 1 to 5 fractions", "98%" and per-histology pain figures (70/50/0%) do not match the abstract (16-30 Gy in 1-5 is the Stanford Dodd 2006 range), so the row and card `c-sx-gerszten` were rewritten and the per-histology pain claim removed.
- Item 6 Daly 2011 (IJROBP 80:213, PMID 21481724): 27 haemangioblastomas in 19 patients; 17 single fraction median 20 Gy (18-30), 10 given 18-25 Gy in 2-3 sessions; 3-year LC 86%; grade 2 foot drop at 5 months, two grade 1 sensory deficits. The 22.7 Gy (17.8-30.9) cord maximum is the **single-fraction** median, not "in 2 to 3 sessions" as the 8e says; the 1-in-24 myelopathy is from Daly 2012 (IJROBP 82:2025, 24 tumours). `b-sx-series` r2 and `b-sx-volume` corrected.
- Item 14 benign SRS doses: "12 to 16 Gy in 1 / 18 to 25 Gy in 3 to 5" was not a published range; replaced with the verified series ranges (Sachdev 2011, Neurosurgery 69:533, PMID 21832967: 103 tumours, 1-5 sessions, median 2, mean 19.4 Gy, range 14-30; 40% smaller, 59% stable, one transient myelopathy; added as series row r4) and Gerszten single fractions 15-25 Gy. Summary p5 updated.
- Arithmetic redone: EQD2 (alpha/beta 2) 30/10 = 37.5, 20/5 = 30, 8/1 = 20 Gy; BED 135.5 Gy2 = EQD2 about 68 Gy; q-sx-reirr 80 + 75 = 155, 80 + 60 = 140, 80 + 87.5 = 167.5, 80 + 45 = 125 Gy2: all correct.
- Items 1, 3, 4 (HyTEC, Nieder, Sahgal) identical to mscc-spine-sbrt-noms; items 2, 8, 9, 12, 13, 16 confirmed against the chapter. Item 10 belzutifan: FDA August 2021, LITESPARK-004, consistent.
- Originality: 6-word overlap scan against the chapter clean except stock phrases.
