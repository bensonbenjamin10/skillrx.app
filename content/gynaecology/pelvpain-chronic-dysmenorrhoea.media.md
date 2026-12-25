# Media plan: pelvic pain and dysmenorrhoea (Williams Gynecology, chapter 11)

- `h-pelvpain-acute`: none. The algorithm `b-pelvpain-algo` carries the decision; a torsion CT is in the pelvic mass note.
- `h-pelvpain-dys`: none. Doses are a table.
- `h-pelvpain-chronic`: none. The examination is an ordered table.
- `h-pelvpain-sources`: `b-pelvpain-ct`, coronal CT of dilated periuterine veins (patient aged 42). Hunner lesion cystoscopy (PMC13346136) was looked at and left out: hard to read without labels.
- `h-pelvpain-sex`: none. Nothing visual would teach better than words.

No active lesson: the algorithm and stepwise table do the work.

## Coverage map

Written from knowledge of the subject, not from the book's text.

| Teaching point | Where |
| --- | --- |
| Acute pelvic pain | `h-pelvpain-acute` |
| Primary and secondary dysmenorrhoea, NSAID doses | `h-pelvpain-dys` |
| Adenomyosis | pointer `b-pelvpain-adeno`; taught in `endomet-diagnosis-treatment` and `aub-palm-coein` |
| Chronic pelvic pain, assessment, stepwise care | `h-pelvpain-chronic` |
| Bladder pain syndrome, irritable bowel, myofascial pain, pelvic congestion | `h-pelvpain-sources` |
| Dyspareunia, vaginismus | `h-pelvpain-sex` |
| Vulvodynia | `lowgen-vulvar-benign-disorders` |
| Endometriosis, PID | left out: their own notes |
| Ovarian remnant syndrome, pudendal neuralgia, adhesions, hernia | in brief: `b-pelvpain-rare` |

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
| --- | --- | --- | --- | --- |
| pelvpain-periuterine-veins-ct | https://pmc-oa-opendata.s3.amazonaws.com/PMC13750248.1/cureus-0018-00000117767-i01.webp | Dilated periuterine veins on coronal pelvic CT (Figure 1) | Scan: Cureus 2026;18(10):e117767, CC BY 4.0, via PMC | c72bcadf809bd33613ac6438d95a28ff9d687e79a09ec2c06047f50f20764b3f |

## Verify

Builder's check, 25 Dec 2026. "Read" means an open-access text, abstract or a passage of it was read.

1. Read: ACOG 218 as summarised by AFP 2021: over 6 months, up to 26%, FABER and Carnett, physiotherapy, CBT, SNRI or gabapentinoid only with a neuropathic part, no opioids, no routine adhesiolysis or nerve ablation. Its "noncyclic" wording is not repeated in the note.
2. Read: GaPP2 no benefit, more side effects (PMC13885157, PMC11384074).
3. Read: mefenamic acid 500 mg then 250 mg every 6 hours; ibuprofen maximum 2,400 mg (PMC11332412, PMC12628934). Mefenamic 500 mg three times a day matches `aub-palm-coein`.
4. Read: bladder pain syndrome over 6 weeks; pentosan maculopathy, and disagreement between the Canadian (against) and EAU (for) guidelines (PMC13503146).
5. Read: ovarian vein 6 to 8 mm with reflux; diameter alone discriminates poorly (PMC13538314, PMC12941841).
6. Recalled, not read: naproxen 1,250 then 1,000 mg; duloxetine and amitriptyline steps; mebeverine 135 mg; medroxyprogesterone 30 mg for pelvic congestion; estradiol 10 micrograms vaginal schedule; Rome IV wording; age 50 for cystoscopy.
7. Recalled: Indian Pharmacopoeia Commission alert on mefenamic acid and DRESS (30 Nov 2023).

### Review, 25 Dec 2026 (a different agent; reviewModel claude-opus-5-6)

- Confirmed: naproxen 500 mg, then 250 mg every 6 to 8 hours, not above 1,250 mg a day (FDA labels). The lower limit of 1,000 mg after day 1 is not in the labels read; it is kept as the more cautious figure and is UNCHECKED.
- Confirmed: medroxyprogesterone 30 mg daily, from a study of 22 women (Reginald, in PMC3015423); 10 to 30 mg daily also in a 2026 review (PMC12704687).
- Confirmed: Indian Pharmacopoeia Commission alert on mefenamic acid and DRESS, November 2023 (Medical Dialogues, Business Standard). "2 to 8 weeks" is general teaching on DRESS.
- Added from general teaching: pudendal neuralgia, ovarian remnant, adhesions, hernia and scar nerve (`b-pelvpain-rare`); ICD-11 three-month definition of chronic pain.
- Picture: downloaded, sha256 matches, 13 mm and age 42 are in the source, CC BY 4.0, no names on it.
- UNCHECKED: duloxetine and amitriptyline steps; mebeverine 135 mg; vaginal estradiol schedule; Rome IV wording; age 50 for cystoscopy.

Fact check 25 Dec 2026: confirmed duloxetine 30 mg for a week then 60 mg, and amitriptyline 10 mg up to 75 mg in bladder pain (PMC12885674; it caps amitriptyline at 50 mg for pelvic floor pain); mebeverine 135 mg three times a day before meals (PMC8265406); vaginal estradiol 10 micrograms daily for 2 weeks then twice a week (PMC13026044, PMC13345798). Corrected the naproxen maximum: 1,250 mg a day, not 1,000 mg after day 1 (five US labels on DailyMed and FDA; the stepped limit belongs to naproxen sodium, 1,375 then 1,100 mg).
