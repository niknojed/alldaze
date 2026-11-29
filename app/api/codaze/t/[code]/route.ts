/**
 * The swap link's reader (T29, Part H): asks Codaze's `swap-link` function
 * what the page at /codaze/t/{code} may show, and passes the answer on. The
 * function decides everything — an unknown code, a stopped swap and one more
 * than an hour past its end all come back as { closed: true } — so this
 * route adds nothing and keeps nothing.
 *
 * The code is a bearer secret: it is never logged here, and the response is
 * never cached. Environment, as the waitlist route uses:
 *   CODAZE_SUPABASE_URL       https://<ref>.supabase.co
 *   CODAZE_SUPABASE_ANON_KEY  the project's anon (public) key
 *   CODAZE_LINK_SECRET        the same value as the function's SWAP_LINK_SECRET
 *
 * So a code cannot be guessed, the function counts wrong codes per reader.
 * Every reader reaches it through this route, so the route passes the
 * reader's address on, with the shared secret that makes the function
 * believe it. The address is not logged or kept here. Without the secret
 * the function counts this server as one reader — the page still works.
 */
const CODE = /^[23456789ABCDEFGHJKMNPQRSTVWXYZ]{8}$/;
const HEADERS = { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' };

export const dynamic = 'force-dynamic';

/** The reader's address as the host reports it. */
function readerAddress(req: Request): string | null {
  const real = req.headers.get('x-real-ip')?.trim();
  if (real) return real;
  return req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || null;
}

export async function GET(req: Request, { params }: { params: Promise<{ code: string }> }) {
  const { code: raw } = await params;
  const code = decodeURIComponent(raw).trim().toUpperCase();
  if (!CODE.test(code)) return new Response(JSON.stringify({ closed: true }), { status: 200, headers: HEADERS });

  const url = process.env.CODAZE_SUPABASE_URL?.replace(/\/+$/, '');
  const key = process.env.CODAZE_SUPABASE_ANON_KEY;
  if (!url || !key) {
    console.error('[codaze-link] CODAZE_SUPABASE_URL or CODAZE_SUPABASE_ANON_KEY is not set');
    return new Response(null, { status: 503, headers: HEADERS });
  }
  const headers: Record<string, string> = { apikey: key, Authorization: `Bearer ${key}` };
  const secret = process.env.CODAZE_LINK_SECRET;
  const reader = readerAddress(req);
  if (secret && reader) {
    headers['x-link-secret'] = secret;
    headers['x-reader-ip'] = reader;
  }
  try {
    const res = await fetch(`${url}/functions/v1/swap-link?code=${code}`, {
      headers,
      cache: 'no-store',
    });
    if (!res.ok) return new Response(null, { status: 502, headers: HEADERS });
    return new Response(await res.text(), { status: 200, headers: HEADERS });
  } catch {
    return new Response(null, { status: 502, headers: HEADERS });
  }
}
