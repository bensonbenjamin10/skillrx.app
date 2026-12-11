/**
 * How Rx names a doctor in public, such as a note's trust line: the name they asked to be called, then the
 * credentials an admin recorded ("A. Rao, MD"). Null until they have a name: nobody is named by phone or id.
 */
export function publicNameOf(displayName: string | null, credentials: string | null): string | null {
  if (!displayName) return null;
  return credentials ? `${displayName}, ${credentials}` : displayName;
}

/** The first word of a display name after a leading "Dr", "Dr." or "Doctor"; null when nothing is left. */
export function firstNameOf(displayName: string | null): string | null {
  const words = (displayName ?? '').trim().replace(/^(?:doctor|dr)(?:\.\s*|\s+|$)/i, '').split(/\s+/);
  return words[0] || null;
}
