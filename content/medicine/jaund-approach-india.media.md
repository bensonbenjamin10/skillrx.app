# Media plan: Jaundice: where the block is, and the fevers that cause it in India (topic 1 of 1, Harrison's 21e ch. 49)

Wave 3 light note. One picture (reused), no video, no active lesson. `source.pages` is the whole chapter, 315-320.

- `h-ja-see`: **image `b-ja-icterus-image`**: scleral icterus, marked and fading. Teaches the sign and where to look.
  Reused file: same sha256 as `b-avh2-icterus-image` in avh-clinical-liver-failure, so source.title and
  source.credit are copied exactly from that block (library keeps the first import's wording).
- `h-ja-obstr`: none, why: an MRCP of a dilated duct would teach, but the duct pictures belong in "Bile duct stones,
  cholangitis and gallbladder cancer" and "Pancreatic adenocarcinoma: risk, work-up, resectability and treatment".
- `h-ja-india`: none, why: the conjunctival suffusion of leptospirosis would teach, but needs a face; the table
  carries the differential.

## Pictures to import

| Library id | S3 file URL | Title | Credit | sha256 |
|---|---|---|---|---|
| avh-scleral-icterus (already in the library from avh-clinical-liver-failure; reuse, no new import) | https://pmc-oa-opendata.s3.amazonaws.com/PMC12916257.1/CCR3-14-e72080-g003.jpg | Scleral icterus, marked and after treatment (Figure 1) | Photo: Clin Case Rep 2026;14(2):e72080, CC BY 4.0, via PMC | 6a85efd08d702cdf696783fefdb1f5e5ef22b60517261cf07306d0e3324815fd |

## Drafting notes (builder, 17 Dec 2026)

- Original writing from Harrison's 21e ch. 49. Symptom note: cross-referred by exact title, not repeated:
  "Inherited hyperbilirubinaemias and the approach to jaundice"; "Haemolytic anaemia: the approach, and the
  inherited membrane and enzyme defects"; "Approach to liver disease and reading the liver tests: patterns, R ratio
  and synthetic function"; "Pancreatic adenocarcinoma: risk, work-up, resectability and treatment"; "Bile duct
  stones, cholangitis and gallbladder cancer"; "Hepatitis viruses A to E and reading the serology"; "Acute viral
  hepatitis: the illness, liver failure and treatment"; "Leptospirosis: from monsoon fever to Weil's disease".
- Tuning: 3 sections, 18 blocks, 4 questions (1, 1, 2), 10 cards (4, 4, 2), 1 picture (reused), 0 lessons.
  Warm-up: `q-ja-urine`, `q-ja-lepto`.

## Verify

1. Scleral icterus threshold about 2.5-3 mg/dL (Harrison's says over 3 mg/dL for clinical detection; some say 2-3).
2. Urobilinogen low or absent in complete obstruction; raised in haemolysis.
3. Leptospirosis treatment per NCDC 2015: doxycycline 100 mg twice daily for mild; IV penicillin G or ceftriaxone
   for severe. States listed as endemic.
4. Hepatitis E in third-trimester pregnancy: high maternal mortality (figures 15-25% widely quoted; no number in the
   note). HEV-ACLF in cirrhosis.
5. Gallbladder cancer clustering in the Gangetic plain (NCRP 2020; Indian cancer atlas).
6. Tokyo 2018: urgent biliary drainage for severe (grade III) cholangitis; MRCP not to delay drainage.
7. Dengue: AST raised more than ALT.

## Picture register

Reuse row appended to /mnt/project-files/content/image-register/image-register.md (17 Dec 2026).

## Review (reviewer agent, 17 Dec 2026)

No content errors found. Reused picture checked: sha256 6a85efd0... is also in avh-clinical-liver-failure, and
source.title, source.credit, from and licence match that block exactly.

Verify list:
1. Scleral icterus at about 2.5 to 3 mg/dL: confirmed range; kept.
2. Urobilinogen low/absent in complete obstruction, raised in haemolysis: confirmed.
3. NCDC leptospirosis: doxycycline 100 mg twice daily (mild), IV penicillin G or ceftriaxone (severe); endemic
   states match "Leptospirosis: from monsoon fever to Weil's disease".
4. HEV: third-trimester acute liver failure with high maternal mortality (genotype 1; Indian series, e.g. Kashmir,
   PMC8310059) and HEV-ACLF in cirrhosis: confirmed; no number given, consistent with the hepatitis notes.
5. Gallbladder cancer on the Gangetic plain: confirmed (NCRP).
6. Tokyo 2018: urgent drainage in severe cholangitis; MRCP must not delay it: confirmed.
7. Dengue AST more than ALT: confirmed.
