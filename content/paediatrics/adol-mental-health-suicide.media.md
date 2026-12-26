# Media plan: The troubled teenager: depression, suicide risk, anxiety, eating disorders and psychosis

- `h-amh-mood`: none. Criteria, treatment and doses are tables.
- `h-amh-sui`: none, on purpose. No picture of self-harm is used, and no method is described.
- `h-amh-anx`: none. Comparisons are tables; a picture would show an identifiable child.
- `h-amh-psy`: none. Comparisons are tables and lists.

## Coverage map

- Psychosocial assessment (chapter 32): `b-amh-alone`, `b-amh-hee`, `b-amh-scr`
- Mood disorders (39): `b-amh-dep` to `b-amh-ssri`
- Psychopharmacology (33): `b-amh-drug`, `b-amh-ssri`, `b-amh-agit`
- Psychotherapy (34): named with its use in `b-amh-treat`, `b-amh-nssi`, `b-amh-worry`, `b-amh-eat`
- Suicide and attempted suicide (40): `b-amh-ask` to `b-amh-label`, `b-amh-exam`
- Self-injurious behaviour (46): `b-amh-nssi`
- Anxiety, OCD, PTSD (38): `b-amh-worry`
- Eating disorders (41): `b-amh-eat` to `b-amh-refeed`
- Disruptive and conduct disorders (42): `b-amh-cond`
- Childhood psychoses (47) and delirium (48): `b-amh-org` to `b-amh-agit`, with `b-amh-bip`; drug emergencies `b-amh-toxic`
- Left out: ADHD medicines (Autism, ADHD and learning note); drug treatment of bipolar disorder and schizophrenia in teenagers (specialist care); substance use (adolescent health chapters)

## Verify

Confirmed while building:
- IAP STG 2022 teen depression and suicide prevention read: criteria, PHQ-2 of 3, screening questions, risk factors, 48 to 72 hours for low risk, emergency referral otherwise, weekly follow-up for 2 months, helpline 1098, fluoxetine 10 to 20 mg, escitalopram 10 mg.
- NICE NG134 page read: fluoxetine 10 mg, 20 mg after 1 week, little evidence above 20 mg, only with therapy, weekly contact for 4 weeks, 6 months after remission.
- WHO mhGAP 2023 text read: no antidepressant at 12 years or under; fluoxetine with therapy at 13 to 17 years with a specialist; no medicine for anxiety disorders in children outside specialist care; CBT or EMDR for PTSD.
- US labels (openFDA): fluoxetine 10 to 20 mg in depression, up to 60 mg in OCD; escitalopram at most 20 mg from 12 years after 3 weeks; sertraline 25 or 50 mg start, at most 200 mg.
- NICE NG225 page read: no risk scales or low, medium and high labels to decide care; safety plan; mental health review after self-harm.
- No-suicide contract without proven effect; lorazepam, risperidone and haloperidol doses in agitation: PMC10096198 (Indian guideline 2023). That paper allows lorazepam 0.05 to 0.1 mg/kg and 2 to 4 mg in teenagers; the lower dose and 2 mg limit are used here.
- Admission signs in eating disorders: SAHM 2022 paper read (Table 4). Family therapy, and no medicine alone: NICE NG69 page read.
- Mental Healthcare Act: minors, section 87, Board told within 72 hours (PMC6482676). POCSO section 19 duty to report (PMC6829770).
- Tele-MANAS 14416, day and night, more than 20 languages: PMC12966818, PMC12088592; programme on PIB release 2199421 (1 April 2026).

Reviewer (26 Dec 2026):
- Confirmed: section 115 wording and the duty of care (PMC11784692, PMC8793699); the 2023 code dropped the offence (PMC11572553). "Unless proved otherwise" added.
- Confirmed: CAPD 9 or more, 0 to 21 years (PubMed 24145848); specificity only 51% in developmental delay, warning added.
- Confirmed: boxed warning 4% against 2% (PMC13757871). Escitalopram at most 20 mg and fluoxetine 20 mg stand: IAP lists 10 mg and 10 to 20 mg.
- Confirmed and corrected: haloperidol 0.025 to 0.085 mg/kg, at most 5 mg, is an oral dose (PMC10096198); route added, and half the dose if injected (PMC6404720).
- Corrected: SSRI after recovery "6 months" to "at least 6 months (IAP: 6 to 12)".
- Added: `b-amh-bip` (mania, schizophrenia), `b-amh-toxic` (dystonia, neuroleptic malignant syndrome, serotonin syndrome). No method of self-harm is described anywhere in the note.
- UNCHECKED: DSM-5 times for OCD, PTSD, bulimia, oppositional defiant disorder, mania and schizophrenia; 2 to 6 weeks to benefit; `b-amh-toxic` (standard teaching).
- IAP uses low, moderate and high risk to set the urgency of referral, while NICE advises against such labels for deciding care. The algorithm keeps the IAP times without the labels, and sends any doubt to same-day review.

## Pictures to import

Added 26 Dec 2026 (this replaces "none" in the section lines above).

| Library id | S3 file | Title | Credit | sha256 | Where and why |
|---|---|---|---|---|---|
| paed-anorexia-bradycardia | https://pmc-oa-opendata.s3.amazonaws.com/PMC11634563.1/cureus-0016-00000073458-i01.jpg | ECG: severe sinus bradycardia in anorexia nervosa, age 19 (Figure 1) | ECG: Cureus 2024;16(11):e73458, CC BY 4.0, via PMC | 779f6aafb26cc1b5a8632bfae76937c25a374125dc0ca47d943a407730ebb20b | after `b-amh-admit`: The ECG that decides admission |
| paed-vomiting-tooth-erosion | https://pmc-oa-opendata.s3.amazonaws.com/PMC11462646.1/40337_2024_1117_Fig1_HTML.jpg | Severe dental erosion after years of self-induced vomiting, adult (Figure 1) | Photo: J Eat Disord 2024;12:158, CC BY 4.0, via PMC | 8c4210dde4d2d13829ab6cf380751e893d19329bf79a3df72d435f4eb437fead | after `b-amh-eat`: A mouth sign of hidden vomiting |
| paed-extreme-delta-brush | https://pmc-oa-opendata.s3.amazonaws.com/PMC10111700.1/12888_2023_4750_Fig1_HTML.jpg | EEG with extreme delta brush in anti-NMDA receptor encephalitis (Figure 1) | EEG: BMC Psychiatry 2023;23:256, CC BY 4.0, via PMC | 7e61ab15927a929655bf0417cc2cddfdd529b7ccbcd16af47cd9bbfee2fa7380 | after `b-amh-aie`: The EEG clue that psychosis is encephalitis |
