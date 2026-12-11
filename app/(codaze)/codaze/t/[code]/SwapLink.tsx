'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { LinkMap, type Point } from './LinkMap';
import { LIVE_MS, shareOver, sharerFor, whoKey, type ShareOffer } from './share';

/**
 * What the page shows, read from our server through /api/codaze/t/{code}:
 * who is on the way and where to, which step the swap is at, and its times as
 * instants — the page writes them in the reader's own time zone.
 *
 * Since the Live Swap's map (T45, Part D): while the person on the way chose
 * to share their location, the answer carries their latest position and the
 * page draws it on a map. And a kid who got the text can share where they are
 * back — on a pickup, 13 or older, as our server decides — until they tap
 * Stop, leave the page, the swap ends, or two hours pass. The page keeps no
 * position: the latest one is drawn, sent on, and gone with the tab.
 */
type Reading =
  | { closed: true }
  | {
      closed: false;
      line: string;
      state: 'arriving' | 'on_the_way' | 'late' | 'here' | 'ended';
      arriveAt: string | null;
      startedAt: string;
      hereAt: string | null;
      endedAt: string | null;
      // From here on: sent since T45. A page served before the function was updated reads without them.
      title?: string;
      closing?: string | null;
      doing?: string | null;
      place?: string | null;
      late?: string | null;
      name?: string | null;
      map?: { lat: number; lng: number; destLat: number | null; destLng: number | null } | null;
      share?: ShareOffer | null;
    };

const ENDED_MS = 5 * 60_000;

/** "2:53 PM", in the reader's own time zone. */
const clockTime = (iso: string): string => new Intl.DateTimeFormat(undefined, { hour: 'numeric', minute: '2-digit' }).format(new Date(iso));

