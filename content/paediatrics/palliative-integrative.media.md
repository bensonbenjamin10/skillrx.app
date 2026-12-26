# Media plan: Comfort first: palliative care, and home remedies

- `h-pci-what`: none. A picture of a dying child would identify him and teach nothing.
- `h-pci-treat`: none. Doses are a table, the goal of care is an algorithm.
- `h-pci-cam`: none. Remedies are a table.

## Coverage map

- 8 palliative care: who and when `b-pci-def`, `b-pci-groups`; talking `b-pci-child`, `b-pci-news`; symptoms `b-pci-symptom`, `b-pci-morph`; decisions `b-pci-flow`; last days and grief `b-pci-last`; law `b-pci-law`
- 7 complementary therapies: `b-pci-ask`, `b-pci-cams`, `b-pci-stop`, `q-pci-camq`
- Left out: neuropathic drugs, syringe-driver mixes and palliative sedation (specialist work); chronic pain (sedation-pain-anaesthesia); chelation doses (poison-child)

Light note: 3 sections.

## Verify

Confirmed while building:
- Morphine and paracetamol doses copied from sedation-pain-anaesthesia; ondansetron and rescue midazolam from DOSES.md; blood lead 5 and 45 from poison-child.
- Morphine for breathlessness at 25 to 50% of the pain dose, breakthrough dose 10 to 16% (note says one-tenth to one-sixth), IV twice as strong as oral, dark towels: Basic Symptom Control in Paediatric Palliative Care 2022, text read. Half the pain dose also in the South African guideline 2023, text read.
- Buccal midazolam 0.05 to 0.15 mg/kg, at most 5 mg, 6 months to 9 years; hyoscine butylbromide 0.3 to 0.5 mg/kg, at most 5 mg, 1 month to 4 years: South African guideline 2023.
- Two boards of three doctors, next of kin's consent, tube feeding as treatment, active euthanasia illegal, March 2026: press release on Harish Rana (palliativecare.in) and SCC Online summary.
- Agreement in the team before the family: IAP and IMLEA guideline, Indian Pediatr 2017;54:851, read.
- Giloy, ashwagandha, green tea and turmeric liver injury: PMC13554482. Honey after 12 months: PMC9583571. No routine probiotics in diarrhoea: WHO 2024 (as in age-dehydration-ors-zinc).

Reviewer (26 Dec 2026):
- Confirmed: Harish Rana (2026 INSC 222), full text read on indiankanoon.org. No rule for patients under 18 anywhere in it, so the note says so and sends the reader to the ethics committee and legal advice.
- Corrected: the steps left out the 30-day wait after both boards agree, the word to the Judicial Magistrate and the High Court route. Added in the law block, algorithm, summary and card `c-pci-8`. They cover withholding as well as withdrawing.
- Added: ICMR 2020 form for a no-CPR decision (PMC13224307, PMC8715690).
- Confirmed, difference settled: APPM Master Formulary 2020 starts oral morphine at 0.2 to 0.3 mg/kg over 1 year (first dose at most 5 to 10 mg). The note keeps 0.1 to 0.2 as the safer start, as in sedation-pain-anaesthesia, and names the higher range. Breathlessness 30 to 50% of the pain dose, extra dose 10 to 16% every 1 to 4 hours, oral to IV 2 to 1: same source.
- Corrected: hyoscine butylbromide had a dose only to 4 years. Added 5 to 10 mg at 5 to 11 years, 10 to 20 mg from 12, 3 to 4 times a day (APPM).
- Added: signs of too much morphine (jerking: APPM; the rest standard teaching).
- Removed: "fewer nights in intensive care". Replaced by easier symptoms and less intense care near the end (PMC13818249).
- UNCHECKED (standard teaching): ages at which children understand death; rise of at most 50% a day in morphine (a WHO annex says it for oxycodone at home, NBK138353); phone at 2 weeks and meeting at 6 to 8 weeks.

## Pictures to import

Added 26 Dec 2026 (this replaces "none" in the section lines above).

| Library id | S3 file | Title | Credit | sha256 | Where and why |
|---|---|---|---|---|---|
| paed-lead-remedy | https://pmc-oa-opendata.s3.amazonaws.com/PMC12611801.1/fped-13-1692561-g002.jpg | Lead poisoning from a traditional powder: powder, X-ray, blood lead (Figure 2) | Photo, X-ray and graph: Front Pediatr 2025;13:1692561, CC BY 4.0, via PMC | 8b4c49d62411cc7ac9cb7f8ec99516b834c03b04f4cef1ac8fee661c9a4bbdc3 | after `b-pci-cams`: Direct proof for the metal remedy row |
| paed-lipoid-pneumonia | https://pmc-oa-opendata.s3.amazonaws.com/PMC13642700.1/fped-14-1929480-g001.webp | Lipoid pneumonia after paraffin oil aspiration, chest CT (Figure 1) | CT: Front Pediatr 2026;14:1929480, CC BY 4.0, via PMC | e7a05f7c18fd18149acddf7789d7fcad61b29a30fad56faad385f00eada80cae | after `b-pci-stop`: Harm from oil drops, named in the table above |
