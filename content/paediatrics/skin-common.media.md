# Media plan: Itchy, scaly and blistering skin in children, and teenage acne

- `h-skc-itch`: none. History, tests, eczema, scabies and lice are lists and tables; no pictures in this set.
- `h-skc-scale`: none. Scaly disorders and ichthyosis are tables.
- `h-skc-blis`: none. One algorithm and four tables.
- `h-skc-acne`: none. Treatment by grade is a table, with one case.

## Coverage map

- Dermatologic evaluation (686): `b-skc-ask`, `b-skc-tests`
- Principles of therapy (687): `b-skc-topic`, `b-skc-adrx`
- Eczematous disorders (696): `b-skc-ad`, `b-skc-adrx`, `b-skc-adfail`, `b-skc-ecz`
- Vesiculobullous disorders (695): `b-skc-steps`, `b-skc-emsjs`, `b-skc-sjsrx`, `b-skc-other`
- Photosensitivity (697): `b-skc-sun`
- Diseases of the epidermis (698): `b-skc-psor`, `b-skc-psorx`, `b-skc-oral`
- Disorders of keratinisation (699): `b-skc-kerat`, `b-skc-ichrx`
- Diseases of the dermis (700): `b-skc-derm` (granuloma annulare, morphea, lichen sclerosus)
- Diseases of subcutaneous tissue (701): `b-skc-derm` (erythema nodosum, panniculitis, fat loss)
- Arthropod bites and infestations (709): `b-skc-scab`, `b-skc-stillitch`, `b-skc-bugs`
- Acne (710): `b-skc-acnewhy`, `b-skc-acnerx`, `b-skc-iso`
- Left to other notes: diagnosis criteria for eczema and urticaria (allergy-anaphylaxis-food-urticaria); scalded skin and impetigo (staph-strep-skin-bone); tinea drugs (fungal-child); epidermolysis bullosa and collodion baby (skin-newborn-birthmarks); connective tissue disease (jia-sle-jdm); scorpion and other stings (envenom-bites)
- Left out: rare keratinisation disorders, pemphigoid subtypes, collagen disorders of the skin

## Verify

Confirmed while building:
- ICMR STW 2022 texts opened (icmr.gov.in): scabies (permethrin 8 to 12 hours, 15 g and 30 g, repeat 7 to 14 days, ivermectin 200 microgram/kg up to 12 mg, two doses 1 week apart, not under 5 years or 15 kg); acne; eczema; psoriasis (no systemic steroid, topical courses, 5% limit); drug reactions part A and B (prednisolone 1 to 2 mg/kg for 3 to 7 days, extent classes, FDE and DRESS drugs). CDC and other sources allow ivermectin from 15 kg at any age.
- Sulfur 5 to 10% under 2 months; head lice permethrin 1% from 2 months, second treatment on day 9 (CDC clinical care pages). Permethrin used under 2 months by specialists (PMC11589009).
- Eczema: tacrolimus ages, wet wraps, twice-weekly hold (AAP treatment page). Mometasone 0.1% once a day and hydrocortisone 1% agree with `b-alg-ad`. AAP calls mometasone high potency; the allergy note calls it medium.
- Dupilumab licensed in India from 18 years, off-label under that (PMC13155719, 2026 guideline).
- SJS: ciclosporin 3 to 5 mg/kg/day for 7 days, etanercept, and RIME features (PMC13851432); IAP STG 2022 read. Drug onset 4 to 28 days agrees with the medicine note.
- Isotretinoin 0.5 to 1 mg/kg/day, total 100 to 150 mg/kg across trials (PMC13662771). Acne ages (PMC12804623): mid-childhood 1 to 7 years.
- Linear IgA dapsone 2 mg/kg/day after G6PD test (PMC13049389). Undescended testis about 20% in X-linked ichthyosis (PMC13429230). Subcutaneous granuloma annulare gone in about 2 years (PMC9955411). Salicylate poisoning from cream in an infant (PMC13264415). Lichen sclerosus: clobetasol 0.05% (PMC13059072).
- Cefalexin and doses for infected skin agree with staph-strep-skin-bone.

