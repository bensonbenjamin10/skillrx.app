# Library and reader redesign: state on 23 Dec 2026 (IST)

Benson approved the boards on 23 Dec 2026, 1:12 am IST ("approved, proceed").
Boards: https://claude.ai/artifact/XEsYWaBCU9ay1JxATzegdx (private: Benson has to set its sharing before anyone else can open it).
Board generator: skillrx/design/library-reader/gen.py (helpers) and gen2.py (every current board), in the project's shared files.
Decision: docs/adr/ADR-0035. Work: LEDGER R1-263 to R1-268. Branch: claude/project-thread-966irl, one pull request at a time.

- R1-263, server and rules: merged, PR 254.
- R1-264 and R1-265, the Library: merged, PR 255.
- R1-266, the reader. Part 1 (hiding bar, section line, "You stopped here", Contents, note's head, offline line): merged, PR 256. Part 2 (reading to the end finishes the note, what is next, Aa with text size, the daily-limit foot): merged, PR 257.
- R1-267, questions answered in place, tables as rows on a phone, 20-point gutters both sides on a phone: merged, PR 258.
- R1-268, the tablet and web reader: 672 at 20/32, the margin beside it, the pen's tools in the bar: PR 259, reviewed. A tablet on its side now opens with the contents closed (board ReaderSide).

For Benson to look at: two states the boards do not draw ("Mark as read" for a note thrown to its end; "Continue" after a doctor's first note).

Not yet run on a real iPhone, iPad or Android device: the pen's tools in the bar, Ask Rx opening and closing beside the margin, screen reader order in the margin, a turn deep in Part 5, the bar's hide and return, and tap to bring it back.
