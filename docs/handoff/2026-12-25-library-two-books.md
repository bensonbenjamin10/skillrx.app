# Two books in one subject, and unverified pages (25 Dec 2026)

- **Code:** PR 268 (https://github.com/bensonbenjamin10/skillrx.app/pull/268), ADR-0040, LEDGER R1-275. Migration 0067. Reviewed by a separate agent; its findings are fixed.
- **Boards for the Library's book switch (R1-274):** https://claude.ai/artifact/QuzZTPRN4ZwMhu8pQa8kRL (private until Benson sets its sharing). Reviewed by a separate reviewer and a separate design reviewer. Approved by Benson 25 Dec 2026, 3:58 pm IST.
- **The switch (R1-274):** built on phone, tablet and web; how it behaves is in `docs/domains/path.md` ("The names of a subject's books"). Differs from the boards in one place: Find's rows for the other book are the app's own Find rows (state mark, High yield, chevron), not the plainer rows drawn. The wide "Couldn't load" state was not drawn; it uses the phone board's words in the notes' pane.
- **Before the OBGYN notes are published:** PR 268 is merged (25 Dec 2026); Williams Obstetrics added before Williams Gynecology, both with `pagesVerified: false`; the same mark in `book.json` (inside `book`) and in each contents file (top level); no page on a block or in a question's references.
- **To verify a book later:** import its corrected contents, mark it verified (refused while two chapters start on one page), then reissue its notes.
