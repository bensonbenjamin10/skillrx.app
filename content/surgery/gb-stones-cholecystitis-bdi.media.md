# Media plan: gallstone disease, safe cholecystectomy and bile duct injury (ch. 71, order 1)

- `h-gb-stones`: none. Presentations compare best in a table.
- `h-gb-acute`: none. Criteria, grades and an algorithm; an ultrasound still would add little.
- `h-gb-safe`: `b-gb-cvs-image`, cystic duct and artery dissected apart in four patients. Also the lesson `b-gb-lesson` (judge the view, bail out, order the response to an injury).
- `h-gb-cbd`: none. Risk groups and criteria are tables.
- `h-gb-bdi`: none. The six-panel cholangiogram figure was removed at review (scanner text, see Verify); the Strasberg table and the algorithm carry the section.

## Coverage map
- Anatomy and variants; gallstone presentations; investigation; silent stones; colic: `h-gb-stones`
- Acute cholecystitis (TG18), timing, cholecystostomy, gangrene, perforation, emphysematous, acalculous: `h-gb-acute`
- Laparoscopic cholecystectomy, critical view, bailout: `h-gb-safe`
- Duct stones, ERCP, duct exploration, cholangitis: `h-gb-cbd`
- Bile duct injury: recognition, Strasberg, timing, hepaticojejunostomy, follow-up: `h-gb-bdi`
- Left out: gallstone pancreatitis (taught in the pancreas note); jaundice work-up, choledochal cyst, PSC, strictures, cholangiocarcinoma and gall bladder cancer (planned chapter 71 notes, wave 3).

## Verify
Checked by the builder (25 Dec 2026):
- WSES BDI 2020 statements (table 11): CVS, bailout, incidence 0.1 to 0.3%, minor against major repair, 72 hours / 3 weeks timing.
- ICMR STW Gall stone disease: indications, same-admission surgery in mild pancreatitis.
- TG18 criteria, grades, flowchart, antibiotic duration; ASGE 2019; ESGE 2019 drainage times: confirmed by the reviewer of the medicine biliary notes (15 Dec 2026), not re-fetched here.

From memory, please check:
1. C-GALL (BMJ 2023): no difference in pain or quality of life at 18 months.
2. CHOCOLATE (BMJ 2018): major complications 12% against 65%.
3. WSES 2020 acute calculous cholecystitis: within 7 days of admission and 10 days of onset (WSES BDI says within 48 h, no more than 10 days).
4. Strasberg and Bismuth E definitions; treatment of B and C.
5. Choledochotomy only if the duct is about 8 to 10 mm or more; primary closure preferred to T-tube.
6. Anastomotic stricture 10 to 20%; "fewer than half of injuries are seen at operation"; Roux limb 40 to 60 cm.
7. Cholecystostomy tube left about 3 to 6 weeks.
8. Doses: diclofenac 75 mg IM (max 150 mg a day); ceftriaxone 1 to 2 g daily; metronidazole 500 mg 8-hourly; piperacillin-tazobactam 4.5 g 6 to 8-hourly.
9. Whether a newer Tokyo Guidelines edition than 2018 has been published: one search found none.
10. North-south gradient in gallstones and gall bladder cancer: general statement, no figure given.

