# Media plan: brain abscess and empyema (topic 1 of 1, Harrison's 21e ch. 140)

One line per level-1 section: the media it carries, or none and why. 1 picture placed, no video, one active lesson
(the only one in the chapter).

- `h-brabs-source`: none. Routes and organisms are tables; a drawing of spread from the ear would repeat the table.
- `h-brabs-scan`: one picture. `b-brabs-mri-image` after `b-brabs-mri`: a frontal abscess on MRI in four panels, T1,
  T2, DWI and contrast-enhanced (scan). Teaches the two signs the section turns on, a thin smooth ring and a bright
  DWI centre, which words alone describe poorly. The lesion contains gas; the caption says so.
- `h-brabs-treat`: none as a picture. The active lesson `b-brabs-lesson` walks an otogenic cerebellar abscess: no
  tap, abscess versus tumour on MRI, drainage, regimen, rupture into the ventricle.
- `h-brabs-empyema`: none. A subdural empyema MRI was wanted but not searched within the chapter's time cap; the
  trap block teaches the CT pitfall in words.

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
| --- | --- | --- | --- | --- |
| brainabscess-mri-dwi | https://pmc-oa-opendata.s3.amazonaws.com/PMC13280670.1/fsurg-13-1782105-g002.jpg | MRI of a frontal brain abscess: T1, T2, DWI and contrast-enhanced (Figure 2) | Scan: Front Surg 2026;13:1782105, CC BY 4.0, via PMC | 255bb29bee4aac7c040010310b194769e8ac23b969564405b6c79b53e0105a07 |

Licence read from the PMC open-data JSON: `license_code` "CC BY". 782 x 234 px (JPEG, four panels in a row; long
side meets 640 px, each panel is small, so zoom stays on).

## Drafting notes (builder, 15 Dec 2026)

- Source: Harrison's 21e ch. 140, pages 1117 to 1123 (whole chapter). Original writing; guidelines by name only.
- Tuning: 4 sections, 38 blocks, 7 questions (1, 2, 3, 1), 18 cards (5, 5, 5, 3), 1 picture, 1 active lesson.
- Cross-references: acute bacterial meningitis (`b-brabs-lp`, scan before tap). TB and HIV opportunistic infections
  are named only as differentials.

## Verify

1. ESCMID 2024 brain abscess guideline (Bodilsen et al., Clin Microbiol Infect 2024): withholding antibiotics until
   aspiration in stable patients when surgery is within about 24 hours; oral step-down after about 2 weeks IV;
   total 6 to 8 weeks; empirical cefotaxime or ceftriaxone plus metronidazole; post-neurosurgical regimen
   (vancomycin or linezolid plus meropenem or ceftazidime/cefepime); stance on antiepileptic prophylaxis and
   dexamethasone.
2. Ceftriaxone dose 2 g 12-hourly for brain abscess.
3. Cryptogenic proportion "a quarter to a third"; triad "under half"; fever absent in "about half".
4. Size threshold for antibiotics alone ("often under about 2.5 cm").
5. Subdural empyema: craniotomy preferred over burr holes; empirical vancomycin added.
6. ICMR 2019 syndromic guideline content for brain abscess (ceftriaxone plus metronidazole; meropenem plus vancomycin
   post-neurosurgery): drafted from memory.
7. India block citations: Garg RK Postgrad Med J 1998;74:321-6; Rajshekhar and Chandy, Acta Neurol Scand 1997 (SCG
   criteria); CSOM and cyanotic heart disease as leading Indian sources.
8. Toxoplasma in HIV: treat when CD4 under 100 with positive IgG; rescan at about 2 weeks; ART timing about 2 weeks.
