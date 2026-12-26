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
  /** Surgery: chapter names and pages read from the print (28e, 2023). */
  'bailey-love-28e': '155943786a2aaef2e0b7aa3253d09a7d4a46356a231baa88add2ebabe07da30b',
  /** OBGYN: chapter lists from public listings, pages not verified (`pagesVerified` false). */
  'williams-obstetrics-26e': 'ee342edf78d121e4b535e4570590b8c02ca686823787a1390f7a7f4aa1413042',
  'williams-gynecology-4e': 'f0a0335bd89c7b5fe654a0f89c930ec4f46136f3d1431647e7f466e49f418f64',
  /** Orthopaedics: chapter list from the publisher's listing, pages not verified (`pagesVerified` false). */
  'apley-solomon-10e': 'dc9ce87faaae53ee157e9cc0adfdbcc462659ea0f34f505c35b02923d60b8c8b',
  /** Paediatrics: the chapter list from the publisher's page, pages not verified. */
  'nelson-pediatrics-22e': 'c5a06a31c70c5e814a898b0a6e6c4e553678d825f8c4f25bbd52c9545cff64eb',
  /** Anaesthesiology: the chapter list from two public listings that agree, pages not verified. */
  'morgan-mikhail-7e': '0df630797d3508d323baa2c193588599411d9aaadecc274638bb73a0a8d2d1d6',
};
