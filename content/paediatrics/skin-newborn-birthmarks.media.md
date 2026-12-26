# Media plan: Newborn skin and birthmarks: leave it, watch it or act today

- `h-skb-new`: none. Harmless and dangerous rashes are tables, with one algorithm; no pictures in this set.
- `h-skb-frag`: none. Fragile, thick and missing skin are a list, text and a table.
- `h-skb-red`: none. Red marks, referral reasons and treatment are tables, with one case.
- `h-skb-dark`: none. Dark marks, pale marks and lumps are tables.

## Coverage map

- Morphology of the skin (685): `b-skb-words`
- Dermatologic diseases of the neonate (688): `b-skb-ok`, `b-skb-steps`, `b-skb-bad`, `b-skb-bruise`, `b-skb-eb`, `b-skb-coll`
- Cutaneous defects (689): `b-skb-miss`
- Ectodermal dysplasias (690): `b-skb-ed`
- Vascular anomalies (691): `b-skb-hist` to `b-skb-case`
- Cutaneous naevi (692): `b-skb-cmn`, `b-skb-lump` (sebaceous naevus), `b-skb-brown` (Becker)
- Hyperpigmented lesions (693): `b-skb-brown`
- Hypopigmented lesions (694): `b-skb-pale`
- Tumours of the skin (711): `b-skb-lump`, `b-skb-ca`
- Left to other notes: neurofibromatosis and tuberous sclerosis care (neurocut-movement-demyel); Kasabach-Merritt and lymphatic malformations (lymphoma-histiocytosis); airway haemangioma (fb-airway-anomalies-stridor); scalded skin doses (staph-strep-skin-bone); tinea and versicolor doses (fungal-child); hidden spina bifida (cns-malform-hydrocephalus-ntd)
- Left out: rare ectodermal dysplasia types; laser settings; naming of epidermolysis bullosa subtypes
- Added at review, as table rows: `b-skb-bad`, `b-skb-types`, `b-skb-brown`, `b-skb-pale`

## Verify

Confirmed while building:
- Haemangioma: referral by 1 month, risk list, five or more and liver scan, PHACE about 30% with large segmental facial lesions, propranolol start and target doses, with feeds, hold when not feeding, rebound 10 to 25%, treat to at least 1 year, timolol for thin lesions (AAP 2019, text read). Dose agrees with `b-fbs-anom`.
- Pulse and pressure at 1 and 2 hours (PMC12889071). Care under 5 weeks (PMC13075649).
- NF1 count and sizes (2021 criteria, PMC13519158); three pale patches of 5 mm in tuberous sclerosis. Both agree with `b-ncm-crit`.
- Birth mole size classes (PMC13893342). Melanoma risk under 1% small and medium; giant 3 to 8% (PMC13397987), 0.7 and 2% in childhood series (PMC12704930); the note says about 2 to 8. MRI over 40 cm, over 20 satellites, or nervous signs (PMC11545461).
- Calcium checks to 6 months after fat necrosis clears (PMC11357738). Collodion: 70% humidity and petroleum jelly (PMC13413125, one case report).
- Juvenile xanthogranuloma fades in 3 to 6 years (PMC13121135). Prenatal ER004 trial (PMC9858920).
- Dimple rule agrees with `b-chn-dimple`; aciclovir 20 mg/kg 8-hourly agrees with the herpes note.
- Pale and dark marks: IAP STG 2022, both chapters read. That text says incontinentia pigmenti mostly affects males; it is X-linked dominant and mostly affects girls, so the note says girls.
- RBSK 2.0 (2026) condition list read: scabies, fungal infection, eczema, leprosy; no birthmark entry found.

