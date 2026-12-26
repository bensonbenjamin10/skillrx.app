# Media plan: Trauma and burns (Morgan & Mikhail 7e, chapter 39)

- `h-tr-first`: two ultrasound pictures, a positive and a negative FAST (after the FAST text)
- `h-tr-dcr`: none. Targets are a table; clotting traces are in the fluids and blood note
- `h-tr-burn`: burn area chart by age; bronchoscopy of an airway burn
- `h-tr-lap`: none. Bleeding and shock is an algorithm

## Pictures to import

| Library id | File | Title | Credit | sha256 |
|---|---|---|---|---|
| fast-ruq-positive | https://pmc-oa-opendata.s3.amazonaws.com/PMC12699813.1/13063_2025_9137_Fig1_HTML.jpg | Ultrasound: positive FAST, right upper quadrant (Figure 1) | Ultrasound: Trials 2025;26:564, CC BY 4.0, via PMC | 3b34f4b305e650f6be923eb8ba923a0a9b2bae23c5be5c31c26c4ee7b2cd6d0f |
| fast-ruq-negative | https://pmc-oa-opendata.s3.amazonaws.com/PMC12699813.1/13063_2025_9137_Fig2_HTML.jpg | Ultrasound: negative FAST, right upper quadrant (Figure 2) | Ultrasound: Trials 2025;26:564, CC BY 4.0, via PMC | a01e7094e0855e9e5dd619b72a4aef9dbaae82aebb3a434484bd0ba4bc26f6b5 |
| burn-area-lund-browder-ages | https://pmc-oa-opendata.s3.amazonaws.com/PMC7901709.1/tkaa047f2.jpg | Diagram: body surface area by age, after Lund and Browder (Figure 2) | Diagram: Burns Trauma 2021;9:tkaa047, CC BY 4.0, via PMC | 76aa0ec69ef85107c0d74601c8a799dab9c6795016d353acdabd750dbb206018 |
| inhalation-injury-soot-bronchoscopy | https://pmc-oa-opendata.s3.amazonaws.com/PMC12579844.1/cureus-0017-00000093771-i02.jpg | Bronchoscopy: soot and mucosal injury in severe inhalation injury (Figure 2) | Bronchoscopy: Cureus 2025;17(10):e93771, CC BY 4.0, via PMC | ba70078cedd1853fcb0a2c784c0c2257596594c04afe5be53291b83d230afda3 |

## Drawings wanted

- Finger thoracostomy: arm out, 4th or 5th space, cut on the upper edge of the lower rib, finger sweep. After `b-tr-finger`
- Pelvic binder at the greater trochanters, right and wrong level. After `b-tr-dcrs`

## Coverage map

- Introduction, order of the survey and why, preparation, intubation in shock, chest injuries, finger thoracostomy, FAST and its limits, neck and cord -> `h-tr-first`
- Lethal triad and calcium, damage control resuscitation and surgery, targets, blood thinners, head injury pressure -> `h-tr-dcr`
- Burn depth, area, fluid, circumferential burns, airway burn, carbon monoxide, cyanide, burns in theatre -> `h-tr-burn`
- Emergency laparotomy, Indian law -> `h-tr-lap`
- Electrical burns and grafts -> content/surgery/burns-assessment-resuscitation.json; head injury detail -> the neurosurgery note

## Verify

- Deepened 26 Dec 2026 (writer pass; not yet reviewed by a second agent). New facts:
  - Changed: a normal pressure may hide a loss of up to about 30% (was "a third"). Class II, 15 to 30%, keeps systolic pressure: PMC12689475.
  - FAST needs on average about 630 mL (single regions 740 to 1,170 mL), and a negative scan does not exclude bleeding: PMC13522043.
  - Finger thoracostomy at the 4th or 5th space, mid-armpit line, finger sweep: PMC13754488. The 3 to 4 cm cut is usual practice, not read in a source.
  - Pelvic binder at the greater trochanters: PMC12519557.
  - Burn depth signs: PMC12747814, PMC13179728. Airway swelling over the first 48 h: PMC11571857. Area by age: PMC7901709, checked: adult figures add up to 100.
  - Palm with fingers about 1%: usual teaching; the palm without fingers is about 0.5% (PMC12149551).
- Earlier checks, kept:
- Review, 26 Dec 2026 (second agent, not the writer).
- Confirmed: European guideline 2023 (PMC9977110, read): systolic 80 to 90, mean 80 or more in severe head injury, haemoglobin 7 to 9, tranexamic acid within 3 h before any test, fibrinogen 1.5 g/L and 3 to 4 g or 15 to 20 units, platelets 50 and 100, calcium, reversal of blood thinners, no Ringer's in severe head injury. Its plasma ratio is at least 1 to 2 red cells; 1:1:1 follows ATLS and the surgery notes. Burn start 2 mL (ABA 2023, PMC12285936), India's 2 mL and children 3 mL as in the surgery burns note. Hydroxocobalamin 5 g over 15 minutes (US label). Burn excision blood loss 0.5 to 1.1 mL per square centimetre (PMC12755343). RCS 2018 (read): 5%, 25%, antibiotic within 1 h, source within 3 h in septic shock and 6 h in sepsis; Surviving Sepsis 2026 says ideally within 6 h. Cashless scheme S.O. 2015(E), 5 May 2025, Rs 1.5 lakh, 7 days, under section 162 (Ministry reply in Parliament); golden hour and section 134A (text of the 2019 Bill).
- Checked by arithmetic: 4 x 70 x 40 = 11,200 mL; half over 5 h = 1,120 mL/h; at 2 mL, 560 mL/h.
- Corrected: Parkland as the only rule (2 mL is the current start); blood loss "3% of volume for each 1%" removed; mean "over 80" is 80 or more; needle site; section 162 as a duty to treat without payment, now the 2025 scheme; soot or face burn alone as a reason for a tube.
- Added: tension pneumothorax, cyanide and septic laparotomy questions, neck and cord, blood thinner reversal.
- Checked in sources, 26 Dec 2026:
  - A quarter clot poorly on arrival: confirmed. PMC12142034 (2025), PMC11236159 (2024).
  - Damage control surgery 60 to 90 minutes: confirmed. PMC6694503: the aim is 60 to 90 min. One centre in practice took a median of 157 min (J Endovasc Resusc Trauma Manag 2019).
  - Tests every 30 minutes: confirmed. Bleeding diathesis in elective and orthopaedic trauma, 2025, PMC11774194.
  - More relaxant from the first week: confirmed. Acute and perioperative care of the burn-injured patient, 2015, PMC4844008: about 3 to 7 days after the burn.
- Clash outside this set: content/surgery/spinetrauma-neck-spine-injury.json avoids suxamethonium from 48 hours after cord injury; these notes use 24 hours.
