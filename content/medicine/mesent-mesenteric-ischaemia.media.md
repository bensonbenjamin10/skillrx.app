# Media plan: mesent-mesenteric-ischaemia (ch. 329, topic 1 of 1)

1 picture placed, no video, no active lesson (a short chapter; the algorithm carries the decisions).

- `h-mi-what`: none placed. An own Decode-style schematic of the coeliac, SMA and IMA territories with Drummond,
  Riolan and the two watershed points would help; later pass (origin `own`).
- `h-mi-dx`: one picture. `b-mi-pvg-image` after `b-mi-late`: contrast CT (four panels) showing portal venous gas reaching the liver
  periphery, pneumatosis intestinalis and gas in the superior mesenteric and splenic veins (kind: scan). Why: the late CT signs of
  transmural infarction are a picture before they are a sentence, and the peripheral pattern is what separates
  portal gas from pneumobilia.
- `h-mi-treat`: none. The algorithm is the teaching device.
- `h-mi-chronic`: none placed. A colonoscopy photo of ischaemic colitis (segmental oedema, single-stripe ulcer) would
  teach recognition; later pass.

## Pictures to import

| Library id | S3 file URL | Title | Credit | sha256 |
|---|---|---|---|---|
| ami-portal-venous-gas-pneumatosis-ct | https://pmc-oa-opendata.s3.amazonaws.com/PMC7220781.1/medi-99-e19810-g002.jpg | CT of massive portal venous gas and pneumatosis intestinalis from mesenteric ischaemia (Figure 2) | CT: Medicine (Baltimore) 2020;99(17):e19810, CC BY 4.0, via PMC | 33f63ed610d6dcd4114866cd47cb75b06f88fc659b03ed9a34b54e2aa86dee38 |

Licence checked in the S3 copy's JSON (`license_code` "CC BY"); 800 x 645 px; no face or brand name. Figure 1 of the
same paper was rejected because its scanner overlay shows a legible name; Figure 2's overlays are cut off and
unreadable.

## Drafting notes (builder, 17 Dec 2026)

- Source: Harrison's 21e ch. 329, `source.pages` = whole chapter 2506-2507. A two-page chapter, kept proportionate:
  4 sections, 30 blocks, 6 questions (1, 2, 1, 2), 14 cards (5, 3, 2, 4). Warm-up: q-mi-lactate, q-mi-cmi.
- Cross-references: IBD mimics (ibd-mimics-complications) for ischaemic colitis.

## Verify

1. Shares of AMI causes (embolism 40 to 50%, thrombosis about 25%, NOMI about 20%, venous about 10%).
2. ESVS 2017: normal D-dimer may exclude AMI; CTA should not be delayed for renal function; stenting first-line for
   chronic mesenteric ischaemia; immediate heparin.
3. "Half of patients still die" (in-hospital mortality of AMI, about 50 to 70% in older series, lower in recent ones).
4. Second-look laparotomy at 24 to 48 hours.
5. MVT anticoagulation 3 to 6 months, lifelong with a lasting cause.
6. CMI postprandial pain 15 to 60 minutes after eating; two or more vessels usually narrowed.
7. Ischaemic colitis: colonoscopy within about 48 hours (ACG 2015); antibiotics for moderate to severe disease;
   right-sided isolated colon ischaemia worse outcome and CTA advised.
8. India block: rheumatic AF in young adults as an embolic source (GBD India 2018 for RHD burden); citation title.
9. Picture: confirm at full size that no overlay text is readable as a name.

## Review (reviewer agent, 17 Dec 2026)

Verify list, checked:
- 2: ESVS has issued a 2025 update (Koelemay et al, Eur J Vasc Endovasc Surg 2025;70(2):153-218, PMID 40513642). It reverses the 2017 D-dimer advice: a single lactate or D-dimer is not recommended to confirm or rule out AMI (Rec 31, class III). Urgent CTA in arterial and venous phases regardless of renal function (Rec 33); endovascular-first for CMI (Rec 14); MVT anticoagulation 3 to 6 months, indefinite if idiopathic or permanent risk factor (Rec 52, 56); second look after resection (Rec 40). FIXED: D-dimer sentence replaced; all ESVS 2017 references and the source list updated to ESVS 2025; MVT duration in the algorithm now "indefinitely if idiopathic or with a lasting cause".
- 1, 3, 4: WSES 2022 (Bala et al, PMC9580452): embolism about half, thrombosis 15 to 25%, NOMI about 20%, venous under 10%; untreated mortality over 50%; CTA without delay despite AKI; immediate broad-spectrum antibiotics; second look within 24 to 48 h; papaverine for NOMI. Consistent; kept.
- 5: see 2. 6, 7 (ACG 2015 colon ischaemia): kept. 8: Lancet Glob Health 2018;6:e1339 (GBD India CVD) confirmed as a real source for RHD burden.
- 9: picture checked at full size: S3 JSON licence "CC BY"; sha256 matches; scanner overlays show only truncated "ID: PR..." and study date fragments, no legible name; caption and alt match the article's Figure 2 legend (portal venous gas A, pneumatosis B, SMV gas C and D red arrows, splenic vein gas C blue arrow).
- Consistency with ibd-mimics-complications (ischaemic colitis at splenic flexure and sigmoid): consistent.
