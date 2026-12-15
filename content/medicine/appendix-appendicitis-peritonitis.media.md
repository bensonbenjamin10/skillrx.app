# Media plan: appendicitis and peritonitis (topic 1 of 1, ch. 331)

One line per level-1 section: what media it has, or none and why (`docs/agents/content-media.md` §1). 1 picture
placed, no video, and the chapter's one active lesson (`b-ap-lesson`: add up an AIR score, choose imaging, sort what
favours antibiotics first or surgery, decide on post-operative antibiotics).

- `h-ap-present`: none. The signs are a table; a photo of a patient pointing at McBurney's point would show a face or
  add nothing. A labelled schematic of appendix positions (retrocaecal, pelvic, subhepatic) would teach; candidate for
  a later Decode-style drawing.
- `h-ap-diagnosis`: one picture, `b-ap-ct-image` after `b-ap-imaging`: coronal CT of a dilated appendix with
  appendicoliths. Teaches what CT shows and what an appendicolith looks like, which `q-ap-coda` and the lesson use.
  A non-compressible appendix on ultrasound was found (PMC13692417) but carried the scanner's brand name; rejected.
- `h-ap-treat`: the active lesson. No picture: decisions, not appearances.
- `h-ap-peritonitis`: none placed. A CT of omental thickening in tuberculous peritonitis (PMC13083114, Fig 2, CC BY)
  was found but is 767 px, from a peritoneal dialysis patient, and teaches little beside the text; a laparoscopic
  photo of peritoneal tubercles would teach and was not found under CC BY in the time cap.

## Pictures to import

| Library id | S3 file URL | Title | Credit | sha256 |
|---|---|---|---|---|
| appendicitis-ct-appendicoliths | https://pmc-oa-opendata.s3.amazonaws.com/PMC13152369.1/11-2-V1-Supp2.jpg | Coronal CT showing a dilated appendix containing multiple appendicoliths in acute appendicitis (Supplementary figure 2) | CT: J Educ Teach Emerg Med 2026;11(2):V1-5, CC BY 4.0, via PMC | 6225a623137f96795a56d3d2fd26e6db0c6b87927e28ccef975dfe883eb04ffa |

Licence: `license_code` "CC BY" in the PMC OA JSON. 936 x 932 px. No faces, no brand names. The article's figures are
published as supplementary images; the text describes this one as "multiple appendicoliths (yellow arrows)" with mild
periappendiceal fat stranding.

## Drafting notes (builder, 15 Dec 2026)

- Source: Harrison's 21e, chapter 331; `source.pages` is the whole chapter, 2513 to 2516 (4 pages, so one topic). No
  block-level pages, figure numbers or quotations. Guidelines cited by name.
- SBP is only cross-referred (`b-ap-sbp-xref`); its treatment lives in `cirrhosis-complications` and is worded the
  same (PMN 250/mm3 or more, third-generation cephalosporin plus albumin).
- Tuning: 4 sections, 37 blocks, 7 questions (1, 1, 2, 3), 16 cards, 1 picture, 1 lesson (4 steps, 5 minutes).

## Verify

1. WSES 2020 AIR score bands (0-4 low, 5-8 intermediate, 9-12 high) and the advice that low-risk patients may be
   discharged without imaging with safety-netting.
2. WSES 2020 wording on Alvarado: good to rule out, not specific enough in adults (especially women).
3. CODA (NEJM 2020): 1552 adults; about 29% appendectomy by 90 days; about 41% with appendicolith.
4. APPAC: about 27% appendectomy at 1 year, about 39% at 5 years ("about a quarter" and "about 4 in 10" in the text).
5. WSES 2020: colonoscopy and interval full-dose contrast CT after non-operative management of complicated
   appendicitis in patients over 40; interval appendectomy not routine in young adults and children.
6. Delay up to 24 hours does not raise perforation (WSES 2020 statement); percutaneous drainage size threshold for an
   appendiceal abscess (about 3 to 4 cm) varies between sources.
7. Ultrasound diameter cut-off 6 mm; CT sensitivity and specificity "around 95%".
8. Lifetime risk 7 to 9% (8.6% men, 6.7% women, Addiss 1990).
9. STOP-IT (Sawyer, NEJM 2015): fixed 4 ± 1 days after source control.
10. Runyon's criteria (two of protein > 1 g/dL, glucose < 50 mg/dL, LDH > serum ULN).
11. Ascitic ADA cut-off about 39 U/L (Riquelme 2006 meta-analysis: 39 to 40 U/L); culture positive "about a third".
12. INDEX-TB (2016): 6 months for abdominal TB; Cochrane 2016 (Jullien) six versus nine months.

## Review (reviewer agent, 15 Dec 2026)

- Confirmed: AIR score items and bands (Andersson 2008; WSES 2020), Alvarado items and bands, WSES 2020 on Alvarado,
  low-risk discharge, delay up to 24 h, single pre-operative dose, no post-operative antibiotics for uncomplicated
  disease, 3 to 5 days for complicated, no routine interval appendicectomy, colonoscopy and interval CT over 40 (items
  1, 2, 5, 6). CODA 1552 adults, 29% at 90 days, 41% with appendicolith (item 3); APPAC 27% at 1 year, 39% at 5 years
  (item 4); STOP-IT 4 ± 1 days (item 9); Runyon's criteria (item 10); ADA about 39 U/L (item 11); INDEX-TB 6 months
  for abdominal TB (item 12).
- SBP cross-reference checked against `cirrhosis-complications`: PMN 250/mm3, third-generation cephalosporin plus
  albumin. Consistent. No changes needed in this topic.
- Still approximate: abscess drainage threshold (3 to 4 cm) and culture positivity "about a third" vary by source.
