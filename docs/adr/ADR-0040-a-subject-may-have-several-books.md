# ADR-0040 — A subject may have several books, and a book's pages may be unverified

- **Status:** Accepted (the notes for Obstetrics & Gynaecology need both Williams books). Amended the same day (R1-274),
  when Benson approved the boards of the Library's book switch: which book `own` answers (decision 3), and decision 5.
- **Date:** 2026-12-25
- **Deciders:** Benson (product owner: Surgery and OBGYN notes from Williams, "dont wait for the page number
  verification", 25 Dec 2026); claude (architecture)
- **Related:** ADR-0035 (the Library), ADR-0031 (radiation oncology, whose physics and radiobiology pilots come from two
  more books), LEDGER R1-275

## Context

The Library, Today and Plan with Rx read one book per specialty: the one with the most live notes. Obstetrics &
Gynaecology is taught from two, so every gynaecology note would have been published and never planned or listed.
And the three books written without their print carry page 1 on every chapter, which the Library would have printed.

## Decision

1. **A subject's books are all its books with a live note**, in the order they were added to SkillRx. Publishing a note
   never reorders them, so a plan does not turn over when one book's count passes another's.
2. **The plan is laid over all of them**: the taster, the high-yield notes of the first book, then of the next, then the
   rest of each. Inside a book nothing changes. Chapter numbers repeat between books, so nothing in the plan orders or
   groups by a number without its book.
3. **The Library reads one book at a time.** Each book keeps its own parts, chapter numbers, Find and address. Home lists
   the subject's books (`books`: notes, read, whether today's topic is in it). The `:subject` of the four routes may be a
   book's slug; `own` answers the book with today's topic (or the next one the plan reaches, on a day off or once
   today's is read), else the first; another subject's id answers its first. All four routes choose the same way.
4. **`pagesVerified` on a book** (true unless said) says whether its pages were read from the print. While it is false the
   server sends `pages: null` everywhere a learner could read one, Find by page finds nothing, and a note may not name a
   page. The stored numbers stay as placeholders. The book's contents file says the same, and may then start every
   chapter on page 1. Neither change of the mark can mislead a doctor: true is refused while two chapters start on one
   page, and false while a live note or a draft names a page. To verify a book: import its corrected contents, mark it
   verified, then reissue its notes, whose own record of their pages is still the placeholder.
5. **The Library names the books only when a subject has several**, and one of them is open: everything under the names,
   the parts, the filter's counts, Resume, belongs to it. The open book is the one in the page's address (`?book=`), else
   the one last chosen in this run of the app, else the one the page opened on. Find lists the open book's matches first,
   then each other book's under its name. A subject with one book shows no names and nothing else of this.

## Consequences

- An app older than the switch shows the one book `own` answers, headed with the subject's textbook: once today's topic is
  in Williams Gynecology it lists Gynecology's parts under "Williams Obstetrics". It lasts until that app is updated.
- A subject's order is set by which book is added first: Williams Obstetrics goes in before Williams Gynecology.
- When a radiation physics or radiobiology note is published, it joins the radiation oncology plan by the same rule.
- An app older than this change cannot read `pages: null`. It matters only to a doctor whose subject has such a book.
- Two books of one subject must not share a part's name: Plan with Rx names a part by its title. The two Williams
  books share none.

## Alternatives considered

- **One merged book.** Renumbered parts and chapters would no longer be the print's.
- **Two specialties.** Obstetrics & Gynaecology is one degree, one exam and one plan.
- **Hide page 1 in the app.** Harrison's has a real page 1, and the server is the authority on what is shown.
