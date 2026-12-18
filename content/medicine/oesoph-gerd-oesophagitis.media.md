# Media plan: GERD, Barrett's oesophagus, eosinophilic and caustic oesophagitis (topic 2 of 2, ch. 323)

One line per level-1 section: what media it has, or none and why (`docs/agents/content-media.md` §1). 1 picture, no
video, no active lesson (the chapter's lesson is in topic 1).

- `h-ogo-gerd`: none. Lyon 2.0 is a table; an LA grade picture set would help, but no CC BY one was found in the time.
- `h-ogo-treat`: none. Treatment is a list of decisions.
- `h-ogo-barrett`: none placed. A Barrett's endoscopy (salmon tongues above the gastric folds, Prague C and M) would
  teach well; Europe PMC returned 503 errors on every Barrett's search in this run. Wanted later.
- `h-ogo-eoe`: picture after `b-ogo-erefs`: **EoE at endoscopy, labelled oedema, furrows and rings**
  (`b-ogo-eoe-image`). Shows the EREFS signs the mnemonic names.
- `h-ogo-caustic`: none placed. A Zargar 2b or 3 endoscopy would help; searches failed (503). Wanted later.

## Pictures to import

| Library id | S3 file URL | Title | Credit | sha256 |
|---|---|---|---|---|
| eoe-oedema-furrows-rings | https://pmc-oa-opendata.s3.amazonaws.com/PMC13433513.1/falgy-07-1728648-g002.jpg | Eosinophilic oesophagitis at endoscopy: oedema, furrows and rings (Figure 2) | Endoscopy: Front Allergy 2026;7:1728648, CC BY 4.0, via PMC | 60618283e875e12dee2414c051a7dcb30d3e3a303df1948a1ecb3b448ec75a6e |

Licence checked on the PMC open-data JSON: `license_code` "CC BY". Size 702 x 268 (three labelled panels; small but
above 640 px on the long side). Paediatric case series; endoscopic views only, no faces or names.

## Drafting notes (builder, 15 Dec 2026)

- Source: Harrison's 21e, ch. 323, pages 2423-2433 (whole chapter). No book PDF; written from knowledge of the
  chapter and the named guidelines. No block-level pages or figure numbers.
- Scope: GERD diagnosis and treatment, Barrett's, EoE, infective and pill oesophagitis, caustic injury. Dysphagia and
  motility are topic 1 (`oesoph-dysphagia-motility`); oesophageal cancer is its own chapter and named here only for
  the India angle.
- Tuning: 5 sections, 47 blocks, 11 questions (2, 2, 3, 2, 2), 21 cards (5, 3, 5, 4, 4), 1 picture.

## Verify

1. Lyon 2.0 (Gyawali, Gut 2024;73:361-71): LA B now conclusive; AET thresholds 4% and 6%; over 80 reflux episodes
   supportive (under 40 against); MNBI threshold wording; preference for 96-hour wireless monitoring.
2. ACG 2022 GERD: test before PPI for isolated extraoesophageal symptoms; no metoclopramide; Roux-en-Y for obesity;
   baclofen wording.
3. Vonoprazan vs lansoprazole for LA C/D healing (Laine, Gastroenterology 2023) and "now marketed in India".
4. ISG 2019 consensus: GERD prevalence "roughly 8 to 30%"; NERD and mild oesophagitis predominate; Barrett's less common.
5. ACG 2022 Barrett's: screening risk factors; surveillance 5 and 3 years; LGD: EET preferred, 12-month surveillance
   alternative; cancer risk in non-dysplastic Barrett's "well under 0.5% a year".
6. EoE: AGA/JTF 2020 recommendations as summarised; dupilumab approval (FDA 2022, ages 12 and over; extended 2024).
7. Caustic: endoscopy within 12 to 48 hours and avoid day 5 to week 3; Zargar grades and stricture risk; steroids not
   recommended (WSES 2015, Chirica Lancet 2017).
8. India caustic block: acid (HCl toilet cleaner) predominance in Indian adult series; Zargar 1991 from Srinagar;
   Supreme Court order date 18 July 2013 (Laxmi v Union of India).
9. NCRP 2020 north-east oesophageal SCC statement; Kashmir as a high-incidence pocket.

## Review (reviewer agent, 15 Dec 2026)

- Confirmed: Lyon 2.0 (Gut 2024;73:361-71) thresholds and LA A borderline; ACG 2022 GERD (8-week PPI trial, test first
  for isolated extraoesophageal symptoms, against metoclopramide, RYGB in obesity, baclofen); ACG 2022 Barrett's
  (definition, 3+ risk factors, 5/3-year intervals, LGD EET preferred with 12-month surveillance alternative); AGA/JTF
  2020 EoE and AGREE 2018; dupilumab FDA 2022 (12+), 2024 (1-11); Zargar 1991; Laxmi v Union of India 18 Jul 2013;
  vonoprazan marketed in India (Takeda licensing to Lupin, Zydus and others, 2024).
- Fixed: Q1 stem "no dysplasia" to "no dysphagia"; non-dysplastic Barrett's risk "well under 0.5%" to "roughly 0.2 to
  0.5% a year" (ACG 2022).
