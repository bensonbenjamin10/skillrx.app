# Media plan: sbo-intestinal-obstruction (ch. 330, topic 1 of 1)

2 pictures placed, no video. This topic holds the chapter's one active lesson (`b-sbo-lesson`, adhesive small bowel
obstruction from resuscitation to the decision on surgery).

- `h-sbo-what`: none. Causes and levels read best as tables.
- `h-sbo-strang`: one picture. `b-sbo-closedloop-image` after `b-sbo-ct`: two axial CT slices of an adhesive
  closed-loop small bowel obstruction with proximal and distal transition points (kind: scan). Why: "two transition
  points" is a CT pattern the reader must recognise. A plain film of small bowel obstruction (valvulae, step-ladder
  levels) would add to the X-ray table; none found at 640 px or more within the cap. Later pass.
- `h-sbo-manage`: none. The active lesson teaches the decisions.
- `h-sbo-lbo`: one picture. `b-sbo-volvulus-image` after `b-sbo-sigmoid`: six-panel montage of sigmoid volvulus
  (abdomen, X-ray, CT whirl, MRI, endoscopic twist, operative loop; kind: scan). Why: the bent inner-tube loop and the
  whirl are what exams show, and the endoscopic view explains detorsion. Panel A is an abdomen only (no face).
- `h-sbo-pseudo`: none placed. The Ogilvie CT found (PMC11366719) showed only modest colonic loops and did not teach
  the massive caecal dilatation; rejected.

## Pictures to import

| Library id | S3 file URL | Title | Credit | sha256 |
|---|---|---|---|---|
| sbo-closed-loop-transition-points-ct | https://pmc-oa-opendata.s3.amazonaws.com/PMC5965135.1/cpcem-02-31-g001.jpg | CT of adhesive closed-loop small bowel obstruction with proximal and distal transition points (Image) | CT: Clin Pract Cases Emerg Med 2018;2(1):31-4, CC BY 4.0, via PMC | 67d5b8d35ade30bfb8eb0d4997de875031fc44809b5a7caa6dc6e640dc0b10b6 |
| sigmoid-volvulus-six-views | https://pmc-oa-opendata.s3.amazonaws.com/PMC8184029.1/eajm-53-2-166-g01.jpg | Sigmoid volvulus: clinical, radiographic, CT, MRI, endoscopic and operative appearances (Figure 1) | Imaging: Eurasian J Med 2021;53(2):166-7, CC BY 4.0, via PMC | b0456aa0cc0d2494d3941b1ce7e89c3cef955aa62728861b88af07530b80e8ab |

Licences checked in each S3 copy's JSON (`license_code` "CC BY"). Sizes 648 x 971 and 728 x 477 px. No faces or
brand names. The closed-loop article labels its only figure "Image", hence the title.

## Drafting notes (builder, 17 Dec 2026)

- Source: Harrison's 21e ch. 330, `source.pages` = whole chapter 2508-2512. Own words; no page or figure references.
- Counts: 5 sections, 40 blocks, 9 questions (2, 2, 2, 2, 1), 20 cards (5, 4, 3, 5, 3), lesson of 4 steps, 6
  minutes. Warm-up: q-sbo-closed, q-sbo-sigmoid. Picture search: Europe PMC 503; OpenAlex fallback.
- Cross-references: colorectal and anal cancer (crc-staging-treatment) for obstructing cancer; mesenteric ischaemia
  note for strangulation signs is implicit, not linked.

## Verify

1. Bologna 2017 (WSES 2018): non-operative management up to 72 hours; Gastrografin 100 mL (50 to 150 mL); contrast in
   colon within 24 hours predicts resolution (some say 4 to 24 hours).
2. WSES 2021 virgin abdomen position: surgery usually, selected non-operative management.
3. Rule 3-6-9 and caecum about 12 cm perforation risk.
4. "About 1 in 5 adhesive obstructions recur" (recurrence rates vary 15 to 30%).
5. WSES 2023 sigmoid volvulus: endoscopic detorsion first; sigmoidectomy in the same admission; recurrence after
   detorsion alone "about half or more" (literature 45 to 70%).
6. ASCRS 2021: caecal volvulus by right hemicolectomy, endoscopic detorsion not advised; Ogilvie neostigmine 2 mg IV
   over 3 to 5 minutes; caecal diameter threshold 10 to 12 cm; supportive care 48 to 72 hours.
7. Neostigmine contraindications as listed (mechanical obstruction, perforation, recent anastomosis, bradycardia,
   bronchospasm).
8. India block: volvulus belt; younger men; ileosigmoid knotting more frequent; citation Raveenthiran V et al,
   Colorectal Dis 2010 (title "Volvulus of the sigmoid colon"); INDEX-TB 2016.
9. Postoperative ileus recovery order (small bowel, stomach, colon) and "beyond about 5 days" as a prompt to scan.

## Review (reviewer agent, 17 Dec 2026)

Verify list, checked:
- 1: Bologna 2017 update (ten Broek et al, World J Emerg Surg 2018): non-operative care up to 72 h; water-soluble contrast 50 to 150 mL; contrast in the colon within 4 to 24 h predicts resolution. Kept.
- 2: WRONG as drafted. The WSES 2021 position paper on SBO in the virgin abdomen (PMC8254282) advises managing it like adhesive SBO: a non-operative trial (water-soluble contrast supported) for most, surgery for peritonitis, strangulation, ischaemia or non-resolution; malignancy about 1 in 10. FIXED: r-virgin row and q-sbo-virgin (stem, options, key now B = non-operative trial with contrast, explanations) rewritten.
- 4: FIXED: recurrence "whichever way they are treated" changed to "somewhat more often after non-operative care than after surgery".
- 5: WSES 2023 sigmoid volvulus (Tian et al, PMC10186802): endoscopic detorsion first line when no ischaemia/perforation; recurrence after detorsion alone 43 to 75%; sigmoid colectomy as early as possible, even in the index admission; volvulus belt includes India, young men, M:F about 4:1. Consistent; kept.
- 6, 7: ASCRS 2021 volvulus/ACPO: caecal volvulus by segmental resection, endoscopic reduction not advised; ACPO supportive care, then neostigmine, then endoscopic decompression, surgery for ischaemia/perforation. Neostigmine 2 mg IV over 3 to 5 min and contraindications are standard (ASGE 2020); kept.
- 3, 8, 9: kept; Raveenthiran V et al, Colorectal Dis 2010 citation is real.
- Pictures checked at full size, licences "CC BY" in the S3 JSON, sha256 match. Closed-loop CT: article legend confirms proximal (A) and distal (B) transition points; caption accurate. Volvulus montage: article legend says endoscopy shows viable (V) and gangrenous (G) mucosa and the operative loop is gangrenous. FIXED: alt and caption, which had called it only a twist and a "congested" loop. Panel A shows an abdomen only, no face.
- Consistency with crc-staging-treatment (stent as a bridge for obstructing left cancer): consistent.