Reviewer (26 Dec 2026):
- Confirmed: timolol 0.5%, 1 drop twice daily (PMC11272419; PMC8459235: 2 drops twice daily carries more absorption). Mometasone class steroid once a day for 3 months in vitiligo (European guideline in PMC10579571). MRI in the first 4 to 6 months for large birth moles (PMC13509157). Peutz-Jeghers scope from 8 years (PMC13585806). About 10% of collodion babies have normal skin, film gone by 2 to 3 weeks (DermNet, read); the note allows 2 to 4.
- Corrected: epidermolysis bullosa cancer "from the teens or twenties", to from the teens on, in most by 35 years (severe recessive dystrophic type: 7.5% by 20, 67.8% by 35, US registry in PMC9413672).
- Corrected: the PHACE case started propranolol at 0.5 mg/kg a dose (1.9 mg) in a baby with a narrow carotid artery. It now says the usual start is 1.9 mg and that specialists begin below it, three times a day (PMC4995066: lowest dose, slow rise, three times a day). No exact PHACE starting dose is given, as none was found.
- Added: neonatal lupus, sclerema, acrodermatitis enteropathica (zinc 3 mg/kg/day, agrees with `vitdef-a-b-c-k-zinc`), harlequin ichthyosis, Klippel-Trenaunay syndrome, naevus of Ota, post-kala-azar dermal leishmaniasis.
- UNCHECKED: tacrolimus 0.03% from 2 years. Spine ultrasound before about 4 months. Epidermolysis bullosa day 1 care. Dentures from about 3 years. Most children with six or more cafe-au-lait spots later prove to have NF1. Small-child melanoma often pink (PMC12215740 and PMC9023308 support it; no share given). Low vision under the 2016 Act (Act not opened).

Dose check, later on 26 Dec 2026 (settles the lines above where they differ):
- PHACE: lowest dose that works, 3 times a day: PMC6990697. No starting figure is stated. Tacrolimus 0.03% from 2 years: US label 2026.

## Pictures to import

Added 26 Dec 2026 (this replaces "none" in the section lines above).

| Library id | S3 file | Title | Credit | sha256 | Where and why |
|---|---|---|---|---|---|
| paed-dermal-melanocytosis-back | https://pmc-oa-opendata.s3.amazonaws.com/PMC12532667.1/414_2025_3582_Fig1_HTML.jpg | Dermal melanocytosis on the back of a 2-year-old with dark skin (Fig. 1) | Photo: Int J Legal Med 2025;139(6):3103-5, CC BY 4.0, via PMC | 924465c5eb1142b5a264804dbfe2580c065f7881e2023d2ca5c48afa273a68de | after `b-skb-bruise`: Tells a harmless blue patch from a bruise in dark skin |
| paed-eb-newborn-foot | https://pmc-oa-opendata.s3.amazonaws.com/PMC10686001.1/omad124f1.jpg | Epidermolysis bullosa in a neonate: ruptured blister on the foot and ankle (Figure 1) | Photo: Oxf Med Case Reports 2023;2023(11):omad124, CC BY 4.0, via PMC | de4b49e937a99e617bd68ef80838b9b243e5bdc176a49f391ffc3290f4b562f7 | after `b-skb-eb`: Shows what fragile skin looks like at the pressure points |
| paed-faun-tail-tuft | https://pmc-oa-opendata.s3.amazonaws.com/PMC10657727.1/cureus-0015-00000047396-i01.jpg | Faun tail: a tuft of hair over the lower spine in closed spinal dysraphism (Figure 1) | Photo: Cureus 2023;15(10):e47396, CC BY 3.0, via PMC | f54a5568831329b2f97a3a604494cae2ba04c8f57404abf507d954ae8dccd289 | after `b-skb-miss`: A midline skin mark that means scan the spine |
| paed-haemangioma-propranolol | https://pmc-oa-opendata.s3.amazonaws.com/PMC12757338.1/fphar-16-1706048-g003.jpg | Infantile haemangioma of the forearm before and during propranolol (Figure 3) | Photos: Front Pharmacol 2025;16:1706048, CC BY 4.0, via PMC | 081dee8d5d4a20da0f5486b833ee8ede266f11779a774c86a16bcced43d31af5 | after `b-skb-prop`: Shows a superficial haemangioma and the response to expect |
