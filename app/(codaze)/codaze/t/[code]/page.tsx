import type { Metadata } from 'next';
import { SwapLink } from './SwapLink';
import './t.css';

/**
 * The page a swap's text links to: alldaze.studio/codaze/t/{code}. It is read
 * by people with no account — a kid, or a parent who is not on Codaze — who
 * were texted the link from the other parent's own Messages.
 *
 * Plain, light, Codaze type, no app chrome and no map. One link serves
 * everyone in the thread, so the sentence names the place and never the
 * reader. The page refreshes itself while the swap is live; a code that never
 * existed, a swap that was stopped and one more than an hour past its end all
 * read only "This link has closed."
 *
 * The code is a bearer secret: no referrer leaves the page, it is never
 * indexed, and nothing here logs it. The universal-link file lists only
 * /codaze/i/*, so this path always opens in the browser.
 */
export const metadata: Metadata = {
  title: 'On the way',
  description: 'A swap in progress.',
  robots: { index: false, follow: false },
  referrer: 'no-referrer',
};

const CODE = /^[23456789ABCDEFGHJKMNPQRSTVWXYZ]{8}$/;

export default async function SwapLinkPage({ params }: { params: Promise<{ code: string }> }) {
  const { code: raw } = await params;
  const code = decodeURIComponent(raw).trim().toUpperCase();
  return <main className="czt">{CODE.test(code) ? <SwapLink code={code} /> : <p className="czt-closed">This link has closed.</p>}</main>;
}
