# Media plan: Alzheimer's disease, biology, diagnosis and the new treatments (topic 1 of 1)

Harrison's 21e ch. 431 (pp. 3370-3377). One picture, no video, one active lesson (`b-alz-lesson`, the only lesson
across ch. 431-434).

- `h-alz-disease`: none. Plaques and tangles would want a histology slide (Bielschowsky or tau stain); not found
  within the chapter's 20-minute picture cap. The gene table teaches better than a pedigree. Candidate for a later pass.
- `h-alz-clinical`: none. The course is history; a clock-drawing series would help but none open-licensed was found.
- `h-alz-diagnosis`: none placed. A coronal MRI with hippocampal atrophy (MTA score) would teach; the open candidates
  found were too small or were plots. Candidate for a later pass.
- `h-alz-treatment`: one picture, placed after `b-alz-aria`: `b-alz-aria-image`, axial FLAIR with a cortical ARIA-E
  focus in the occipital lobe (arrow). Teaches what ARIA-E looks like on a safety scan. Active lesson `b-alz-lesson`
  (sort, pick, pick, reveal; 6 min): the work-up order and the antibody safety gates are decisions, so doing them
  teaches more than reading them.
- `h-alz-care`: none. Behaviour, carers and risk reduction are words and lists.

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
| --- | --- | --- | --- | --- |
| aria-e-flair-occipital | https://pmc-oa-opendata.s3.amazonaws.com/PMC12476828.1/cureus-0017-00000091230-i05.jpg | Axial FLAIR MRI showing ARIA-E in the occipital lobe after anti-amyloid therapy (Figure 5) | MRI: Cureus 2025;17(8):e91230, CC BY 4.0, via PMC | e19a77d039ce4f9a05ebe3cf685fde2feda5964636a6a0f0bfb0f4e92cec1232 |

750 x 903 px; licence_code "CC BY" in the PMC S3 JSON; no faces or brand names. Europe PMC returned 503; found
through OpenAlex.

## Drafting notes (builder, 17 Dec 2026)

- Source: Harrison's 21e ch. 431, pages 3370 to 3377 (whole chapter). Original writing; guidelines by name only.
- Tuning: 5 sections, 46 blocks, 9 questions (1, 1, 2, 3, 2), 20 cards (5, 3, 5, 5, 2), 1 picture, 1 lesson.
- Cross-references by text: ftd-frontotemporal-dementia, dlb-lewy-body-dementia, neuroicu-brain-and-nerves (delirium;
  no dedicated delirium note exists).

## Verify

1. NIA-AA 2024 (Jack et al., Alzheimers Dement 2024;20:5143-69): Core 1 includes amyloid PET, CSF Abeta42/40,
   CSF p-tau181/Abeta42, t-tau/Abeta42 and "accurate plasma p-tau217"; biological stages A-D; clinical stages 0-6;
   statement that testing of asymptomatic people is not recommended for clinical care. IWG 2024 counter-position.
2. Alzheimer's Association BBM clinical practice guideline 2025: triage at >=90% sensitivity and >=75% specificity,
   confirmatory at >=90% both, specialist care, cognitively impaired patients. "About 90% agreement with amyloid PET".
3. APOE: one e4 copy about 3-fold, two copies 8- to 12-fold (estimates vary, some quote up to 15).
4. Gene chromosomes: APP 21, PSEN1 14, PSEN2 1, APOE 19. "Under 1%" autosomal dominant.
5. LASI-DAD: 7.4% of adults 60+, about 8.8 million (Lee J et al., Alzheimers Dement 2023;19:2898-912; check pages).
   NPHCE memory clinics at regional geriatric centres: check wording.
6. MCI conversion "10 to 15% a year" in clinic samples; survival "8 to 10 years after diagnosis".
7. "About a third of cognitively normal people over 70 have amyloid on PET" (Jansen, JAMA 2015 meta-analysis gives
   roughly 25-35% at 70-80).
8. Donepezil 5 mg to 10 mg after 4-6 weeks; memantine 5 to 20 mg over 4 weeks, halved in severe renal impairment
   (10 mg/day if CrCl 5-29); NICE NG97 wording on memantine (offer in severe, consider adding in moderate).
9. Lecanemab: CLARITY AD 27% slowing, CDR-SB difference 0.45; ARIA-E 12.6%, ARIA-H 17.3%; MRI before 5th, 7th
   and 14th infusions (FDA label); US subcutaneous maintenance autoinjector (Aug 2025). Donanemab: 35% slowing on
   iADRS in low/medium tau; ARIA-E about 24%; monthly IV, stopped when amyloid cleared. Exclusions: more than 4
   microbleeds, siderosis, prior haemorrhage, anticoagulants. ARIA management by severity per AUR.