### Review (25 Dec 2026, claude-opus-5-6)
The shared page-fetch budget refused every fetch, so no guideline page was opened in this review. "Recall" means the reviewer agrees from knowledge only.
- REMOVED: picture `gb-bdi-ercp-mrcp-ptc` (PMC10598674). No patient name is legible, but panels A and D show the hospital name, part of a date or time line and the tail of an examination or patient number. Do not import it.
- Picture `gb-lapchole-cystic-duct-artery`: downloaded, sha256, size and CC BY match; caption matches; no identifiers.
- Item 9, Tokyo Guidelines: two searches (25 Dec 2026) returned no edition after TG18; 2025 to 2026 papers in the results still discuss TG18. Not proof that none exists.
- TG18 criteria, grades, flowchart, antibiotic durations; ASGE 2019; ESGE 2019 times: consistent with the reviewed medicine biliary notes.
- ADDED: polyp 6 to 9 mm with risk factors (European joint guideline 2022, as confirmed in the medicine gallstone note).
- ADDED from recall: stone types, Mirizzi and gallstone ileus operations, cholecystectomy in pregnancy.
- Items 1, 2, 4, 5, 6, 7, 8, 10: recall, no change; source not opened.
- open at that review: item 3 (WSES 7 days / 10 days); a newer SAGES guideline on managing bile duct injury after cholecystectomy was found by search but could not be read. Compare its advice on timing of repair with the WSES 2020 algorithm.

### Source check, 25 Dec 2026 (open-access full text through Europe PMC)

This section gives the current state of every item marked "open at that review" above. "Confirmed" means the cited paper, often a review quoting the guideline, states the figure.

- Confirmed: WSES 2020, surgery within 7 days of admission and 10 days of onset (PMC13391543, PMC11513689).
- Confirmed: WSES 2020 bile duct injury, repair within 72 hours with expertise, else after at least 3 weeks (PMC8190978).
- CORRECTED: repair timing. A 2024 meta-analysis found more complications and strictures at 2 to 6 weeks than after 6 weeks (PMC10911473; a 2025 review agrees, PMC12734171). Added to `b-gb-bdi-algo`, `b-gb-bdi-follow` and `q-gb-timing`, whose key no longer rests on 3 weeks.
- CORRECTED: pregnancy, SAGES 2024 (PMC11133165): laparoscopic cholecystectomy in cholecystitis; either course for third-trimester colic.
- UNCHECKED: the newer SAGES guideline on managing bile duct injury (no open copy found).

- Fact check 25 Dec 2026: corrected newer SAGES guideline on bile duct injury: delayed repair "after at least 3 weeks (WSES 2020); many wait 6 weeks or more" -> "SAGES-AHPBA 2025 suggests after more than 6 weeks; WSES 2020 set at least 3"; same in the follow-up text, the timing question and the guideline list. Its advice is conditional, very low certainty. It leaves room for early repair when the injury is found at operation or within a week and an expert is there (https://www.sages.org/publications/guidelines/guideline-for-the-management-of-bdi-following-cholecystectomy/).

- Book check 26 Dec 2026 (Bailey & Love 28e ch 71, pp 1232-1254): confirmed anatomy, TG18 tables, silent stones 1 to 2% a year, critical view, Strasberg A to E5, Roux-en-Y repair; corrected diclofenac caution (pregnancy added); added stone extraction technique in gallstone ileus, polyp mimics, 15% with symptoms after surgery, 30 W diathermy, T-tube care, biliary ascariasis, open technique; book differs on ultrasound wall limit, injury rate (0.5%), share seen at operation (15%), polyp age, third-trimester surgery, fundus-first as a bailout, antibiotic choice, prophylaxis for every case (reviewer added: none in low-risk planned surgery, one dose if risk is raised, from ASHP, Surgical Infection Society and Australian guidelines as summarised in PMC12916073) (kept the note's guidelines).

## Pictures to import

| Library id | S3 file URL | Title | Credit | sha256 |
|---|---|---|---|---|
| gb-lapchole-cystic-duct-artery | https://pmc-oa-opendata.s3.amazonaws.com/PMC12162114.1/cureus-0017-00000085159-i02.jpg | Laparoscopic views of the cystic artery lying posteromedial to the cystic duct (Figure 2) | Photo: Cureus 2025;17(5):e85159, CC BY 4.0, via PMC | f46562803f14c88228ee4117169d75bc15e9d5c7307932b4ebb0c533aaa1741e |

All: `license_code` "CC BY" in the PMC open-data JSON, looked at by eye, no face.
