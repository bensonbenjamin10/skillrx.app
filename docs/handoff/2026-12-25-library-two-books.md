# Two books in one subject, and unverified pages (25 Dec 2026)

- **Code:** PR 268 (https://github.com/bensonbenjamin10/skillrx.app/pull/268), ADR-0039, LEDGER R1-273. Migration 0066. Reviewed by a separate agent; its findings are fixed.
- **Boards for the Library's book switch (R1-274):** https://claude.ai/artifact/QuzZTPRN4ZwMhu8pQa8kRL (private until Benson sets its sharing). Reviewed by a separate reviewer and a separate design reviewer. Waiting for Benson's approval; nothing of the screen is coded.
- **Still to do for R1-274 once approved:** `books[]` needs the minutes left of a note begun in that book; part and Find addresses need the book's slug; Find reads each book of the subject; opening on the book with today's note.
- **Before the OBGYN notes are published:** PR 268 merged; Williams Obstetrics added before Williams Gynecology, both with `pagesVerified: false`; the same mark in `book.json` (inside `book`) and in each contents file (top level); no page on a block or in a question's references.
- **To verify a book later:** import its corrected contents, mark it verified (refused while two chapters start on one page), then reissue its notes.
