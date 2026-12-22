# Library and reader redesign: state on 23 Dec 2026 (IST)

Benson approved the boards on 23 Dec 2026, 1:12 am IST ("approved, proceed").
Boards: https://claude.ai/artifact/XEsYWaBCU9ay1JxATzegdx (private: Benson has to set its sharing before anyone else can open it).
Board generator: skillrx/design/library-reader/gen.py (helpers) and gen2.py (every current board), in the project's shared files.
Decision: docs/adr/ADR-0035. Work: LEDGER R1-263 to R1-268. Branch: claude/project-thread-966irl, one pull request at a time.

- R1-263, server and rules: merged, PR 254.
- R1-264 and R1-265, the Library: merged, PR 255.
- R1-266, the reader. Part 1 (hiding bar, section line, "You stopped here", Contents, note's head, offline line): merged, PR 256. Part 2 (reading to the end finishes the note, what is next, Aa with text size, the daily-limit foot): in review.
- R1-267: questions answered in place, tables as rows on a phone. Also there: the phone's 20-point gutters on both sides (the text starts at 34 now, because the margin marks have a lane of their own).
- R1-268: 672 at 20/32 on tablets and the web, the margin beside it, the pen's tools in the bar. Also there: whether a tablet on its side opens with the contents beside the note (today) or closed (board ReaderSide).

Not yet run on a real iPhone, iPad or Android device: a turn deep in Part 5, the bar's hide and return, and tap to bring it back.
