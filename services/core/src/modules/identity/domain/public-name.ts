/**
 * How Rx names a doctor in public, such as a note's trust line: the name they asked to be called, then the
 * credentials an admin recorded ("A. Rao, MD"). Null until they have a name: nobody is named by phone or id.
 */
export function publicNameOf(displayName: string | null, credentials: string | null): string | null {
  if (!displayName) return null;
  return credentials ? `${displayName}, ${credentials}` : displayName;
}