function Band({ progress, here = false }: { progress: number; here?: boolean }) {
  const width = 320;
  const at = 6 + (width - 12) * (here ? 1 : Math.min(1, Math.max(0, progress)));
  let wave = 'M0 8';
  if (here) wave += ` L${at.toFixed(2)} 8`;
  else {
    for (let x = 2; x < at; x += 2) wave += ` L${x} ${(8 + 2.5 * Math.sin((2 * Math.PI * x) / 14)).toFixed(2)}`;
    wave += ` L${at.toFixed(2)} 8`;
  }
  return (
    <svg className="czt-band" viewBox={`0 0 ${width} 16`} preserveAspectRatio="none" aria-hidden="true">
      <path d={`M${at.toFixed(2)} 8 L${width} 8`} stroke="#E5E5E5" strokeWidth="3" strokeLinecap="round" fill="none" vectorEffect="non-scaling-stroke" />
      <path d={wave} stroke="#1C1C1C" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" fill="none" vectorEffect="non-scaling-stroke" />
      <circle cx={at} cy="8" r="5" fill="#E99669" stroke="#FFFFFF" strokeWidth="2" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

/** The Held mark, with the other bracket still to come while they are on the way. */
function Mark({ whole }: { whole: boolean }) {
  return (
    <svg className="czt-mark" viewBox="0 0 120 120" width="120" height="120" fill="none" aria-hidden="true">
      <path d="M44 30H32V90H44" stroke="#1C1C1C" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
      <path
        d="M76 30H88V90H76"
        stroke={whole ? '#1C1C1C' : '#D3D3D3'}
        strokeWidth="7"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeDasharray={whole ? undefined : '2 14'}
      />
      <circle cx="60" cy="60" r="8" fill="#E99669" />
    </svg>
  );
}

type Sharing = { phase: 'off' } | { phase: 'who' } | { phase: 'on'; sharer: number; since: number } | { phase: 'denied' };

export function SwapLink({ code, mapToken }: { code: string; mapToken: string | null }) {
  const [reading, setReading] = useState<Reading | null>(null);
  const [now, setNow] = useState(() => Date.now());
  const [visible, setVisible] = useState(true);
  const [mapFailed, setMapFailed] = useState(false);
  // Where the swap is heading, kept for as long as the page is open so the pin stays at Here.
  const [spot, setSpot] = useState<Point | null>(null);

  useEffect(() => {
    const seen = () => setVisible(document.visibilityState === 'visible');
    seen();
    document.addEventListener('visibilitychange', seen);
    return () => document.removeEventListener('visibilitychange', seen);
  }, []);

  const ended = reading != null && !reading.closed && reading.state === 'ended';
  const closed = reading?.closed === true;
  useEffect(() => {
    // Read every five seconds while the page is in view; not at all while it is hidden.
    if (closed || !visible) return;
    let live = true;
    const read = async () => {
      try {
        const res = await fetch(`/api/codaze/t/${code}`, { cache: 'no-store' });
        // A failed read keeps what is on the page: only our server says a link has closed.
        if (!res.ok) return;
        const next = (await res.json()) as Reading;
        if (!live) return;
        setReading(next);
        setNow(Date.now());
        if (!next.closed && next.map && next.map.destLat != null && next.map.destLng != null) {
          const { destLat, destLng } = next.map;
          setSpot(before => (before && before.lat === destLat && before.lng === destLng ? before : { lat: destLat, lng: destLng }));
        }
      } catch {
        // Offline: the page keeps what it has and tries again.
      }
    };
    void read();
    const timer = setInterval(read, ended ? ENDED_MS : LIVE_MS);
    return () => {
      live = false;
      clearInterval(timer);
    };
  }, [code, ended, closed, visible]);

  // ─── Sharing back ───────────────────────────────────────────────────────
  const offer = reading != null && !reading.closed && reading.state !== 'ended' ? reading.share ?? null : null;
  const offered = offer != null && offer.names.length > 0;
  const [sharing, setSharing] = useState<Sharing>({ phase: 'off' });
  const [me, setMe] = useState<Point | null>(null);
  const latest = useRef<{ lat: number; lng: number; accuracy: number | null } | null>(null);
  const [remembered, setRemembered] = useState<number | null>(null);
  useEffect(() => {
    let on = true;
    void whoKey(code)
      .then(key => {
        const raw = window.localStorage.getItem(key);
        const n = raw == null ? NaN : Number(raw);
        if (on && Number.isInteger(n)) setRemembered(n);
      })
      .catch(() => {});
    return () => {
      on = false;
    };
  }, [code]);

  const post = useCallback(
    (body: Record<string, unknown>, leaving = false) =>
      fetch(`/api/codaze/t/${code}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), cache: 'no-store', keepalive: leaving }),
    [code],
  );

  const begin = (sharer: number) => {
    if (!('geolocation' in navigator)) return setSharing({ phase: 'denied' });
    setSharing({ phase: 'on', sharer, since: Date.now() });
  };
  const askToShare = () => {
    const sharer = sharerFor(offer, remembered);
    if (sharer == null) setSharing({ phase: 'who' });
    else begin(sharer);
  };
  const answerWho = (sharer: number) => {
    setRemembered(sharer);
    void whoKey(code)
      .then(key => window.localStorage.setItem(key, String(sharer)))
      .catch(() => {});
    begin(sharer);
  };
  const stopSharing = useCallback(() => {
    setSharing(before => {
      if (before.phase === 'on') void post({ sharer: before.sharer, stop: true }).catch(() => {});
      return { phase: 'off' };
    });
    latest.current = null;
    setMe(null);
  }, [post]);

  const on = sharing.phase === 'on';
  const sharer = sharing.phase === 'on' ? sharing.sharer : null;
  const since = sharing.phase === 'on' ? sharing.since : null;
  // The swap ended, or nobody may share any more: sharing is over.
  useEffect(() => {
    if (on && !offered && reading != null) stopSharing();
  }, [on, offered, reading, stopSharing]);

  // While sharing and in view: the browser's position, low accuracy, sent every five seconds. Out of view it
  // stops being read and our server is told to drop it; back in view it goes on until Stop.
  useEffect(() => {
    if (!on || sharer == null || since == null || !visible) return;
    let live = true;
    const watch = navigator.geolocation.watchPosition(
      position => {
        if (!live) return;
        const { latitude, longitude, accuracy } = position.coords;
        latest.current = { lat: latitude, lng: longitude, accuracy: Number.isFinite(accuracy) ? accuracy : null };
        setMe(before => (before && before.lat === latitude && before.lng === longitude ? before : { lat: latitude, lng: longitude }));
      },
      error => {
        if (live && error.code === error.PERMISSION_DENIED) {
          setSharing({ phase: 'denied' });
          setMe(null);
        }
      },
      { enableHighAccuracy: false, maximumAge: 10_000 },
    );
    const send = async () => {
      if (shareOver(since, Date.now())) return stopSharing();
      const at = latest.current;
      if (!at) return;
      try {
        const res = await post({ sharer, ...at });
        if (!res.ok) return;
        const { ok } = (await res.json()) as { ok?: boolean };
        // Our server says no: the swap ended, or this is not a link that can share.
        if (live && ok === false) stopSharing();
      } catch {
        // Offline: the next one goes.
      }
    };
    const timer = setInterval(send, LIVE_MS);
    const first = setTimeout(send, 1200);
    return () => {
      live = false;
      navigator.geolocation.clearWatch(watch);
      clearInterval(timer);
      clearTimeout(first);
      // The page was left or hidden, not stopped: our server drops the position, so no dot is left standing.
      void post({ sharer, stop: true }, true).catch(() => {});
    };
  }, [on, sharer, since, visible, post, stopSharing]);

  if (reading == null) return <p className="czt-wait" aria-live="polite" />;
  if (reading.closed) return <p className="czt-closed czt-pad">This link has closed.</p>;

  const title = reading.title ?? reading.line;
  if (reading.state === 'ended') {
    const time = reading.endedAt ? clockTime(reading.endedAt) : '';
    return (
      <div className="czt-end">
        <h1 className="czt-end-title">{(reading.title ?? reading.line).replace('{time}', time)}</h1>
        <p className="czt-closed">{reading.closing ? reading.closing.replace('{time}', time) : 'This link has closed.'}</p>
      </div>
    );
  }

  const here = reading.state === 'here';
  const name = reading.name ?? null;
  const place = reading.place ?? null;
  const arriving = reading.state === 'arriving' && reading.arriveAt != null;
  const them = !here && reading.map ? { lat: reading.map.lat, lng: reading.map.lng } : null;
  // The map only while there is something of theirs to draw on it: where they are, or — at Here — that they are at the pin.
  const drawMap = mapToken != null && !mapFailed && spot != null && (them != null || here);

  let time: string;
  let under: string | null;
  let progress: number | null = null;
  if (here) {
    time = clockTime(reading.hereAt ?? reading.startedAt);
    under = place;
    progress = 1;
  } else if (arriving && reading.arriveAt) {
    const arrive = new Date(reading.arriveAt).getTime();
    const started = new Date(reading.startedAt).getTime();
    const minutes = Math.max(1, Math.round((arrive - now) / 60000));
    time = clockTime(reading.arriveAt);
    under = place ? `${minutes} min · ${place}` : `${minutes} min`;
    progress = arrive > started ? (now - started) / (arrive - started) : 1;
  } else {
    time = clockTime(reading.startedAt);
    under = place ? `Left · ${place}` : 'Left';
  }
  // A page still served by the function from before T45 has no late line of its own.
  const late = reading.late ?? (reading.state === 'late' ? 'Running late' : null);
  const myName = sharer != null && offer ? offer.names[sharer] ?? '' : '';

  return (
    <div className="czt-live">
      <div className="czt-top">
        {drawMap && spot ? (
          <LinkMap
            token={mapToken}
            spot={spot}
            them={them}
            theirInitial={(name ?? '').charAt(0).toUpperCase()}
            me={on ? me : null}
            myInitial={myName.charAt(0).toUpperCase()}
            onFail={() => setMapFailed(true)}
          />
        ) : (
          <Mark whole={here} />
        )}
      </div>
      <div className="czt-card">
        <div aria-live="polite">
          <p className="czt-brand">Codaze</p>
          <h1 className="czt-title">
            <span className="czt-live-dot" aria-hidden="true" />
            {title}
          </h1>
          <p className="czt-time">{time}</p>
          {under && <p className="czt-under">{under}</p>}
          {late && <p className="czt-late">{late}</p>}
          {progress != null && <Band progress={progress} here={here} />}
          {reading.doing && !offered && <p className="czt-doing">{reading.doing}</p>}
        </div>

        {offered && offer && sharing.phase === 'off' && (
          <button type="button" className="czt-share" onClick={askToShare}>
            {name ? `Share my location with ${name}` : 'Share my location'}
          </button>
        )}
        {offered && offer && sharing.phase === 'who' && (
          <div className="czt-who" role="group" aria-labelledby="czt-who-q">
            <p id="czt-who-q" className="czt-who-q">
              Who’s sharing?
            </p>
            {offer.names.map((kid, index) => (
              <button key={`${kid}-${index}`} type="button" className="czt-share" onClick={() => answerWho(index)}>
                {kid}
              </button>
            ))}
          </div>
        )}
        {offered && sharing.phase === 'on' && (
          <div className="czt-sharing">
            <p className="czt-sharing-line" role="status">
              {name ? `Sharing with ${name}` : 'Sharing'}
            </p>
            <button type="button" className="czt-stop" onClick={stopSharing}>
              Stop
            </button>
          </div>
        )}
        {offered && sharing.phase === 'denied' && (
          <p className="czt-denied" role="status">
            Location is off for this page in your browser.
          </p>
        )}
      </div>
    </div>
  );
}
