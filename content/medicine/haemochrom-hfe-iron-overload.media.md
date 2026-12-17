# Media plan: haemochromatosis (ch. 414, topic 1 of 1)

One line per level-1 section: the media it has, or none and why. One picture, no video, no active lesson (the
diagnostic path is an algorithm block and the treatment is a short schedule; a lesson would repeat them).

- `h-hc-what`: none. Hepcidin and ferroportin are told in two sentences; a pathway drawing would be a standard redraw.
- `h-hc-clinical`: none placed. A hand X-ray with hook osteophytes of MCP 2 and 3 would teach; not found in the
  time cap (OpenAlex searches 17 Dec turned up only review figures).
- `h-hc-dx`: one picture, `b-hc-mri` after `b-hc-ferritin-trap`: axial T2 gradient-echo MRI with a dark liver and a
  spared (grey) spleen, which teaches the parenchymal pattern of HFE overload against transfusional overload.
- `h-hc-treat`: none. Venesection is a schedule, not a picture.

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
|---|---|---|---|---|
| haemochrom-mri-dark-liver | https://pmc-oa-opendata.s3.amazonaws.com/PMC11578537.1/cureus-0016-00000074091-i03.jpg | MRI in hereditary haemochromatosis: dark liver, spared spleen (Figure 3) | MRI: Cureus 2024;16(11):e74091, CC BY 4.0, via PMC | 0c100a3fec8ad95952afbd2ca023c946e68464b27325469f3550a855fc361c52 |

Licence: PMC11578537 `license_code` "CC BY" (S3 .json, read 17 Dec 2026). 750 x 582 px. Looked at: no face, no brand;
the incidental renal cyst is named in the alt text and caption.

## Drafting notes (builder, 17 Dec 2026)

- Source: Harrison's 21e ch. 414; `source.pages` 3230 to 3234. No block-level pages, figure numbers or quotations.
- Tuning: 4 sections, 31 blocks, 6 questions (1, 1, 2, 2), 17 cards (4, 4, 5, 4), 1 picture, no lesson.
- Picture search: Europe PMC returned 503 on 17 Dec; OpenAlex used per the brief.

## Verify

1. EASL 2022: the diagnostic thresholds (TSAT above 45%; ferritin above 300 men, 200 women, or the lab ULN).
2. EASL 2022 venesection targets: induction to ferritin "about 50 to 100 micrograms/L" (EASL 2022 may say 50 or below
   in induction); maintenance ferritin 50 to 100 and TSAT below 50%. Haemoglobin threshold before each venesection
   left unstated on purpose.
3. 500 mL removes 200 to 250 mg iron; transfusion unit 200 to 250 mg.
4. Ferritin above 1000 with raised ALT / low platelets / hepatomegaly as the staging threshold; below 1000 with normal
   ALT makes cirrhosis very unlikely.
5. C282Y homozygosity about 1 in 200 in northern Europeans; over 80% of cases in that population.
6. "Several-fold" cirrhosis risk with heavy alcohol (often quoted about 9-fold above 60 g/day).
7. India block: Thakur V et al, J Gastroenterol Hepatol 2004 citation; "India has the largest number of children with
   thalassaemia major in the world".
8. Skin pigmentation "from melanin more than iron".

## Review (reviewer agent, 17 Dec 2026)

Checked against EASL 2022 (J Hepatol 2022;77:479), ACG 2019 (Kowdley) and BSH 2018. Fixed:
- Venesection targets (`b-hc-venesect`, `q-hc-target`, `c-hc-target`, summary): EASL 2022 induction target is ferritin
  50 micrograms/L, not lower (ACG 2019 accepts 50 to 100); maintenance 50 to 100. EASL 2022 advises against steering
  treatment by TSAT, so "TSAT below 50%" removed.
- `b-hc-tsat`: added EASL 2022 sex-specific TSAT (above 45% women, above 50% men).
- India source: Thakur V, Guptan RC, Hashmi AZ, Sakhuja P, Malhotra V, Sarin SK. J Gastroenterol Hepatol 2004;19:86-90
  (confirmed via IAS repository and WJG 2007 reference list); shortened to fit the 120-character limit.
Confirmed: Verify 1, 3, 4 (ferritin >1000 or abnormal enzymes for staging), 5, 8. Verify 6 kept as "several-fold".
Verify 7 thalassaemia claim is the widely quoted NHM statement; kept. Consistent with cirrhosis (TSAT >45% then HFE) and
hb-thalassaemia (chelation).
Picture: re-downloaded from S3, sha256 matches, 750 x 582, licence CC BY (S3 .json). Looked at it: dark liver
(yellow arrow), grey spleen (green arrowhead), bright 8.4 cm right upper-pole renal cyst (star), as the source caption
says. Alt and caption accurate.
