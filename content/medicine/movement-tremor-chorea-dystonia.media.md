# Media plan: tremor, dystonia, chorea and tics (topic 1 of 1)

Harrison's 21e ch. 436 (pp. 3400-3409). 1 picture placed, no video, no active lesson (the movements teach best
by video; a step-by-step case fits the TBI chapter better).

- `h-mov-name`: none. The movements are defined by motion; a still photo cannot show rhythm or randomness. Candidate
  later: short open-licence videos of chorea, dystonia and tics (none searched in the cap).
- `h-mov-tremor`: none. A spiral drawing (essential tremor) would teach; none with a CC BY licence found in the cap.
- `h-mov-dystonia`: none. Photos of cervical dystonia or blepharospasm show faces; rejected by rule.
- `h-mov-chorea`: one picture. `b-mov-hd-image` after `b-mov-anticipation`: axial T2 MRI, caudate atrophy with widened
  frontal horns. Teaches the one imaging sign of HD that a learner must recognise.
- `h-mov-tics-drugs`: none. Drug-induced syndromes are a timing table; an oculogyric crisis photo would show a face.

## Pictures to import

| Library id | S3 file URL | Title | Credit | sha256 |
| --- | --- | --- | --- | --- |
| huntington-caudate-atrophy-mri | https://pmc-oa-opendata.s3.amazonaws.com/PMC10986899.1/cureus-0016-00000055443-i03.jpg | Caudate atrophy and widened frontal horns in Huntington disease on axial T2 MRI (Figure 3) | MRI: Cureus 2024;16(3):e55443, CC BY 4.0, via PMC | b006f4309e3ffa0dbe4037bf71f8f7ef0b5dca7694a039ce67a35b6b4511c0e9 |

Licence read from the PMC open-data JSON: `license_code` "CC BY". Size 750 x 750 (JPEG). No face, no brand name. Not
already in another note (sha256 grep, 17 Dec). The article's diagnosis is clinical and radiological (no gene result
reported); the caption says only "a woman with chorea, behaviour change and cognitive decline". Europe PMC returned
503; found through OpenAlex.

## Drafting notes (builder, 17 Dec 2026)

- Source: Harrison's 21e ch. 436, pages 3400 to 3409 (whole chapter). Original writing; guidelines by name only.
- Tuning: 5 sections, 47 blocks, 10 questions (1, 2, 2, 3, 2), 21 cards (3, 4, 5, 5, 4), 1 picture, no lesson.
- Not repeated here: Parkinson's disease, DaT scan and Wilson disease as a parkinsonism mimic (pd-* notes, referred to
  by name); Jones criteria and the prophylaxis schedule (arf-diagnosis, arf-management); post-arrest myoclonus
  (neuroicu-brain-and-nerves).

## Verify

1. MDS 2018 tremor consensus: essential tremor duration "at least 3 years"; ET plus definition.
2. Propranolol dosing range (40 mg twice daily up to about 240 mg/day) and primidone start 12.5 to 25 mg at night;
   "each helps about half".
3. MRgFUS: unilateral, "one side at a time" (staged bilateral approved by FDA in 2022; wording kept general).
4. Botulinum toxin timing: onset days, peak 2 to 6 weeks, about 3 months duration.
5. HTT CAG ranges (26 or fewer, 27 to 35, 36 to 39, 40 or more, juvenile above about 60); onset 30 to 50; survival
   15 to 20 years; tominersen phase 3 (GENERATION HD1) halted 2021.
6. Tetrabenazine boxed warning: depression and suicidality; contraindicated in untreated depression or actively
   suicidal patients. Deutetrabenazine carries the same warning.
7. Sydenham chorea age 5 to 15, female predominance, latency months, normal ASO possible.
8. Tourette DSM-5 criteria; CBIT first-line and alpha-2 agonists with ADHD (AAN 2019).
9. Tardive dyskinesia risk groups; AAN tardive syndromes guideline 2013 and its 2018 update (valbenazine,
   deutetrabenazine); APA 2020 schizophrenia guideline on VMAT2 inhibitors.
10. Taly 2007 series details (282 patients; KF rings in almost all with neurological disease), already cited in
    pd-diagnosis-mimics.
11. India drug list (levosulpiride, prochlorperazine, flunarizine, cinnarizine); the metoclopramide source line cites
    the CDSCO-approved prescribing information generically (the 2013 EMA/2009 FDA warnings are the primary
    sources; reviewer to replace if an Indian regulatory notice is found).

## Review (reviewer agent, 17 Dec 2026)

Confirmed, no change: MDS 2018 ET definition (isolated bilateral upper-limb action tremor, at least 3 years; ET plus;
isolated head or voice tremor is not ET); propranolol/primidone first line, VIM DBS and MRgFUS (staged second side
FDA-approved 2022, wording "one side at a time" kept); botulinum A cleaves SNAP-25, days to onset, about 3 months;
HTT CAG bands (26 or fewer, 27-35, 36-39, 40+, juvenile above about 60); tominersen phase 3 halted 2021; Sydenham
(late onset, normal ASO, chorea alone diagnoses ARF, echo plus prophylaxis) consistent with arf-diagnosis and
arf-management; DSM-5 Tourette; AAN 2019 tics (CBIT first, alpha-2 agonists with ADHD); APA 2020 VMAT2 inhibitors for
TD; Taly 2007 citation (Medicine 2007;86:112-21) and INASL-ISPGHAN-MDSI 2019. Consistent with pd-diagnosis-mimics
(DaT scan, Indian dopamine blockers, Wilson work-up) and neuroicu-brain-and-nerves (post-arrest myoclonus, Lance-Adams).

Fixed:
- HD chorea: added valbenazine (FDA approval for HD chorea, Aug 2023, boxed warning for depression and suicidality;
  Neurocrine release and FDA label 218390). Text, pearl, card c-mov-tbz, summary p-4, q-mov-tbz distractor.
- "No treatment slows HD" now "no approved treatment"; added AMT-130 (36-month data Sept 2025; BLA accepted with
  priority review Nov 2026, PDUFA May 2027; NeurologyLive 2 Nov 2026), worded as "under regulatory review".
- KF rings in Taly series: "almost all" softened to "most" (exact proportion not verified).
- India metoclopramide source: unverifiable "CDSCO prescribing information" replaced by FDA 2009 boxed warning and
  EMA 2013 5-day limit.
- q-mov-td reference: "AAN 2013 (update 2018)" was wrong (the 2018 update is an author review, not AAN); now AAN 2013.
- Picture b-mov-hd-image: licence re-read (CC BY), sha256 re-computed and matches; looked at it. Alt and caption said
  panel B shows the widened horns only and C the "width of the brain"; corrected to the article's two ratios (FH/CC in B,
  CC/IT against the inner skull in C). Picture is MRI T2 Figure 3 as titled.

Still uncertain: none material.
