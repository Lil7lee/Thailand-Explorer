import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';

export type SheetSnap = 'peek' | 'half' | 'full';
const ORDER: SheetSnap[] = ['peek', 'half', 'full'];
const PEEK = 112;

interface Props {
  snap: SheetSnap;
  onSnap: (s: SheetSnap) => void;
  children: ReactNode;
}

/**
 * Bottom Sheet für die Handy-Ansicht (wie in Karten-Apps): drei Stufen,
 * am Griff ziehen oder antippen. Die sichtbare Höhe wird als CSS-Variable
 * --sheet-h veröffentlicht, damit Karte, Legende und Kamera darauf reagieren.
 */
export default function MobileSheet({ snap, onSnap, children }: Props) {
  const sheetRef = useRef<HTMLDivElement>(null);
  const [parentH, setParentH] = useState(() => (typeof window !== 'undefined' ? window.innerHeight - 56 : 700));

  // Höhe des verfügbaren Bereichs beobachten
  useEffect(() => {
    const parent = sheetRef.current?.parentElement;
    if (!parent) return;
    const ro = new ResizeObserver(() => setParentH(parent.clientHeight));
    ro.observe(parent);
    return () => ro.disconnect();
  }, []);

  const heights: Record<SheetSnap, number> = {
    peek: PEEK,
    half: Math.max(280, Math.round(parentH * 0.5)),
    full: Math.max(320, parentH - 48),
  };

  const publish = (h: number) => {
    const root = document.documentElement;
    root.style.setProperty('--sheet-h', `${h}px`);
    // Ganz hochgezogen: Karten-Overlays (Legende, Copyright) ausblenden
    root.dataset.sheet = h > parentH * 0.7 ? 'full' : 'open';
  };

  // Layout-Effekt: läuft vor den Kamera-Effekten der Karte, damit diese die Zielhöhe kennt
  useLayoutEffect(() => {
    const el = sheetRef.current;
    if (!el) return;
    el.style.transition = 'height .32s cubic-bezier(.2,.8,.2,1)';
    el.style.height = `${heights[snap]}px`;
    publish(heights[snap]);
  });

  useEffect(() => () => {
    document.documentElement.style.removeProperty('--sheet-h');
    delete document.documentElement.dataset.sheet;
  }, []);

  /* ----- Ziehen am Griff ----- */
  const drag = useRef<{ startY: number; startH: number; lastY: number; lastT: number; v: number; moved: boolean } | null>(null);

  const onPointerDown = (e: React.PointerEvent) => {
    const el = sheetRef.current!;
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
    drag.current = { startY: e.clientY, startH: el.getBoundingClientRect().height, lastY: e.clientY, lastT: performance.now(), v: 0, moved: false };
    el.style.transition = 'none';
  };

  const onPointerMove = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d) return;
    const now = performance.now();
    d.v = (e.clientY - d.lastY) / Math.max(1, now - d.lastT); // px/ms, positiv = nach unten
    d.lastY = e.clientY;
    d.lastT = now;
    if (Math.abs(e.clientY - d.startY) > 4) d.moved = true;
    const h = Math.min(heights.full, Math.max(PEEK - 20, d.startH - (e.clientY - d.startY)));
    sheetRef.current!.style.height = `${h}px`;
    publish(h);
  };

  const onPointerUp = () => {
    const d = drag.current;
    drag.current = null;
    if (!d) return;
    const el = sheetRef.current!;
    el.style.transition = 'height .32s cubic-bezier(.2,.8,.2,1)';
    const idx = ORDER.indexOf(snap);
    let next: SheetSnap;
    if (!d.moved) {
      // Antippen: eine Stufe höher, von ganz oben zurück auf halb
      next = snap === 'full' ? 'half' : ORDER[idx + 1];
    } else if (Math.abs(d.v) > 0.5) {
      // Schneller Wisch: eine Stufe in Wischrichtung
      next = ORDER[Math.max(0, Math.min(2, idx + (d.v < 0 ? 1 : -1)))];
    } else {
      // Langsam gezogen: nächstgelegene Stufe
      const h = el.getBoundingClientRect().height;
      next = ORDER.reduce((best, s) => (Math.abs(heights[s] - h) < Math.abs(heights[best] - h) ? s : best), snap);
    }
    el.style.height = `${heights[next]}px`;
    publish(heights[next]);
    if (next !== snap) onSnap(next);
  };

  return (
    <div
      ref={sheetRef}
      data-map-overlay="sheet"
      className="absolute inset-x-0 bottom-0 z-[700] flex flex-col overflow-hidden rounded-t-3xl bg-white shadow-[0_-10px_30px_-10px_rgba(15,23,42,0.3)]"
      style={{ height: heights[snap] }}
    >
      <div
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        className="flex h-6 shrink-0 cursor-grab touch-none items-center justify-center active:cursor-grabbing"
        role="button"
        aria-label="Panel vergrößern oder verkleinern"
      >
        <span className="h-1.5 w-10 rounded-full bg-slate-300" />
      </div>
      <div className="relative min-h-0 flex-1">{children}</div>
    </div>
  );
}
