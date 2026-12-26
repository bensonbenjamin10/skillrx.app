# Media plan: acute appendicitis, appendix mass and appendiceal tumours (ch. 76, order 1)

- `h-ap-present`: none. Signs are a table; a drawing of appendix positions would teach and is a candidate for a later schematic.
- `h-ap-dx`: `b-ap-ct-image`, CT of an enlarged appendix with an appendicolith and fat stranding. Ultrasound stills found (PMC8357021) were dark with screen text; rejected.
- `h-ap-rx`: none. Decisions and steps.
- `h-ap-mass`: none. Decisions, not appearances.
- `h-ap-tumour`: none. The next step depends on the histology report.

No active lesson: the algorithm and questions cover the decisions.

## Coverage map
- Anatomy, pathology, signs, differential: `h-ap-present`
- Alvarado, AIR, ultrasound, CT, MRI: `h-ap-dx`
- Timing, surgery against antibiotics, operation, normal appendix, post-operative antibiotics, complications: `h-ap-rx`
- Mass, abscess, interval surgery, children, older people, pregnancy: `h-ap-mass`
- NET, LAMN, pseudomyxoma, goblet cell and other cancers: `h-ap-tumour`
- Left out: AAS item table and Paediatric Appendicitis Score (named or implied only); systemic treatment of appendiceal cancer; cytoreduction technique.

## Verify
Checked by the builder (25 Dec 2026):
- WSES 2025 (JAMA Surg 2026;161:283-295), abstract only: 24 hours, 2 to 3 days of antibiotics, laparoscopy, follow-up for neoplasm.
- WSES 2020: pregnancy (ultrasound, MRI, no non-operative treatment), children, stump closure, drains, abscess.
- APPAC 10 years: 44.3% appendicectomy (JAMA 2026;335:1041). APPY 34% against 7%. PERFECT non-inferior. APPIC 10% against 8%, readmission 12% against 6%.
- Peri-APPAC 20% (12 of 60); abscess series 14.3% of 370, 35-year cut-off (JAMA Surg 2025, PMC11966475).
- ENETS 2023: size and margin rules, no follow-up when small, chromogranin A of little use. ICMR STW Appendicitis.

From memory, please check:
1. AIR and Alvarado items and bands.
2. CODA: about 29% at 90 days, 41% with an appendicolith; more complications with an appendicolith.
3. Peri-APPAC tumours "nearly all over 40".
4. SAGES pregnancy: any trimester, 10 to 15 mmHg, tilt "after 20 weeks", no routine tocolytics. The 2024 update could not be opened (fetch budget ran out). Fetal loss "a few per cent, several-fold higher with perforation".
5. Nesti, Lancet Oncology 2023: no survival gain from hemicolectomy at 1 to 2 cm.
6. Cefazolin 2 g with metronidazole 500 mg within 60 minutes; antibiotic-first course of 7 to 10 days.
7. Abscess drainage threshold about 3 to 4 cm; stump under 5 mm.
8. WSES 2025 advice on CT in high-risk patients under 40 is taken from the 2020 edition.

### Review (25 Dec 2026, claude-opus-5-6)
The shared page-fetch budget refused every fetch, so no guideline page was opened in this review. "Recall" means the reviewer agrees from knowledge only.
- Picture: downloaded; sha256, size and CC BY match; caption matches; no identifiers.
- ADDED from recall: example antibiotic-first regimen (ceftriaxone 2 g once a day with metronidazole 500 mg 8-hourly).
- CORRECTED: pregnancy tilt now "once the uterus is large (from about 20 weeks at the latest)", as practice varies on when to start.
- Items 1 to 3 and 5 to 7: recall, no change; source not opened. AIR arithmetic in `q-ap-score` rechecked: total 5.
- open at that review: item 4, SAGES 2024 pregnancy guideline text (pressure, tilt, tocolytics); item 8, WSES 2025 full text on CT under 40 and on tumour follow-up.

### Source check, 25 Dec 2026 (open-access full text through Europe PMC)

This section gives the current state of every item marked "open at that review" above. "Confirmed" means the cited paper, often a review quoting the guideline, states the figure.

- WSES 2025: the recommendations are printed word for word in the appendix of PMC13860966. Confirmed: surgery within 24 hours, one dose of antibiotics before, none after simple disease, 2 to 3 days after complicated disease, removing a normal-looking appendix, antibiotics as an option in adults and children.
- CORRECTED from it: early laparoscopic surgery for an abscess under 35 and in children, and advice against it from 35 years; interval appendicectomy at 6 to 12 weeks recommended from 35 years, not routine in children; suction alone, not lavage; low-dose CT first for most adults, ultrasound where CT is hard to get. The 2020 rule on leaving out CT under 40 was removed. Question `q-ap-interval` and two cards follow.
- SAGES 2024 pregnancy (PMC11133165). CORRECTED: laparoscopic while the fundus is below the umbilicus, either route above it, open entry and no Veress needle. WSES 2025: antibiotics alone only as a fallback.
- Confirmed: CODA 29% and 41% (PMC13754370); no survival gain from hemicolectomy at 1 to 2 cm (PMC10583003, PMC12650395).
- UNCHECKED: pressure of 10 to 15 mmHg, tilt and no routine tocolytics (older SAGES edition, standard teaching; not found in the 2024 text); antibiotic doses; abscess size for drainage.

- Fact check 25 Dec 2026: confirmed ceftriaxone 2 g once a day with metronidazole 500 mg every 8 hours: same regimen seen for jejunal diverticulitis; in appendicitis the same daily dose was seen as 1 g twice a day; UCLA uses 1 g once a day (PMC13283734; PMC13321721; https://asp.mednet.ucla.edu/asp/files/view/guidebook/Abdominal_Infections.pdf), no routine tocolytics in pregnancy (review of BSGE, SAGES and SOGC guidelines PMC10257531); could not confirm abscess of about 3 to 4 cm or more to drain: for the appendix itself; bowel abscess reviews use 3 to 5 cm; left (PMC12658405; PMC13465370).

- Book check 26 Dec 2026 (Bailey & Love 28e ch 76, pp 1335-1353): confirmed Alvarado items, CT about 95%, tumours after an abscess confined to those over 40 in Peri-APPAC, laparoscopy in any trimester with open entry, NET size rules, goblet cell treated as a cancer; corrected age at NET (young adult -> young or middle-aged adult) and gave figures for fetal loss (reviewer: 5% and 20% also in PMC12564574); added perforation risk factors, classic story in half, stop at a firm mass, Rutherford Morison incision, follow-up of LAMN; book differs on age for interval surgery (40), NET after 1 cm, burying the stump, note kept. Still open: abscess of 3 to 4 cm to drain (book gives no size), pressure, tilt, AIR items (not in the chapter).

## Pictures to import

| Library id | S3 file URL | Title | Credit | sha256 |
|---|---|---|---|---|
| appx-ct-appendicolith-stranding | https://pmc-oa-opendata.s3.amazonaws.com/PMC12817488.1/12876_2025_4537_Fig4_HTML.jpg | Axial CT of an enlarged appendix with an appendicolith and fat stranding (Fig 4) | CT: BMC Gastroenterol 2025;26:40, CC BY 4.0, via PMC | 6c9507ac3c6298a84410e6c8e5b70f0effdc62261ca75b818391b5af724bda48 |

All: `license_code` "CC BY" in the PMC open-data JSON, looked at by eye, no face. 574 x 742.
