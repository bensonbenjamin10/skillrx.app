# Media plan: bili-hyperbilirubinaemias (topic 1 of 1, ch. 338: bilirubin metabolism, Gilbert, Crigler-Najjar, Dubin-Johnson, Rotor, inherited cholestasis, approach to jaundice)

One line per level-1 section: what media it has, or none and why (`docs/agents/content-media.md` §1). No picture
placed, no video. This topic holds the chapter's one active lesson (`b-bhb-lesson`: work out the fraction, sort
haemolysis against Gilbert, decide, then dose irinotecan years later), closing `h-bhb-uncon`.

- `h-bhb-metab`: none. The pathway is a table of steps; an own Decode-style schematic of haem to stool (with the
  transporter at each step) would teach well and is a candidate for a later redraw.
- `h-bhb-uncon`: none. Gilbert and Crigler-Najjar have no visible sign beyond yellow sclerae; a photo would be
  decorative.
- `h-bhb-conj`: none placed. A Dubin-Johnson liver biopsy (coarse dark lysosomal pigment) or the black liver at
  laparoscopy would teach the sign. Search found one black-liver photo (PMC13784805 Fig 1) but it is reproduced from
  NEJM with permission, not CC BY: rejected. Another case (PMC13445778) has no figures. Candidate for a later pass.
- `h-bhb-approach`: none. The algorithm block `b-bhb-algorithm` carries the approach.

## Drafting notes (builder, 15 Dec 2026)

- Source: Harrison's 21e, chapter 338; `source.pages` is the whole chapter, 2557 to 2561. No block-level pages,
  figure numbers or quotations. The approach section draws on the chapter and the ACG 2017 abnormal liver chemistry
  guideline; the full jaundice chapter (ch. 48) is not quoted.
- Tuning: 4 sections, 33 blocks, 9 questions (2, 3, 2, 2), 16 cards (5, 5, 3, 3), no picture, 1 lesson (4 steps,
  5 minutes). Warm-up: `q-bhb-gilbert`, `q-bhb-dj`.

## Verify

1. Daily bilirubin 250 to 400 mg, about 80% from red cells.
2. Visible jaundice at about 2.5 to 3 mg/dL; unconjugated if direct is 15% or less (Harrison's cut-off).
3. Delta bilirubin half-life about 3 weeks (albumin, 18 to 21 days).
4. Haemolysis alone "rarely above about 4 mg/dL" with normal liver function (Harrison).
5. Gilbert: prevalence "3 to 7%"; UGT1A1 activity "10 to 35%"; bilirubin "under 3 to 4 mg/dL"; more often found in men.
6. Crigler-Najjar ranges: type I 20 to 45 mg/dL; type II about 6 to 20 (Harrison gives about 7 to 20, occasionally up
   to 25); phenobarbital response "a quarter or more".
7. Irinotecan label: reduced starting dose for UGT1A1*28 homozygotes (US label "at least one level"); atazanavir and
   indinavir as UGT1A1 inhibitors.
8. India block: Farheen S et al, World J Gastroenterol 2006;12:2269 (TA7 allele frequency in eastern India);
   Mohanty D et al, Indian J Pediatr 2004 (G6PD deficiency in India); bilirubin above 3 mg/dL as a severe malaria
   criterion in the NCVBDC malaria guideline (WHO adds parasitaemia above 100,000/µL).
9. Dubin-Johnson vs Rotor table: coproporphyrin pattern (DJ total normal, isomer I above 80%; Rotor total 2 to 5 times,
   isomer I raised but under 80%); HIDA pattern; oestrogen and pregnancy worsen DJ.
10. PFIC types and GGT (PFIC 1 and 2 low, PFIC 3 high); BRIC low GGT; PFIC 2 liver cancer risk in childhood.
11. R ratio cut-offs 5 and 2 (ACG 2017 uses the same).
12. Courvoisier's sign wording.

## Reviewer check (15 Dec 2026, a different agent from the builder)

- Item 7: irinotecan. FDA label: reduce the single-agent starting dose by at least one level in UGT1A1*28 homozygotes;
  DPWG: start at 70% of the dose. No CPIC irinotecan guideline was found (CPIC UGT1A1 guideline covers atazanavir,
  2015, updated); the text cites the label only, which is correct. Atazanavir and indinavir as UGT1A1 inhibitors
  confirmed.
- Items 1 to 6, 9 to 11: consistent with Harrison's ch. 338 figures and ACG 2017 (R ratio over 5 hepatocellular,
  under 2 cholestatic). Kept.
- Item 8: Farheen S et al, World J Gastroenterol 2006;12(14):2269; Mohanty D et al, Indian J Pediatr 2004;71:525;
  NCVBDC severe malaria jaundice criterion bilirubin above 3 mg/dL. Kept.
- Fixed: algorithm node "ceruloplasmin under 40" was ambiguous; now "ceruloplasmin if under 40 years old".
