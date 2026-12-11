/**
 * Sharing back from the swap link's page, as rules (T45, Part D). Pure: the
 * page calls these and nothing here touches the browser.
 *
 * A kid who got the swap's text can share where they are with the person
 * coming for them. Our server decides who may (a pickup, a kid of 13 or
 * older, a swap still going) and sends their first names; the page only
 * decides how to ask.
 */

/** What our server says about sharing back; null when nobody may. */
export interface ShareOffer {
  /** First names of the kids who may share, in the order our server counts them. */
  names: string[];
  /** The text went to more than one person, so the page cannot know who is holding the phone. */
  ask: boolean;
}

/** Sharing stops by itself after two hours, as the swap's own sharing does. */
export const SHARE_LIMIT_MS = 2 * 60 * 60 * 1000;
/** How often a position is sent, and the page read, while the page is in view. */
export const LIVE_MS = 5_000;

/**
 * Who is sharing, as an index into `names`: the answer already given in this browser for this link, the only
 * person the text went to, or null — "Who's sharing?" has to be asked. Only kids are ever offered.
 */
export function sharerFor(offer: ShareOffer | null, remembered: number | null): number | null {
  if (!offer || offer.names.length === 0) return null;
  if (remembered != null && Number.isInteger(remembered) && remembered >= 0 && remembered < offer.names.length) return remembered;
  return offer.ask ? null : 0;
}

/** Sharing has run its two hours. */
export const shareOver = (since: number, now: number): boolean => now - since >= SHARE_LIMIT_MS;

/** A storage key for "who is sharing" that does not hold the link's code itself: the code is a bearer secret. */
export async function whoKey(code: string): Promise<string> {
  const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`czt-who:${code}`));
  return `czt-who:${Array.from(new Uint8Array(bytes).slice(0, 12), b => b.toString(16).padStart(2, '0')).join('')}`;
}