Reviewer (26 Dec 2026):
- Confirmed: scabies, acne and eczema lines against the ICMR STW 2022 texts; SJS extents, drugs and HLA-B*1502 (IAP STG 2022). Isotretinoin studied from 12 years, not under (US label); lipids, liver and pregnancy test at the start and every 1 to 2 months, with monthly pregnancy tests in regulated programmes (PMC13563201). Erythema nodosum 3 to 6 weeks (PMC13637044). Linear IgA dapsone 0.5 to 2 mg/kg/day in children (PMC12897907).
- Corrected: ivermectin row now also says not in pregnancy (ICMR), as the card did.
- Added: pityriasis alba (on the ICMR eczema list; PMC13655464); HLA-B*15:02 before carbamazepine and the limits of SCORTEN in children (IAP STG 2022; PMC13206584).
- UNCHECKED: dapsone maximum 100 mg a day (agrees with hiv-exposed-infected-child; adult doses reach 150 mg). Doxycycline for at most 3 to 4 months (standard acne teaching; ICMR gives only a minimum of 4 to 6 weeks).
- UNCHECKED, standard teaching: urine flow 1 mL/kg an hour in SJS; aromatic drug cross-reaction; lichen striatus 6 to 12 months; erythema multiforme 2 to 4 weeks; clobetasol 2 to 3 weeks; urea creams from about 2 years; Netherton syndrome and tacrolimus.
- Over-the-counter steroid mixtures as the commonest avoidable skin harm in India: a judgement, no figure given.

## Pictures to import

Added 26 Dec 2026 (this replaces "none" in the section lines above).

| Library id | S3 file | Title | Credit | sha256 | Where and why |
|---|---|---|---|---|---|
| paed-scabies-infant-dark-skin | https://pmc-oa-opendata.s3.amazonaws.com/PMC11676300.1/life-14-01604-g003.jpg | Scabies in an infant with dark skin, and the burrow on dermoscopy (Figure 3) | Photo and dermoscopy: Life (Basel) 2024;14(12):1604, CC BY 4.0, via PMC | 1f906a368caa092fdb46c4e18f2b822f4b55dbd52900e840a7357fd3be676c9e | after `b-skc-scab`: Infant scabies is widespread; the dermoscope proves it |
| paed-psoriasis-child-back | https://pmc-oa-opendata.s3.amazonaws.com/PMC11676300.1/life-14-01604-g007.jpg | Plaque psoriasis on the back of a child with skin of colour (Figure 7) | Photo and dermoscopy: Life (Basel) 2024;14(12):1604, CC BY 4.0, via PMC | 02402e2747604fead2fff50b47564e66e146344a1f0887f4ebc37dbea5b4544b | after `b-skc-psor`: The sharp-edged plaque that is not tinea or eczema |
| paed-sjs-child-targets | https://pmc-oa-opendata.s3.amazonaws.com/PMC13235694.1/cureus-0018-00000108300-i01.jpg | Target-like lesions on palm, sole and arm in a child with Stevens-Johnson syndrome (Figure 1) | Photos: Cureus 2026;18(5):e108300, CC BY 4.0, via PMC | e587ccce715809e3fe3dff41724b26358f837947b97fd59f91929d32bc68af98 | after `b-skc-emsjs`: Rings and dusky patches that need a mucosal check |
| paed-erythema-nodosum-child | https://pmc-oa-opendata.s3.amazonaws.com/PMC10943322.1/gr2.jpg | Erythema nodosum on both shins of a child (Figure 2) | Photo: An Bras Dermatol 2023;99(2):312-5, CC BY 4.0, via PMC | 8a5a3a0c1c16a9964b296e7de8b61061c2b7fdc2f4e895483c52430ad9eb7057 | after `b-skc-derm`: Smooth tender shin lumps and the search for a cause |
