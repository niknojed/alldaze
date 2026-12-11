/**
 * The swap link's reader (T29, Part H): asks Codaze's `swap-link` function
 * what the page at /codaze/t/{code} may show, and passes the answer on. The
 * function decides everything — an unknown code, a stopped swap and one more
 * than an hour past its end all come back as { closed: true } — so this
 * route adds nothing and keeps nothing.
 *
 * Since the Live Swap's map (T45, Part D) the page can also send: a kid who
 * got the text may share where they are with the person coming for them, and
 * stop. POST passes that on to the same function — the position is not
 * logged, kept or echoed here, and the function alone decides whether it is
 * taken (a pickup, a kid of 13 or older, a swap still going).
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

/** Where the function is and what to send with every call; null when the environment is not set. */
function upstream(req: Request): { url: string; headers: Record<string, string> } | null {
  const url = process.env.CODAZE_SUPABASE_URL?.replace(/\/+$/, '');
  const key = process.env.CODAZE_SUPABASE_ANON_KEY;
  if (!url || !key) {
    console.error('[codaze-link] CODAZE_SUPABASE_URL or CODAZE_SUPABASE_ANON_KEY is not set');
    return null;
  }
  const headers: Record<string, string> = { apikey: key, Authorization: `Bearer ${key}` };
  const secret = process.env.CODAZE_LINK_SECRET;
  const reader = readerAddress(req);
  if (secret && reader) {
    headers['x-link-secret'] = secret;
    headers['x-reader-ip'] = reader;
  }
  return { url: `${url}/functions/v1/swap-link`, headers };
}

export async function GET(req: Request, { params }: { params: Promise<{ code: string }> }) {
  const { code: raw } = await params;
  const code = decodeURIComponent(raw).trim().toUpperCase();
  if (!CODE.test(code)) return new Response(JSON.stringify({ closed: true }), { status: 200, headers: HEADERS });

  const to = upstream(req);
  if (!to) return new Response(null, { status: 503, headers: HEADERS });
  try {
    const res = await fetch(`${to.url}?code=${code}`, {
      headers: to.headers,
      cache: 'no-store',
    });
    if (!res.ok) return new Response(null, { status: 502, headers: HEADERS });
    return new Response(await res.text(), { status: 200, headers: HEADERS });
  } catch {
    return new Response(null, { status: 502, headers: HEADERS });
  }
}

const finite = (value: unknown): value is number => typeof value === 'number' && Number.isFinite(value);

/**
 * A kid shares where they are, or stops: { sharer, lat, lng, accuracy } or { sharer, stop: true }. Only those
 * fields go on, with the code from the path. The answer is { ok } — whether to go on sharing — and nothing else.
 */
export async function POST(req: Request, { params }: { params: Promise<{ code: string }> }) {
  const { code: raw } = await params;
  const code = decodeURIComponent(raw).trim().toUpperCase();
  const refused = () => new Response(JSON.stringify({ ok: false }), { status: 200, headers: HEADERS });
  if (!CODE.test(code)) return refused();
  let body: Record<string, unknown>;
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return refused();
  }
  const sharer = body.sharer;
  if (!finite(sharer) || !Number.isInteger(sharer) || sharer < 0 || sharer > 20) return refused();
  let send: Record<string, unknown>;
  if (body.stop === true) {
    send = { code, sharer, stop: true };
  } else {
    if (!finite(body.lat) || !finite(body.lng) || Math.abs(body.lat) > 90 || Math.abs(body.lng) > 180) return refused();
    send = { code, sharer, lat: body.lat, lng: body.lng, accuracy: finite(body.accuracy) && body.accuracy >= 0 ? body.accuracy : null };
  }

  const to = upstream(req);
  if (!to) return new Response(null, { status: 503, headers: HEADERS });
  try {
    const res = await fetch(to.url, {
      method: 'POST',
      headers: { ...to.headers, 'Content-Type': 'application/json' },
      body: JSON.stringify(send),
      cache: 'no-store',
    });
    if (!res.ok) return new Response(null, { status: 502, headers: HEADERS });
    return new Response(await res.text(), { status: 200, headers: HEADERS });
  } catch {
    return new Response(null, { status: 502, headers: HEADERS });
  }
}
