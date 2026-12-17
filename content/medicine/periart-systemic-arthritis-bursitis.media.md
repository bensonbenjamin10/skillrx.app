Covers ch. 374, 375, pages 2871-2877

# Media plan: Arthritis in systemic disease and periarticular disorders (grouped note, topic 1 of 1, Harrison's 21e ch. 374 and 375)

Wave 3 grouped note. `topic.chapter` is 374 and `source.pages` stays within ch. 374 (2871 to 2877), as WAVE3 requires;
the bursitis, tendon, hand and shoulder content comes from ch. 375. Only ch. 374 is in book.json. One line per
level-1 section: the media it carries, or none and why. 1 picture, no video, no active lesson.

- `h-pa-systemic`: one picture after `b-pa-hoa`: whole-body bone scan with symmetric long-bone uptake in hypertrophic
  osteoarthropathy. Teaches what the periostitis looks like on the test most often ordered. A plain film of tibial
  periosteal new bone would also teach; none found under CC BY within the time cap.
- `h-pa-bursa`: none. Signs are clinical; an ultrasound adds little for this audience.
- `h-pa-hand`: none. A Finkelstein test photograph would teach; not searched within the time cap (Europe PMC was down).
- `h-pa-shoulder`: none. The X-ray is normal by definition.

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
| --- | --- | --- | --- | --- |
| hoa-bone-scan-long-bones | https://pmc-oa-opendata.s3.amazonaws.com/PMC10811431.1/cureus-0015-00000051145-i04.jpg | Bone scan with diffuse long-bone uptake in hypertrophic osteoarthropathy (Figure 4) | Bone scan: Cureus 2023;15(12):e51145, CC BY 4.0, via PMC | a751be76ae814d5064c62c76894474a99c41a568818f74d611962555b7e7ea01 |

Licence code in PMC10811431.1.json: CC BY. Size 750 x 746. Looked at by eye: anterior and posterior whole-body views,
blue arrows at forearm and femoral shafts, red circle on right anterior ribs; no faces or brand names. Article
caption: diffuse long-bone hyperfixation suggestive of HOA; rib foci probably post-traumatic. Europe PMC returned 503;
found through OpenAlex. sha256 not used by any other note.

## Drafting notes (builder, 17 Dec 2026)

- Source: Harrison's 21e ch. 374 (Arthritis Associated with Systemic Disease, and Other Arthritides) and ch. 375
  (Periarticular Disorders of the Extremities). Original writing.
- Tuning: 4 sections, 23 blocks (19 non-heading), 5 questions (2, 1, 1, 1), 11 cards (4, 3, 2, 2), 1 picture,
  0 lessons. Warm-up: `q-pa-hoa`, `q-pa-frozen`.
- Cross-references by exact title: "Haemochromatosis: HFE iron overload, diagnosis and venesection"; "Sarcoidosis:
  presentation, chest stages and making the diagnosis"; "Reading the clotting screen, and haemophilia".

## Verify

1. Haemochromatosis arthropathy: 2nd/3rd MCP, hook osteophytes; venesection does not usually improve joints.
2. HOA: commonest adult cause lung cancer (NSCLC); other causes listed; relief after resection; NSAIDs,
   bisphosphonates, octreotide for symptoms.
3. Haemarthrosis: factor first; aspiration only if tense and under factor cover; emicizumab prophylaxis in
   haemophilia A; COX-2 inhibitors with care (WFH 2020).
4. Painful arc about 60-120 degrees; olecranon septic bursitis mostly S. aureus; fluoroquinolone Achilles risk.
5. Trigger finger: steroid injection less effective in diabetes.
6. Frozen shoulder: course 1 to 3 years; "several times commoner" in diabetes; early intra-articular steroid;
   hydrodilatation. Guideline name "British Elbow and Shoulder Society guidance on frozen shoulder (2015)": confirm.
7. ICMR-INDIAB 2023: 101 million with diabetes; citation Lancet Diabetes Endocrinol 2023;11(7):474-89.

## Review (reviewer agent, 17 Dec 2026)

Picture checked by eye (sha256 a751be76... re-downloaded and matches; licence CC BY in PMC10811431.1.json; 750 x 746).
The blue arrows point to the forearms, wrists and hands, not the thigh shafts; uptake is subtle. Alt text and caption
corrected to what is visible; "cavitating lung mass" made specific (article: cavitating lung adenocarcinoma). Kept: it
does show the symmetric limb pattern of HOA, though a plain film of periosteal new bone would teach more if found later.

Verify list, checked:
1. Haemochromatosis: 2nd/3rd MCP, hook-like osteophytes, chondrocalcinosis; venesection does not improve joints.
   Confirmed (Harrison; EASL 2022) and matches "Haemochromatosis: HFE iron overload..." note.
2. HOA: lung cancer (NSCLC) commonest adult cause; resolves with tumour treatment; NSAIDs, bisphosphonates, octreotide.
   Confirmed (Harrison; the Cureus case shows regression with cancer therapy).
3. Haemophilia (WFH 2020): factor first; aspirate tense joints under factor cover; COX-2 inhibitors may be used with
   caution; emicizumab prophylaxis. Confirmed. Wording of the NSAID sentence clarified.
4. Painful arc 60-120 degrees; septic olecranon bursitis mostly S. aureus; fluoroquinolone Achilles risk. Confirmed.
5. Trigger finger: steroid injection less effective in diabetes. Confirmed (lower success rates in diabetic cohorts).
6. Frozen shoulder 1-3 year course, several times commoner in diabetes, early intra-articular steroid, hydrodilatation:
   consistent with the BESS pathway. Guideline title corrected: "British Elbow and Shoulder Society patient care
   pathway: frozen shoulder" (Rangan A et al., Shoulder Elbow 2015;7(4):299-307).
7. ICMR-INDIAB 2023: 101 million with diabetes; Lancet Diabetes Endocrinol 2023;11(7):474-89 confirmed; full title is
   "Metabolic non-communicable disease health report of India: the ICMR-INDIAB national cross-sectional study
   (ICMR-INDIAB-17)" (source string shortened to fit 120 characters).
Löfgren and the sarcoid cross-reference agree with the sarcoidosis note.
