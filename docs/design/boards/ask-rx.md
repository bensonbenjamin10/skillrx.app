Copied from https://claude.ai/artifact/MYw3tur5m28DDdN2Fzz6Kq on 11 Dec 2026; the canvas is authoritative if they differ. Approval: no approval mark (phone breadth row: Peek, AskRx, Listen, Meter5).

# Ask Rx ("Ask about this")

## AskRx

- **Title:** Ask about this: select text, grounded answer with page refs (phone)
- **Device / size:** phone, 390 x 844
- **Canvas position:** phone breadth row (x 470, y 4100)

### Layout (top to bottom)

1. **Reader top bar** (cream `#FBF8F3`, padding 50px top, 20px sides; 28px row):
   - Left (flex, 13px/600, `#344054`, ellipsis): `Fever of unknown origin`
   - Right (12px, `#5F677A`): `10 min left`
   - Under it a 2px progress rail full-bleed (`#E6DFD6`), teal fill `#0B7A6B` at 40% width.
2. **Selection context** (padding 14px 20px 0 34px, gap 12px):
   - **Action chip row** (horizontal, gap 6px, starts 14px left of text column, overflows/clips to the right). Chips are 36px min-height, 18px radius, 13px text:
     - `Explain simpler` (ink `#0F1B2D`, white text)
     - `Compare with…` (teal `#0B7A6B`, white text, 600 weight; this is the chosen action)
     - `Give me a case` (ink)
     - `Why exams ask this` (ink)
   - **Note line with selection** (16px/23px, ink): `Fever spikes + ` followed by the selected text highlighted in `#CDEBE5`: `salmon rash + ferritin in the thousands: think adult Still's` then `.`
3. **Answer bottom sheet** (white, starts at y=230 and fills to the bottom; radius 22px top corners; shadow `0 -6px 24px rgba(15,27,45,0.12)`):
   - Grab handle: 36 x 5 px, `#D0D5DD`, centred.
   - Header row (gap 10px): Rx badge (30 x 30, 9px radius, teal bg, white Space Grotesk 700 11px `Rx`) + title (Space Grotesk 600 18px): `Still's vs lymphoma`
   - Body (padding 12px 20px, gap 10px):
     - Intro (14px/20px, `#344054`): `You've picked lymphoma for Still's twice. These are what separate them:`
     - **Comparison table** (1px `#EAECF0` border, 12px radius, 14px/19px). Columns: 92px label column, then two equal columns. Header row on `#F6F7F9`, 600, 13px: (blank) | `Still's` | `Lymphoma`
       | | Still's | Lymphoma |
       |---|---|---|
       | Rash | Salmon, comes with spikes `p.2741` | Usually none |
       | Ferritin | Often > 3,000 `p.2741` | Raised, rarely this high |
       | Joints | Arthritis common | Uncommon `p.786` |
       Row labels in `#5F677A`. Page-ref pills: 11px/600, text `#075E52`, bg `#E7F3F1`, 6px radius.
     - Source line (12px/17px, `#5F677A`): `Built only from your notes and Harrison's 21e. Tap a page number to see the source.`
     - Two equal outline buttons (44px min-height, 12px radius, 1px `#D0D5DD`, 14px/500): `Save as card` | `Quiz me on this`
   - Spacer.
   - **Follow-up composer** (top border `#EAECF0`, padding 10px 16px 26px): pill input (44px, 22px radius, `#F6F7F9`, placeholder 14px `#5F677A`) `Ask a follow-up…` + round mic button (44 x 44, `#F6F7F9`, mic icon stroke `#344054`, aria-label `Speak`).

### Colours and type
Cream reading page `#FBF8F3`; ink `#0F1B2D`; Rx teal `#0B7A6B` (hover `#075E52`); selection highlight `#CDEBE5`; greys `#344054`, `#5F677A`, `#EAECF0`, `#D0D5DD`, `#F6F7F9`. Space Grotesk for the sheet title and Rx badge; Inter for UI; Source Serif 4 loaded (note text here is set in Inter-family 16px on the board).

### Interactive states shown
- Text selected in the note, highlighted.
- Chip row shown with `Compare with…` active (teal) and the result sheet open.
- Sheet open at partial height (top at 230px) with a grab handle (implies drag to resize/dismiss).

### Implied, not drawn
- The selection gesture itself and the chip row appearing (not drawn).
- Results for `Explain simpler`, `Give me a case`, `Why exams ask this` (not drawn).
- How the second item ("lymphoma") is chosen for `Compare with…` (here it is inferred from the doctor's history: "You've picked lymphoma for Still's twice"); a picker for the comparison target is not drawn.
- Tapping a page pill opens the source page (stated in copy; the source view is not drawn).
- `Save as card` result, `Quiz me on this` result, follow-up answer, mic/voice listening state (not drawn).
- Loading, error and "Rx unavailable" states for the sheet (not drawn).
- The recall note s8 refers to this as "the AskRx compare sheet": the "Why it slips" line in recall links here. The literal phrase "Compare the two" does not appear on this board; see recall.md (RecallChecked) for that link.
