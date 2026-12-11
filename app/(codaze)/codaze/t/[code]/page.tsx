import type { Metadata } from 'next';
import { SwapLink } from './SwapLink';
import './t.css';

/**
 * The page a swap's text links to: alldaze.studio/codaze/t/{code}. It is read
 * by people with no account — a kid, or a parent who is not on Codaze — who
 * were texted the link from the other parent's own Messages.
 *
 * Plain, light, Codaze type, no app chrome. One link serves everyone in the
 * thread, so the page names the place and never the reader. It refreshes
 * itself while the swap is live; a code that never existed, a swap that was
 * stopped and one more than an hour past its end all read only "This link
 * has closed."
 *
 * Since the Live Swap's map (T45, Part D) the page draws a map while the
 * person on the way shares where they are, and a kid who got the text can
 * share back (SwapLink). The map is Apple's MapKit JS, which needs a token
 * from the Apple developer account that owns Codaze, restricted to this
 * site's domain: CODAZE_MAPKIT_TOKEN in the site's environment. It is read
 * here, on the server, per request, and handed to the page — a MapKit JS
 * token is made to be sent to the browser, and the domain restriction is
 * what keeps it from working anywhere else. Without it the page has no map
 * and reads as it does for a swap that shares no location.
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
  const mapToken = process.env.CODAZE_MAPKIT_TOKEN?.trim() || null;
  return (
    <main className="czt">
      {CODE.test(code) ? <SwapLink code={code} mapToken={mapToken} /> : <p className="czt-closed czt-pad">This link has closed.</p>}
    </main>
  );
}