10. Availability and approval of lecanemab/donanemab in India (CDSCO) deliberately not stated; check before adding.
11. Antipsychotic mortality "1.6 to 1.7 times"; NICE risperidone up to 6 weeks; brexpiprazole FDA 2023.
12. Lancet Commission 2024: 14 risk factors, about 45%; hearing loss and high LDL about 7% each.
13. Thrombolysis after anti-amyloid therapy: reports of fatal haemorrhage (lecanemab AUR advises against IV thrombolysis).
14. Reference citations in questions (Gill 2009; Schneider 2005; Rabinovici 2025 donanemab AUR citation details).

## Review (reviewer agent, 17 Dec 2026)

Verify list checked:
1. NIA-AA 2024 (Jack et al., Alzheimers Dement 2024): Core 1 list, stages A-D and clinical 0-6, no testing of asymptomatic people in clinical care, IWG 2024 counter-position: confirmed.
2. Alzheimer's Association BBM guideline (AAIC, July 2025): >=90%/>=75% triage, >=90%/>=90% confirmatory, specialist care, cognitively impaired: confirmed. ADDED: FDA cleared Lumipulse plasma p-tau217/Abeta42 ratio, 16 May 2025, symptomatic adults 55+ (FDA press release).
3. APOE 3-fold / 8-12-fold: kept (Farrer 1997 range up to ~15).
4. Gene chromosomes: confirmed.
5. LASI-DAD 7.4%, 8.8 million (Lee J, Alzheimers Dement 2023;19:2898-912): confirmed. FIXED: NPHCE "plans memory clinics" not supported; now "geriatric clinics and wards at district hospitals and regional geriatric centres; dedicated memory clinics are still few".
6. MCI 10-15%/yr: kept. FIXED survival: "8 to 10 years after diagnosis" -> "4 to 8 years after diagnosis (about a decade from first symptoms)" (Alzheimer's Association figures).
7. Amyloid in normal over-70s (Jansen JAMA 2015, ~23-30% at 70-80): FIXED "about a third" -> "roughly a quarter to a third" (trap block and card).
8. Donepezil/memantine titration, renal dose, NG97 memantine wording: confirmed.
9. CLARITY AD 27%, 0.45; ARIA-E 12.6%; TRAILBLAZER-ALZ 2 35% iADRS; ARIA-E 24%: confirmed. FIXED MRI schedule: FDA Drug Safety Communication 28 Aug 2025 added an MRI before the 3rd infusion (now before 3rd, 5th, 7th, 14th). FIXED: subcutaneous lecanemab (Leqembi Iqlik) approved in US for maintenance Aug 2025 and for initiation 13 Jul 2026 (FDA). AUR exclusions (>4 microbleeds, siderosis, prior haemorrhage, anticoagulants): confirmed.
10. ADDED: EU licences (lecanemab April 2025; donanemab CHMP July 2025, EC Sept 2025) restricted to APOE e4 non-carriers/heterozygotes (EMA, Alzheimer's Association news). India: CDSCO marketing authorisation for donanemab (Lilly India, reported 18 Nov 2025, BioSpectrum India); Eisai launched lecanemab in India 3 Aug 2026 (BioSpectrum India, Medical Dialogues). Added one sentence.
11. Antipsychotic mortality 1.6-1.7 (FDA 2005): confirmed. FIXED: "NICE allows risperidone for up to 6 weeks" was a misattribution; now NG97 reassess at least every 6 weeks + UK licence for risperidone up to 6 weeks in persistent aggression in AD. Brexpiprazole FDA May 2023: confirmed.
12. Lancet Commission 2024: 14 factors, ~45%, hearing loss and LDL ~7% each: confirmed.
13. Thrombolysis caution (lecanemab AUR): confirmed.
14. Question citations: not changed.

Picture: looked at it. Cureus 2025 case (PMC12476828) Figure 5 is axial T2 FLAIR, right posterior occipital cortical ARIA-E after six lecanemab infusions, found on surveillance MRI, patient asymptomatic: caption and alt match. Licence CC BY in S3 JSON; sha256 re-computed and matches; 750 x 903.
Lesson steps checked (week 8 = before 5th biweekly infusion; >4 microbleed cut-off). Consistent with dlb-, ftd-, vascd- notes.
