/**
 * The contents files this build vouches for: a book's slug, and the SHA-256 of its reviewed file's canonical form
 * (`canonicalContents`), as `pnpm content:validate` prints it and `<book>.contents.sha256` records it.
 *
 * The server imports a book's contents only from a file that hashes to the entry here (R1-94), so what reaches
 * learners is the file that was reviewed in the repository, whoever or whatever sends it: a retyped or shortened copy
 * is refused. Changing a contents file means changing its hash here in the same commit (the validator holds the two
 * equal), and the import waits for that build to be deployed.
 */
export const REVIEWED_CONTENTS: Readonly<Record<string, string>> = {
  'harrisons-21e': '9947f962170b2ec84c3c735391e20f4d3976657cf74a9059bd3a7378e99bf841',
  /** Perez & Brady 8e (ADR-0031). Its pages are the ebook's PDF pages: the 8e ebook prints no page numbers. */
  'perez-brady-8e': 'c8f33d804d0ececf33eecfd22ca5099ae7a898ab79dc6dd8111bac5209e8dad2',
};
