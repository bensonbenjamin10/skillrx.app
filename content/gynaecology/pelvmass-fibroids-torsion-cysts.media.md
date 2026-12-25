# Media plan: pelvic mass (Williams Gynecology, chapter 9)

- `h-pm-approach`: none. Two ultrasound pictures were rejected because the machine name was printed on them; patterns are in `b-pm-patterns`.
- `h-pm-cysts`: none. The only dermoid scans found showed an unusual form.
- `h-pm-torsion`: `b-pm-torsion-img`, sagittal CT of a twisted pedicle.
- `h-pm-fibroid`: none. Types and changes are tables.
- `h-pm-treat`: `b-pm-uae-img`, MRI before and after embolisation; the choice is taught by `b-pm-algo`.

## Coverage map

Written from knowledge of the subject, not from the book's text.

| Teaching point | Where |
| --- | --- |
| Causes by age, examination, tests | `b-pm-age`, `b-pm-exam`, `b-pm-tests` |
| Ultrasound patterns, IOTA simple rules | `b-pm-patterns`, `b-pm-iota` |
| Blocked outflow in the adolescent | `b-pm-trap-teen` |
| Functional, haemorrhagic, dermoid cysts; follow-up; cystectomy; pregnancy | `h-pm-cysts` |
| Torsion, rupture, abscess; keeping the ovary | `h-pm-torsion` |
| Fibroid biology, FIGO types, degeneration, fertility, pregnancy, sarcoma | `h-pm-fibroid` |
| Drugs, embolisation, myomectomy, hysterectomy | `h-pm-treat` |
| Hysterectomy steps, adenomyosis | left out: in the abnormal bleeding note (chapter 8) |
| RMI, ADNEX, staging of ovarian cancer | left out: in the ovarian cancer note (chapter 35) |
| Endometrioma treatment | left out: chapter 10 note |
| Tubo-ovarian abscess drugs | left out: chapter 3 note |
| Germ cell and sex cord tumours | left out: chapter 36 |

## Verify

Read by the builder on 25 Dec 2026 (open-access papers):
- LIBERTY 73% and 71% against 19% and 15%, volume 25 to 30% smaller, PRIMROSE doses: PMC13156125, PMC12327220. Relugolix 24-month US limit, no limit in the EU: PMC13557153.
- Elagolix 300 mg twice a day with add-back: PMC12657715.
- FEMME: re-intervention 24% at 4.5 years, REST 32% at 5 years: PMC13337861; pregnancy 48% against 62%: PMC12565079.
- Unexpected sarcoma 0.277% (FDA 2017): PMC13706578. Fibroids in over 70% by 50: PMC13866412.
- Doppler flow does not exclude torsion: PMC13199951, PMC13743359. Dusky ovary recovers: PMC13705789.
- Misoprostol 400 micrograms an hour before myomectomy: PMC13427204, PMC13527802.
- Dermoid malignant change 0.17 to 3% across series: PMC10377960, PMC10243380; bilateral in about 10%: PMC10377960.
- Simple cyst sizes agree with the ovarian cancer note.

Not opened, from memory:
1. Linzagolix 200 mg without add-back for at most 6 months (EU label).
2. Embolisation: about half the volume at 6 months; symptom relief in 8 to 9 of 10.
3. Caesarean at 37 to 38 weeks after deep myomectomy (ACOG); 3 to 6 months before conception.
4. Elective surgery in pregnancy at 14 to 22 weeks; progesterone if the corpus luteum goes before 10 weeks.
5. Bone density at about a year on a GnRH antagonist.
6. Ulipristal status by country; licensing of the antagonists in India.
7. Vasopressin dose deliberately not given (dilutions vary between units).

### Review, 25 Dec 2026 (second agent)

- Confirmed: linzagolix 200 mg alone under 6 months and a bone scan at 1 year (EMA product information); elagolix dose and 24 months (US label); embolisation: volume down 50 to 70%, bleeding better in 80 to 90% (PMC13301987); caesarean at 37 0/7 to 38 6/7 weeks after myomectomy, earlier if extensive, and 3 months or more before conception (PMC13795982).
- Corrected: relugolix combination shrinks the uterus by about 13%, and the fibroid change was not significant (PMC9684252; it said a quarter); surgery in pregnancy 16 to 20 weeks (PMC4402440, PMC3673365; it said 14 to 22); progesterone before 8 to 10 weeks (PMC3673365 gives 8); no power morcellation over 50 as well as after the menopause (PMC13706578); reference on the red degeneration question, which did not support it.
- Added: fibroma and Meigs syndrome.
- UNCHECKED: ulipristal status by country; licensing of the antagonists in India; centchroman in the ICMR workflow; progesterone limit of 10 weeks.
- Pictures: sha256 and margins checked. The torsion CT licence changed to CC BY 3.0, the version in the PMC record.

### Correction, 25 Dec 2026 (third agent)

- Hidden sarcoma changed from "about 1 in 350" to 1 in 225 to 1 in 580, the current FDA estimate (FDA page on laparoscopic power morcellators, read today), in the trap and its card. It now agrees with the uterine sarcoma note.

Fact check 25 Dec 2026: confirmed progesterone if the corpus luteum goes before 10 weeks (PMC9409682, a case series, not a guideline); ulipristal withdrawn in Canada for liver injury (Health Canada 2020) and restricted by the EMA (EMA notice title only); in India relugolix combination approved for fibroids, elagolix for endometriosis pain (August 2024), linzagolix not approved (PMC13852945). Could not confirm the Indian status of ulipristal 5 mg.

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
| --- | --- | --- | --- | --- |
| pelvmass-torsion-pedicle-ct | https://pmc-oa-opendata.s3.amazonaws.com/PMC8432481.1/cureus-0013-00000017082-i04.jpg | Sagittal CT showing the twisted pedicle of an ovarian cyst (Figure 4) | CT: Cureus 2021;13(8):e17082, CC BY 3.0, via PMC | a73f6dde473284881a2ec612f23083959f3b8641ce60937701e9cd9e1d5f3398 |
| pelvmass-fibroid-uae-mri | https://pmc-oa-opendata.s3.amazonaws.com/PMC11780029.1/42155_2025_520_Fig1_HTML.jpg | MRI of fibroids before and after uterine artery embolisation (Figure 1) | MRI: CVIR Endovasc 2025;8:9, CC BY 4.0, via PMC | 7cd3c8bbec9f953ddeaf0ce59005e6cc91af561b0ae52fe5dddd5fc062078689 |
