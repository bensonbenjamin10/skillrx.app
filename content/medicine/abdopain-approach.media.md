# Media plan: abdopain-approach (Harrison's 21e ch. 15, Abdominal Pain, topic 1 of 1)

One line per level-1 section. 1 picture placed (reused). No active lesson: the topic teaches a map and a set of
red flags, which the algorithm and questions carry; a stepwise case would repeat the disease notes' lessons.

- `h-ap-source`: none. Visceral, parietal and referred pain would need a dermatome diagram; an own schematic
  (foregut, midgut, hindgut zones on a torso, with shoulder-tip and loin-to-groin referral) would teach it. Not drawn
  in this run: recorded as a want for the content head.
- `h-ap-map`: none. The region map is a table; an own nine-region schematic would help (same want as above).
- `h-ap-flags`: none. Red flags are a list; the scans that go with them are pictured in their own notes.
- `h-ap-tests`: one picture, `b-ap-freeair-image` after `b-ap-plain`: erect chest X-ray with free gas under the right
  hemidiaphragm. Reused from `pud-complications`: same file, title and credit copied exactly (BRIEF, reused pictures).
  A bedside aortic ultrasound was sought (PMC7227275, PMC13517986) but both were under 640 px and rejected.

## Notes this topic points to (by title, not repeated)

Appendicitis and peritonitis (`appendix-appendicitis-peritonitis`), gallstones and cholecystitis
(`biliary-gallstones-cholecystitis`), cholangitis (`biliary-cbd-cholangitis-cancer`), acute pancreatitis
(`panc-acute`), ulcer perforation (`pud-complications`), obstruction and volvulus (`sbo-intestinal-obstruction`),
mesenteric ischaemia (`mesent-mesenteric-ischaemia`), diverticular disease (`divert-diverticular-disease`), kidney
stones (`stones-nephrolithiasis`), aortic aneurysm (`aorta-aneurysm-dissection`), DKA (`diabetic-ketoacidosis`),
porphyrias (`porph-porphyrias`), amoebiasis (`amoeba-amoebiasis`), pelvic pain (`menses-amenorrhoea-aub-pain`),
adrenal crisis (`adrenal-insufficiency`), sickle cell (`hb-sickle-cell`).

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
|---|---|---|---|---|
| pud-pneumoperitoneum-cxr (already imported for pud-complications; reuse) | https://pmc-oa-opendata.s3.amazonaws.com/PMC11026102.1/cureus-0016-00000056491-i01.jpg | Upright chest X-ray showing pneumoperitoneum (Figure 1) | Chest X-ray: Cureus 2024;16(3):e56491, CC BY 4.0, via PMC | 5a5d35ded1c4195c1a23079b666b8b6c8fff47293d0df2578a992fa08e0fb70c |

No new register row: the picture is already in the image register under its first use.

## Drafting notes (builder, 17 Dec 2026)

- Source: Harrison's 21e ch. 15; `source.pages` 108 to 111. Own words.
- Tuning: 9 questions (2 to 3 per section), 18 cards (4 to 5 per section), 1 picture, no lesson. Warm-up `q-ap-pace`, `q-ap-elderly`.

## Verify

1. ACR Appropriateness Criteria first-line imaging per row of `b-ap-imaging` (RLQ adult CT with IV contrast; pregnancy
   US then MRI; LLQ CT with contrast; suspected stone low-dose non-contrast CT; suspected SBO CT with IV contrast;
   nonlocalised pain with fever CT with IV contrast).
2. Opioid analgesia does not reduce diagnostic accuracy: Manterola C et al., Cochrane 2011 (title and year).
3. Right-sided diverticulitis commoner in Asian patients.
4. Typhoid perforation timing "second or third week" (commonly third).
5. Sigmoid volvulus "common in parts of North India"; biliary ascariasis citation (Khuroo MS et al., Lancet 1990).
6. Lipase "more than 3 times the upper limit" (Revised Atlanta).
7. Pancreatitis CT at 72 to 96 hours only if not improving or diagnosis unclear.
8. 2020 WSES Jerusalem guidelines listed in `source.guidelines`: confirm it supports the appendicitis imaging lines.

## Review notes (reviewer agent, 17 Dec 2026)

Confirmed: (1) ACR Appropriateness Criteria rows (RUQ US; RLQ CT with IV contrast, US first in children and pregnancy then MRI; LLQ CT with contrast; stone non-contrast low-dose CT; SBO CT with contrast; fever nonlocalised CT with contrast; mesenteric ischaemia CTA). (2) Manterola C et al., Cochrane 2011, opioids do not reduce diagnostic accuracy. (3) Right-sided diverticulitis commoner in Asians. (4) Typhoid perforation in week 2 to 3, mostly week 3. (5) Khuroo MS et al., Lancet 1990; Sharma and Bhatia IJMR 2004. (6) Lipase over 3 x ULN (Revised Atlanta). (7) CT at 72 to 96 h only if not improving. (8) WSES 2020 supports US first and CT in adults.
Fixed: midgut extends to the proximal two thirds of the transverse colon (was "distal transverse colon"); free-air alt no longer says "lungs are clear" (bases are hazy on the film).
Cross-references: all 16 slugs exist. Picture: sha256 matches, 750 x 1205; title and credit identical to `pud-complications`.
