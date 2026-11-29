'use client';

import { useEffect, useState } from 'react';

/**
 * What the page shows, read from our server through /api/codaze/t/{code}:
 * one sentence, which step the swap is at, and its times as instants — the
 * page writes them in the reader's own time zone. Nothing about where anyone
 * is ever reaches this page.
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
    };

const LIVE_MS = 20_000;
const ENDED_MS = 5 * 60_000;

/** "2:58" — the hour and the minute, in the reader's own time zone. */
function clock(iso: string): string {
  const parts = new Intl.DateTimeFormat(undefined, { hour: 'numeric', minute: '2-digit' }).formatToParts(new Date(iso));
  return parts
    .filter(p => p.type === 'hour' || p.type === 'minute' || (p.type === 'literal' && p.value.trim() === ':'))
    .map(p => p.value.trim())
    .join('');
}

/** "2:53 PM" — a time that stands as a record. */
const recordTime = (iso: string): string => new Intl.DateTimeFormat(undefined, { hour: 'numeric', minute: '2-digit' }).format(new Date(iso));

function Band({ progress }: { progress: number }) {
  const width = 320;
  const at = 6 + (width - 12) * Math.min(1, Math.max(0, progress));
  let wave = 'M0 8';
  for (let x = 2; x < at; x += 2) wave += ` L${x} ${(8 + 2.5 * Math.sin((2 * Math.PI * x) / 14)).toFixed(2)}`;
  wave += ` L${at.toFixed(2)} 8`;
  return (
    <svg className="czt-band" viewBox={`0 0 ${width} 16`} preserveAspectRatio="none" aria-hidden="true">
      <path d={`M${at.toFixed(2)} 8 L${width} 8`} stroke="#E5E5E5" strokeWidth="3" strokeLinecap="round" fill="none" vectorEffect="non-scaling-stroke" />
      <path d={wave} stroke="#1C1C1C" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" fill="none" vectorEffect="non-scaling-stroke" />
      <circle cx={at} cy="8" r="5" fill="#E99669" stroke="#FFFFFF" strokeWidth="2" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

export function SwapLink({ code }: { code: string }) {
  const [reading, setReading] = useState<Reading | null>(null);
  const [now, setNow] = useState(() => Date.now());

  const ended = reading != null && !reading.closed && reading.state === 'ended';
  const closed = reading?.closed === true;
  useEffect(() => {
    if (closed) return;
    let live = true;
    const read = async () => {
      try {
        const res = await fetch(`/api/codaze/t/${code}`, { cache: 'no-store' });
        // A failed read keeps what is on the page: only our server says a link has closed.
        if (!res.ok) return;
        const next = (await res.json()) as Reading;
        if (live) {
          setReading(next);
          setNow(Date.now());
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
  }, [code, ended, closed]);

  if (reading == null) return <p className="czt-wait" aria-live="polite" />;
  if (reading.closed) return <p className="czt-closed">This link has closed.</p>;

  if (reading.state === 'ended') {
    return (
      <>
        <h1 className="czt-line">{reading.line.replace('{time}', reading.endedAt ? recordTime(reading.endedAt) : '')}</h1>
        <p className="czt-closed">This link has closed.</p>
      </>
    );
  }
  if (reading.state === 'here') {
    return (
      <div aria-live="polite">
        <h1 className="czt-line">{reading.line}</h1>
        <p className="czt-label">Here</p>
        {reading.hereAt && <p className="czt-time">{clock(reading.hereAt)}</p>}
      </div>
    );
  }
  if (reading.state === 'arriving' && reading.arriveAt) {
    const arrive = new Date(reading.arriveAt).getTime();
    const started = new Date(reading.startedAt).getTime();
    const minutes = Math.max(1, Math.round((arrive - now) / 60000));
    const progress = arrive > started ? (now - started) / (arrive - started) : 1;
    return (
      <div aria-live="polite">
        <h1 className="czt-line">{reading.line}</h1>
        <p className="czt-label">Arriving</p>
        <p className="czt-time">{clock(reading.arriveAt)}</p>
        <p className="czt-under">{minutes} min</p>
        <Band progress={progress} />
      </div>
    );
  }
  return (
    <div aria-live="polite">
      <h1 className="czt-line">{reading.line}</h1>
      <p className="czt-under">{reading.state === 'late' ? 'Running late' : 'On the way'}</p>
    </div>
  );
}
