# Media plan: head and neck cancer (Harrison's 21e ch. 77, topic 1 of 1)

One topic for the chapter (pages 590 to 593, 4 pages). One picture placed, no video, one active lesson
(`b-hnca-lesson`, the chapter's only lesson: a khaini chewer from a screening camp to adjuvant chemoradiation).

- `h-hnca-burden`: one picture, `b-hnca-leuko-image` after `b-hnca-opmd`: non-homogeneous leukoplakia of the tongue.
  Teaches what "non-scrapable, uneven white patch" looks like. Wanted but not found: erythroplakia and oral
  submucous fibrosis (blanching with bands) photos with an accepted licence; searches returned reviews and
  laboratory papers only.
- `h-hnca-diagnosis`: none. Symptoms, work-up and staging are prose and a table; a CT of a neck node would not teach
  a decision here.
- `h-hnca-treatment`: none. Regimens are a table; treatment pictures would be decorative.
- `h-hnca-screening`: none placed. The active lesson carries the screening case. An oral visual examination drawing
  (good light, sulci, lateral tongue) could be a later own schematic.

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
|---|---|---|---|---|
| hnca-leukoplakia-tongue | https://pmc-oa-opendata.s3.amazonaws.com/PMC13499641.1/cureus-0018-00000113181-i01.webp | Non-homogeneous leukoplakia on the dorsum of the tongue (Figure 1) | Photo: Cureus 2026;18(7):e113181, CC BY 4.0, via PMC | a606d7ea9ddbd1cc7549ce185c94eb0b86ba067550bbea8494118541be1e8ab6 |

1600 × 1401 px. Licence checked in the PMC open-data JSON: `license_code` "CC BY". Mouth and moustache only; no
identifiable face, no brand. Source caption: non-homogeneous white plaque about 3.5 × 3 cm on the left lateral
dorsum of the tongue (yellow arrow) and a cleft at the tip (red arrow).

## Drafting notes (builder, 15 Dec 2026)

- Source: Harrison's 21e ch. 77, `source.pages` the whole chapter, 590 to 593. Original writing; guidelines by name.
- Tuning: 4 sections, 36 blocks, 8 questions (1, 3, 3, 1), 16 cards (5, 4, 4, 3), 1 picture, 1 lesson (4 steps).
- Questions per section: burden 1, diagnosis 3, treatment 3, screening 1. Salivary and sinonasal tumours are named
  only.

## Verify

1. GLOBOCAN 2020: lip and oral cavity the commonest cancer in Indian men; India about a third of world cases.
2. GATS-2 (2016-17): smokeless tobacco use about 21% of adults, more than smoking (about 11%).
3. Areca nut IARC Group 1 (Monograph 85, 2004; Monograph 100E).
4. FSS Regulations 2011 clause banning tobacco and nicotine in food (basis of the state gutka bans).
5. AJCC 8 oral cavity depth-of-invasion thresholds 5 and 10 mm.
6. D'Cruz AK et al. NEJM 2015;373:521-9: elective vs therapeutic neck dissection, overall survival benefit.
7. Noronha V et al. JCO 2018;36:1064-72: weekly 30 mg/m2 inferior locoregional control to 3-weekly 100 mg/m2
   (postoperative majority).
8. RTOG 1016 (Gillison, Lancet 2019) and De-ESCALaTE (Mehanna, Lancet 2019): cetuximab inferior.
9. Patil VM et al. JCO 2023: low-dose nivolumab 20 mg every 3 weeks plus metronomic methotrexate and celecoxib (the
   note says "with methotrexate and celecoxib"; the regimen may also include erlotinib, "triple metronomic"). Check.
10. Sankaranarayanan R et al. Lancet 2005;365:1927-33: OVE cut oral cancer mortality in tobacco/alcohol users.
11. NP-NCD (renamed from NPCDCS in 2023): screening for oral, breast, cervical cancer at 30 and over.
12. National Tobacco Quitline number 1800-11-2356.
13. Induction gemcitabine-cisplatin for locoregionally advanced NPC (Zhang, NEJM 2019).
14. Lesson: adjuvant chemoradiation "within about 6 weeks of surgery".

## Review (reviewer agent, 15 Dec 2026)

Fixed:
- Item 9: Patil JCO 2023 (PMID 36265101; ASCO Post Nov 2022): nivolumab 20 mg every 3 weeks added to triple
  metronomic chemotherapy (methotrexate 9 mg/m2 weekly, celecoxib 200 mg twice daily, erlotinib 150 mg daily);
  1-year OS 43.4% vs 16.3%. Regimen table now names erlotinib.
- KEYNOTE-689 (Uppaluri, NEJM 2025; FDA approval 12 June 2025): resectable stage III-IVA HNSCC, PD-L1 CPS 1 or
  more: 2 neoadjuvant cycles, 3 with adjuvant RT +/- cisplatin, then 12 more; EFS HR 0.70. Added to locally advanced
  treatment (FDA approval stated; NCCN category not checked, so not claimed).
- OSMF mechanism: "arecoline-related tannins" corrected to areca tannins and catechins.
- HPV-oropharynx epidemiology softened to "most in the USA" (not all of Europe).
- q-hnca-cisplatin stem: patient now "advised chemoradiation", because NCCN allows RT alone or TORS for some
  p16-positive T1-2 N1 disease.

Confirmed (no change): items 1-8, 10-14 (GLOBOCAN 2020 lip/oral cavity first in Indian men, India about a third of
world cases; GATS-2 21.4% smokeless vs 10.7% smoking; AJCC 8 DOI 5/10 mm; D'Cruz 2015; Noronha 2018; RTOG 1016,
De-ESCALaTE; Lancet 2005 OVE; NP-NCD Operational Guidelines 2023-2030 (renamed from NPCDCS), population screening 30+
for oral, breast and cervical cancer, OVE by frontline workers at SHC-AAM; Quitline 1800-11-2356; Zhang NEJM 2019;
adjuvant RT within 6 weeks). pN3b for multiple nodes with ENE is correct (AJCC 8).
Still uncertain: none material.
