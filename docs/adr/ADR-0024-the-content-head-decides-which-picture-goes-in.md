# ADR-0024 — The content head decides which picture goes in; the library records, it does not refuse

- **Status:** Accepted (Benson, 14 Dec 2026, 09:55 IST, in his own words: "its about tweaking the tool for the content
  head to use it whenever the content head wants it, its the content head who decides what image can go in, why should
  coder block it?")
- **Date:** 2026-12-14
- **Deciders:** Benson (product owner); claude (server stream)
- **Related:** ADR-0008 §3 and §4 (licensing, the media library), ADR-0010 (generated pictures), ADR-0011
  (non-commercial and no-derivatives licences), the image register (the legal team's list of every picture)

## Context

ADR-0008 §3 made the licence list closed and the import by url limited to a short list of hosts. In practice the
admin connector's `import_image` turned away pictures the content seat had already chosen: a CC BY 2.0 echo still from
Wikimedia Commons (2.0 is not on the list), and five CC BY 4.0 Cureus figures whose only reachable copy is on a host
that was not listed. The content seat worked around it by recording such pictures as `agreement` / `LEGAL-PENDING`
and listing them in the image register as "needs clearance". Benson's rule (13 Dec 2026): the content seat takes the
best picture for each place from any medical source; the legal team clears each one in the register before its note
is signed off.

A host list and a closed licence list are code deciding a content question. They also did not protect what they
looked like they protected: the licence was whatever the importer typed.

## Decision

1. **The content head decides which picture or video goes in.** Import never refuses on licence or on where the file
   is hosted.
2. **Any stated licence is accepted and recorded.** On the admin connector, `source.licence` is the licence as the
   source states it, in words (at most 120 characters).
   - One that names a licence on our list exactly ("CC BY-SA 4.0", "Creative Commons Attribution 4.0 International",
     `cc-by-4.0`) is recorded by that name (`knownLicence`, `packages/contracts/src/media-licence.ts`).
   - Any other ("CC BY 2.0", "All rights reserved", "not stated") is recorded as licence `agreement`, agreement
     `LEGAL-PENDING`, with the source's words kept in the new optional field `source.stated`. This is the register's
     "needs clearance". The words are never guessed into a list licence: an older version or an added condition is
     "any other".
   - `agreement` with its reference is recorded as given; without one it is `LEGAL-PENDING`.
   - The list (`MEDIA_LICENCES`) stays what it was: the names the library knows. It is no longer a gate. Whether
     more names join it (CC BY 2.0, 2.5) is the legal team's call, not made here.
3. **A picture is fetched from any public https address.** The host list is gone. What remains is a guard for our own
   network, which is security and not a content rule: the address is https on the standard port, has a name (not a
   network address) and no credentials; every redirect is checked the same way (three at most); and the connection is
   made only to public internet addresses, checked on the very addresses the socket connects to, so a name cannot lead
   to this server, Railway's private network or a metadata address (`adapters/web/public-address.ts`,
   `remote-files.adapter.ts`). If any address of a name is not public the name is refused. One deadline of 20 s
   covers the whole fetch, redirects and body together.
4. **The size and format checks stay** (ADR-0008 §5): JPEG, PNG or WebP, long side at least 640 px, at most 8 MB and
   50 megapixels. So do the rules that keep a record whole, none of which turns a picture away for its licence: a
   redraw says what it was redrawn from, a no-derivatives picture (of any version, by its stated words too) is not
   redrawn, a generated picture is credited "Simulated", and a YouTube video is recorded as YouTube's embed whatever
   licence its page states (it plays in YouTube's player under YouTube's terms; the stated words are kept in
   `stated`). These rules live in contracts (`pictureSourceProblem`), so the connector says them at the preview.
5. **A hosted video's origin is the content head's to state.** The rule that a video on Stream or Vimeo must be `own`,
   `commissioned` or `partner` is removed.
6. **Clearance is the legal team's, in the register.** `list_media` shows such an entry as `<stated> (needs
   clearance)` and its data carries `needsClearance`. The audit row of an import records the agreement reference and
   the stated words. Publishing a note stays with Benson, and the register says what is cleared. Sign-off gains one
   comparison: a note's block must name the same agreement as its library entry, so a picture held as `LEGAL-PENDING`
   cannot be credited in a note under a cleared reference.

## Consequences

- The content seat no longer needs a code change to bring in a picture. The five Cureus figures and the CC BY 2.0
  still import as they are stated.
- Nothing in code stops a note whose picture still "needs clearance" from being signed off. That check is a person's
  (the register) today; on staging everything is a demo (D-44). Before production, either the register is checked at
  sign-off by hand or sign-off shows a count of pictures waiting for clearance (a later row).
- `LEGAL-PENDING` is not yet changeable in place: a media id keeps its source for good. When the legal team clears a
  picture, the register records it; a route to record the clearance on the entry itself is a later row.
- A note's image block carries the same recorded `source` as the library entry (`agreement`, `LEGAL-PENDING`,
  `stated`); `stated` is an optional field, so older app builds, which strip unknown keys, are not affected.
- The server now makes outbound requests to addresses an admin names. Only admins with `content.write` can ask, the
  answer is only ever decoded as a picture (never returned as text), and the guard in point 3 keeps the request off
  our own network.

## Alternatives considered

- **Add each new host and licence as it comes up** (what PR 132 did for one host): every new source waits for a
  developer. Rejected by Benson's direction.
- **Free-text licence on the note's schema itself** (drop the list): the reader, sign-off and the validator all read
  `licence` as one of a known set; `stated` beside `agreement` keeps them unchanged.
- **Send every picture as bytes through the connector:** a model cannot pass megabytes of base64 reliably; the url is
  the practical way in.
- **Keep a host list as the network guard:** it guards by name, not by where the name leads, and it is the block
  Benson asked to remove.
