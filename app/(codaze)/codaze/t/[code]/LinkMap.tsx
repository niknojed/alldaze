'use client';

import { useEffect, useRef, useState } from 'react';

/**
 * The swap link's map (T45, Part D): Apple's MapKit JS, drawn only while the
 * person on the way shares where they are — their dot (orange, their
 * initial) moving to the swap's place (the pin), and the reader's own dot
 * while they share back. One position each, the latest; the page keeps
 * nothing.
 *
 * MapKit JS needs a token from the Apple developer account that owns Codaze,
 * restricted to this site's domain (CODAZE_MAPKIT_TOKEN in the site's
 * environment, read on the server in page.tsx). Without one, or if Apple's
 * script does not load, no map is drawn and the page reads as it does for a
 * swap that shares no location. The map is decorative to assistive tech: the
 * words under it say everything.
 */

export interface Point {
  lat: number;
  lng: number;
}

interface LinkMapProps {
  token: string;
  /** Where the swap is heading. */
  spot: Point;
  /** The person on the way; null at Here, where their dot sits on the pin. */
  them: Point | null;
  theirInitial: string;
  /** The reader, while they share where they are. */
  me: Point | null;
  myInitial: string;
  /** The map could not be drawn: the page shows its mark instead. */
  onFail: () => void;
}

const SCRIPT = 'https://cdn.apple-mapkit.com/mk/5.x.x/mapkit.js';

// The few parts of MapKit JS this page uses.
interface MKCoordinate {
  latitude: number;
  longitude: number;
}
interface MKAnnotation {
  coordinate: MKCoordinate;
}
interface MKMap {
  addAnnotation(a: MKAnnotation): void;
  removeAnnotation(a: MKAnnotation): void;
  showItems(items: MKAnnotation[], options?: { animate?: boolean; padding?: unknown; minimumSpan?: unknown }): void;
  destroy(): void;
}
interface MapKit {
  init(options: { authorizationCallback: (done: (token: string) => void) => void; language?: string }): void;
  Map: (new (el: HTMLElement, options: Record<string, unknown>) => MKMap) & { ColorSchemes: { Light: string } };
  Coordinate: new (lat: number, lng: number) => MKCoordinate;
  CoordinateSpan: new (latDelta: number, lngDelta: number) => unknown;
  Padding: new (top: number, right: number, bottom: number, left: number) => unknown;
  Annotation: new (coordinate: MKCoordinate, factory: () => HTMLElement, options?: Record<string, unknown>) => MKAnnotation;
  FeatureVisibility: { Hidden: string };
  addEventListener(type: string, listener: () => void): void;
}
declare global {
  interface Window {
    mapkit?: MapKit;
  }
}

let loading: Promise<MapKit> | null = null;
let started = false;

/** Apple's script, once per page; the token is handed over when MapKit asks for it. */
function loadMapKit(token: string): Promise<MapKit> {
  if (loading) return loading;
  loading = new Promise<MapKit>((resolve, reject) => {
    const ready = () => {
      const mk = window.mapkit;
      if (!mk) return reject(new Error('mapkit'));
      if (!started) {
        started = true;
        mk.addEventListener('error', () => reject(new Error('mapkit')));
        mk.init({ authorizationCallback: done => done(token), language: 'en' });
      }
      resolve(mk);
    };
    if (window.mapkit) return ready();
    const script = document.createElement('script');
    script.src = SCRIPT;
    script.crossOrigin = 'anonymous';
    script.async = true;
    script.onload = ready;
    script.onerror = () => reject(new Error('mapkit'));
    document.head.appendChild(script);
  });
  loading.catch(() => {
    loading = null;
  });
  return loading;
}

function disc(className: string, text: string): () => HTMLElement {
  return () => {
    const el = document.createElement('div');
    el.className = className;
    el.textContent = text;
    return el;
  };
}

function pin(): HTMLElement {
  const el = document.createElement('div');
  el.className = 'czt-pin';
  el.innerHTML =
    '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M3 10.5L12 3L21 10.5V20C21 20.55 20.55 21 20 21H15V14H9V21H4C3.45 21 3 20.55 3 20V10.5Z" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  return el;
}

export function LinkMap({ token, spot, them, theirInitial, me, myInitial, onFail }: LinkMapProps) {
  const el = useRef<HTMLDivElement>(null);
  const [mk, setMk] = useState<MapKit | null>(null);
  const map = useRef<MKMap | null>(null);
  const marks = useRef<{ spot: MKAnnotation | null; them: MKAnnotation | null; me: MKAnnotation | null }>({ spot: null, them: null, me: null });
  // A pan or a pinch stops the map following; nothing on this page brings it back but a reload, and it needs nothing more.
  const following = useRef(true);
  const fail = useRef(onFail);
  fail.current = onFail;

  useEffect(() => {
    let on = true;
    loadMapKit(token)
      .then(kit => on && setMk(kit))
      .catch(() => on && fail.current());
    return () => {
      on = false;
    };
  }, [token]);

  useEffect(() => {
    if (!mk || !el.current) return;
    const view = new mk.Map(el.current, {
      colorScheme: mk.Map.ColorSchemes.Light,
      showsCompass: mk.FeatureVisibility.Hidden,
      showsZoomControl: false,
      showsMapTypeControl: false,
      showsUserLocationControl: false,
      isRotationEnabled: false,
    });
    map.current = view;
    const node = el.current;
    const stop = () => {
      following.current = false;
    };
    node.addEventListener('pointerdown', stop);
    node.addEventListener('wheel', stop, { passive: true });
    const held = marks.current;
    return () => {
      node.removeEventListener('pointerdown', stop);
      node.removeEventListener('wheel', stop);
      held.spot = held.them = held.me = null;
      map.current = null;
      view.destroy();
    };
  }, [mk]);

  const theirAt = them ?? spot;
  useEffect(() => {
    const view = map.current;
    if (!mk || !view) return;
    const held = marks.current;
    // Each mark is centred on its place: MapKit anchors an element by its bottom edge, so it is moved down by half its height.
    const place = (key: 'spot' | 'them' | 'me', at: Point | null, factory: () => HTMLElement, half: number) => {
      const had = held[key];
      if (!at) {
        if (had) view.removeAnnotation(had);
        held[key] = null;
        return;
      }
      const coordinate = new mk.Coordinate(at.lat, at.lng);
      if (had) {
        had.coordinate = coordinate;
        return;
      }
      const made = new mk.Annotation(coordinate, factory, { anchorOffset: new DOMPoint(0, half), enabled: false, calloutEnabled: false });
      held[key] = made;
      view.addAnnotation(made);
    };
    place('spot', spot, pin, 18);
    place('them', theirAt, disc('czt-dot czt-dot-them', theirInitial), 13);
    place('me', me, disc('czt-dot czt-dot-me', myInitial), 13);
    if (following.current) {
      const items = [held.spot, held.them, held.me].filter((a): a is MKAnnotation => a != null);
      view.showItems(items, { animate: true, padding: new mk.Padding(72, 56, 72, 56), minimumSpan: new mk.CoordinateSpan(0.01, 0.01) });
    }
  }, [mk, spot.lat, spot.lng, theirAt.lat, theirAt.lng, me?.lat, me?.lng, theirInitial, myInitial]);

  return <div ref={el} className="czt-map" aria-hidden="true" />;
}
