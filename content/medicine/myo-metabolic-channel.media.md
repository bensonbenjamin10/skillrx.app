# Media plan: myo-metabolic-channel (chapter 449, topic 2 of 2)

One line per level-1 section: what media it has, or none and why (`docs/agents/content-media.md` §1). 1 picture
placed, no video. This topic holds chapter 449's one active lesson (`b-mym-lesson`: a young man who woke up
paralysed, taken through the first test, shift versus loss, safe potassium and propranolol, and the cure), at the
end of `h-mym-pp`.

- `h-mym-metabolic`: none. The trigger contrast is a table; a myoglobinuria urine photo would add little.
- `h-mym-mito`: none placed. A ragged red fibre (Gomori trichrome) or COX-SDH micrograph would teach. The candidate
  seen, PMC6277287 Fig 1 (Neurotherapeutics 2018, CC BY), shows COX-SDH sections but inside a body diagram with
  misspelt labels and is 761 px wide; not used. Next pass: a stand-alone ragged red fibre micrograph.
- `h-mym-pp`: one picture. `b-mym-tpp-ecg`, after `b-mym-tpp`: 12-lead ECG in TPP (K 1.7) with sinus tachycardia,
  an inverted T wave and a prominent U wave (arrows). Kind `diagram` with a `longDescription`, because the meaning is
  in the waveform (as in `mg-myasthenia-nmj`). Teaches the tachycardia-plus-U-wave clue.
- `h-mym-toxic`: none. Drug and endocrine myopathies are a table; anti-HMGCR has its picture and case in
  `myositis-iim`.

Cross-references, by name in prose, not repeated: anti-HMGCR necrotising myopathy and the statin case
(`myositis-iim`); renal potassium loss, RTA and Gitelman, and the Indian hypokalaemic paralysis data
(`lytes-potassium`); rhabdomyolysis fluids and kidney care (`acute-kidney-injury`).

## Pictures to import

| Library id | S3 file URL | Title | Credit | sha256 |
|---|---|---|---|---|
| mym-tpp-ecg-u-waves | https://pmc-oa-opendata.s3.amazonaws.com/PMC9872846.1/cureus-0014-00000032926-i01.jpg | Electrocardiogram in thyrotoxic periodic paralysis showing sinus tachycardia and prominent U waves (Figure 1) | ECG: Cureus 2022;14(12):e32926, CC BY 4.0, via PMC | bc9252ae18e609bd5f3d5d99e8c0d013d41f6db3c027c6d440dc74bfcda3034a |

Licence read from the S3 `.json` (`license_code` "CC BY"). Size 750 x 509. No face, no brand (the machine's header
box shows measurements only). Not used by any other note (sha256 grep, 17 Dec 2026). Europe PMC returned 503; found
through OpenAlex.

## Drafting notes (builder, 17 Dec 2026)

- Source: Harrison's 21e, chapter 449; `source.pages` is the whole chapter, 3516 to 3531.
- Tuning: 4 sections, 35 blocks, 8 questions (2, 2, 2, 2), 19 cards (5, 4, 5, 5), 1 picture, 1 lesson (4 steps,
  6 minutes). Warm-up: `q-mym-fuel`, `q-mym-tpp`.
- The India block is about vitamin D osteomalacic myopathy, because the Indian hypokalaemic paralysis series is
  already in `lytes-potassium`.

## Verify

1. McArdle: forearm test flat lactate with normal ammonia; CK raised at rest in most. CPT2 deficiency "commonest
   inherited cause of recurrent myoglobinuria in adults".
2. Pompe: late-onset form with early diaphragm weakness; dried blood spot GAA assay; avalglucosidase alfa approval
   (FDA 2021). The ACMG 2006 guideline is old; consider a newer reference (e.g. European Pompe consortium 2017).
3. KSS criteria (onset before 20; CPEO; pigmentary retinopathy; plus heart block, CSF protein over 100 mg/dL or
   cerebellar ataxia).
4. MELAS m.3243A>G in about 80%; MERRF m.8344A>G in about 80%; urine cells better than blood for m.3243A>G; IV
   L-arginine in acute stroke-like episodes (observational, Mitochondrial Medicine Society consensus).
5. Propofol infusion caution and m.1555A>G aminoglycoside deafness.
6. Primary periodic paralysis genetics (CACNA1S about 60%, SCN4A about 20% of HypoPP) and treatments
   (dichlorphenamide FDA 2015); Statland 2018 consensus citation.
7. TPP: about 2% of thyrotoxic men in east Asian series; Kir2.6 (KCNJ18) variants; spot urine K:creatinine under
   about 2 mmol/mmol; hypophosphataemia; rebound hyperkalaemia in up to 40% given large KCl doses; KCl about
   10 mmol/h IV; propranolol (often 3 mg/kg oral) reverses attacks.
8. Statin: myopathy with CK over 10 times rare (about 1 in 10,000 patient-years); nocebo evidence (SAMSON, StatinWISE);
   risk factors listed.
9. Steroid myopathy more common above 30 mg prednisolone daily and with fluorinated steroids.
10. Hoffmann syndrome (hypothyroid muscle hypertrophy) in adults.
11. India block sources: Harinarayan and Joshi, JAPI 2009 (title wording); ICMR-NIN Nutrient Requirements for Indians
    2020 (vitamin D statement).

## Review (reviewer agent, 17 Dec 2026)

Picture checked: S3 sha256 matches; `license_code` "CC BY"; 750 x 509. Source caption confirms potassium
1.7 mEq/L, HR 110, inverted T (green arrow), prominent U (red arrow); alt, longDescription and caption match.

Confirmed: items 1, 3, 4, 6 (Statland et al., Muscle Nerve 2018, title "Review of the diagnosis and treatment of
periodic paralysis"), 7 (rebound hyperkalaemia in about 40% given over 90 mmol in 24 h, Manoukian, cited in
PMC12235673), 8, 10. Consistent with `lytes-potassium` (shift, small doses, propranolol, IV at most 10 mmol/h),
`thyrotox-causes-diagnosis` (acetazolamide not for TPP, rebound) and `myositis-iim` (anti-HMGCR).

Fixed:
- `b-mym-tpp-clues`: urine K:creatinine cut-off "under about 2" sat against `lytes-potassium`'s 1.5 mmol/mmol;
  now "below the renal-loss cut-off of about 1.5 to 2 mmol/mmol".
- Hyperthyroid row: "myasthenia is more common" was ambiguous; now "also linked with TPP and with myasthenia gravis".
- Pompe: added cipaglucosidase alfa with miglustat (FDA 2023) to enzyme replacement.
- Guideline title for Statland 2018 corrected; India source title corrected to "Vitamin D status in India: its
  implications and remedial measures" (JAPI 2009), shortened to fit the 120-character limit.

Still uncertain: item 2 (ACMG 2006 reference left; a newer one would be better), 5, 9 (the 30 mg threshold), 11
(ICMR-NIN 2020 vitamin D wording).
