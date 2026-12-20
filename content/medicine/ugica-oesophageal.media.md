# Media plan: oesophageal cancer (Harrison's 21e ch. 80, topic 1 of 2)

Chapter 80 is pages 626 to 635 (10 pages), split into oesophageal (this topic) and gastric cancer
(`ugica-gastric`). 1 picture placed, no video, no active lesson (the chapter's one lesson is in `ugica-gastric`).

- `h-oca-two`: none. The comparison is a table.
- `h-oca-dx`: one picture. After `b-oca-barium-trap`: barium swallow of an irregular, eccentric malignant stricture
  at the lower oesophagus and junction (kind: scan). Teaches the look of a malignant stricture and backs the trap
  that barium gives no tissue. The source tumour is a mixed neuroendocrine-adenocarcinoma at the junction, so the
  caption says "malignant stricture" only. Wanted, not found within the cap: Lugol chromoendoscopy with an unstained
  area.
- `h-oca-rx`: none. The algorithm `b-oca-algo` carries it.
- `h-oca-adv`: none placed. Wanted: endoscopic view of a self-expanding metal stent across a tumour.

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
| --- | --- | --- | --- | --- |
| ugica-barium-malignant-stricture | https://pmc-oa-opendata.s3.amazonaws.com/PMC13062978.1/scr-12-01-25-0692-g002.jpg | Barium swallow: irregular eccentric stricture of the distal oesophagus and junction (Figure 2) | Barium study: Surg Case Rep 2026;12(1):25-0692, CC BY 4.0, via PMC | a0c3280676a8a37d0028c3ea50411cfbbbfdb14436a4efe0dba97e3eacb7a453 |

## Drafting notes (builder, 15 Dec 2026)

- Source: Harrison's 21e ch. 80; `source.pages` 626 to 635. Guidelines cited by name only.
- Tuning: 4 sections, 32 blocks, 6 questions (1, 2, 2, 1), 15 cards, 1 picture.
- Cross-references in words: the note on GERD and Barrett's oesophagus (`oesoph-gerd-oesophagitis`) and the note on
  dysphagia and motility disorders (`oesoph-dysphagia-motility`).

## Verify

1. Overall 5-year survival about 20%.
2. Northeast registries (East Khasi Hills, Kamrup Urban, Mizoram) with oesophageal cancer among the top cancers in
   men; kwai and tuibur as risks; Kashmir risks (Dar et al. Br J Cancer 2012).
3. "Nearly all" Indian oesophageal cancers squamous (check NCRP histology share).
4. CROSS: carboplatin, paclitaxel, 41.4 Gy in 23 fractions; pCR about 49% in squamous.
5. ESOPEC (Hoeppner NEJM 2025): FLOT better OS than CROSS in adenocarcinoma.
6. CheckMate 577: DFS doubled (22.4 vs 11.0 months).
7. PD-L1 thresholds: pembrolizumab CPS 10 or more (KEYNOTE-590; FDA 2025 label), nivolumab TPS 1% or more in
   squamous (CheckMate 648); recent FDA label restrictions.
8. Stent versus brachytherapy evidence (Homs, Lancet 2004).
9. Indian sources: ICMR consensus document for oesophageal cancer (year), Tata Memorial EBM guideline volume.

## Review (reviewer agent, 15 Dec 2026)

Confirmed: 4 (CROSS pCR 49% squamous), 5 (ESOPEC, Hoeppner NEJM 2025), 6 (CheckMate 577 DFS 22.4 vs 11.0 mo),
8 (Homs Lancet 2004), 2 (ICMR-NCDIR NE profile 2021; Dar NA Br J Cancer 2012 Kashmir hookah/nass study).
Consistent with oesoph-gerd-oesophagitis (India mostly squamous, NE and Kashmir) and oesoph-dysphagia-motility.

Fixed:
- CheckMate 577 final OS (2025): HR 0.85, p = 0.11, not significant; added to q-oca-nivo and card.
- 7: PD-L1 wording. FDA (May 2025) restricted first-line pembrolizumab and nivolumab to PD-L1 1 or more; EMA
  thresholds (pembrolizumab CPS 10, nivolumab TC 1% in squamous) now named as European.
- ESOPEC dated NEJM 2025. References: unverifiable "ACG guideline on oesophageal cancer" replaced by ASGE dysphagia
  2014; unverified "ESGE 2022 superficial squamous" replaced by Japan Esophageal Society guidelines 2022; ESMO
  "updated 2025" removed; ICMR oesophageal consensus year (2019) removed as unverified.

Still uncertain: 1 (5-year survival about 20%), 3 (Indian squamous share, "nearly all" in NE/Kashmir).
