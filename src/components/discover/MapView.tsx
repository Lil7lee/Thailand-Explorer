import { useEffect, useMemo, useRef, useState } from 'react';
import maplibregl, { type GeoJSONSource, type LngLatBoundsLike, type StyleSpecification } from 'maplibre-gl';
import {
  DEST_BY_ID, MONTHS_LONG, REGION_COLOR, REGION_LABEL, SEASON_COLOR, SEASON_LABEL, SUBSPOT_META,
} from '../../data/destinations';
import { matchesFilters, type Filters } from '../../filters';
import { useTrip } from '../../context/TripContext';
import type { Destination, Region, Season } from '../../types';

interface Props {
  destinations: Destination[];
  filters: Filters;
  selected: Destination | null;
  onSelect: (id: string | null) => void;
  activeSpot: number | null;
  onSpot: (i: number | null) => void;
  showRoute: boolean;
}

/* ---------- Kartenstil ---------- */

/** Heller Vektorstil ohne API-Key (OpenFreeMap, OpenMapTiles-Schema) */
const PRIMARY_STYLE = 'https://tiles.openfreemap.org/styles/positron';

/** Ausweichstil, falls OpenFreeMap nicht erreichbar ist */
const FALLBACK_STYLE: StyleSpecification = {
  version: 8,
  sources: {
    base: {
      type: 'raster',
      tiles: ['https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}'],
      tileSize: 256,
      maxzoom: 16,
      attribution: 'Tiles &copy; Esri',
    },
    labels: {
      type: 'raster',
      tiles: ['https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Reference/MapServer/tile/{z}/{y}/{x}'],
      tileSize: 256,
      maxzoom: 16,
    },
  },
  layers: [
    { id: 'base', type: 'raster', source: 'base' },
    { id: 'labels', type: 'raster', source: 'labels' },
  ],
};

/** Ortsnamen bevorzugt auf Deutsch/Englisch statt in Thai-Schrift */
const LATIN_NAME = ['coalesce', ['get', 'name:de'], ['get', 'name_en'], ['get', 'name:en'], ['get', 'name:latin'], ''];

function localizeLabels(map: maplibregl.Map) {
  for (const layer of map.getStyle().layers ?? []) {
    if (layer.type !== 'symbol') continue;
    const field = map.getLayoutProperty(layer.id, 'text-field');
    if (field && JSON.stringify(field).includes('name') && !layer.id.includes('housenumber')) {
      map.setLayoutProperty(layer.id, 'text-field', LATIN_NAME as never);
    }
  }
}

/* ---------- Geometrie & Layout ---------- */

const ALL_BOUNDS: LngLatBoundsLike = (() => {
  const all = Object.values(DEST_BY_ID).map((d) => d.coords);
  const lats = all.map((c) => c[0]);
  const lngs = all.map((c) => c[1]);
  return [[Math.min(...lngs), Math.min(...lats)], [Math.max(...lngs), Math.max(...lats)]];
})();

/** Großflächige Saison-Indikatoren je Küstenregion */
const REGION_ZONES: { region: Exclude<Region, 'festland'>; center: [number, number]; km: number; ref: string }[] = [
  { region: 'andaman', center: [7.7, 98.8], km: 150, ref: 'phuket' },
  { region: 'golf', center: [9.8, 99.95], km: 90, ref: 'koh-samui' },
  { region: 'ost', center: [12.15, 102.05], km: 95, ref: 'koh-chang' },
];

function circlePolygon([lat, lng]: [number, number], km: number, steps = 72): [number, number][] {
  const pts: [number, number][] = [];
  for (let i = 0; i <= steps; i++) {
    const a = (i / steps) * Math.PI * 2;
    const dLat = (km / 111.32) * Math.sin(a);
    const dLng = (km / (111.32 * Math.cos((lat * Math.PI) / 180))) * Math.cos(a);
    pts.push([lng + dLng, lat + dLat]);
  }
  return pts;
}

/**
 * Dichte Inselgruppen werden in der Übersicht aufgefächert: Pin wird um (dx, dy) px
 * verschoben, eine feine Linie zeigt auf die echte Position. Ab `fade` Zoom ist alles exakt.
 */
const SPREAD: Record<string, { dx: number; dy: number; side: 'left' | 'right'; fade?: number }> = {
  'koh-yao-noi': { dx: -22, dy: -34, side: 'left' },
  phuket: { dx: -34, dy: -2, side: 'left' },
  'koh-phi-phi': { dx: -22, dy: 30, side: 'left' },
  krabi: { dx: 30, dy: -36, side: 'right' },
  railay: { dx: 48, dy: 2, side: 'right', fade: 10.5 },
  'koh-lanta': { dx: 20, dy: 22, side: 'right' },
  'koh-tao': { dx: 0, dy: -16, side: 'right' },
  'koh-samui': { dx: 4, dy: 22, side: 'right' },
  'koh-kood': { dx: 10, dy: 10, side: 'right' },
  'koh-samet': { dx: 0, dy: 0, side: 'left' },
};

/** Reihenfolge, in der Labels bei Platzmangel Vorrang haben */
const LABEL_PRIORITY = [
  'bangkok', 'phuket', 'koh-samui', 'koh-phangan', 'koh-tao', 'krabi', 'koh-phi-phi', 'koh-lanta',
  'koh-chang', 'koh-samet', 'koh-lipe', 'railay', 'koh-yao-noi', 'koh-kood',
];

/**
 * Platziert Labels kollisionsfrei: Ragt ein Label aus der Karte, wechselt es auf die
 * andere Seite des Pins; überdeckt es ein wichtigeres Label oder einen Pin, wird es ausgeblendet.
 */
function declutter(markers: Record<string, { el: HTMLElement }>, container: HTMLElement) {
  const box = container.getBoundingClientRect();
  const entries = LABEL_PRIORITY.map((id) => markers[id]).filter(Boolean);
  for (const { el } of entries) {
    el.classList.remove('label-hidden');
    const side = el.dataset.side ?? (el.classList.contains('label-left') ? 'left' : 'right');
    el.dataset.side = side;
    el.classList.toggle('label-left', side === 'left');
    el.classList.toggle('label-right', side === 'right');
  }
  const pins = entries.filter(({ el }) => !el.classList.contains('is-dimmed')).map(({ el }) => el.querySelector('.pin-core')!.getBoundingClientRect());
  const placed: DOMRect[] = [];
  const hit = (a: DOMRect, b: DOMRect) => a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1;
  const inside = (r: DOMRect) => r.left >= box.left + 2 && r.right <= box.right - 2;
  for (const { el } of entries) {
    if (el.classList.contains('is-dimmed')) continue;
    const label = el.querySelector('.pin-label')!;
    const own = el.querySelector('.pin-core')!.getBoundingClientRect();
    const blocked = (r: DOMRect) => placed.some((p) => hit(r, p)) || pins.some((p) => hit(r, p) && !(p.left === own.left && p.top === own.top));
    let r = label.getBoundingClientRect();
    if (!inside(r) || blocked(r)) {
      // andere Seite probieren
      el.classList.toggle('label-left');
      el.classList.toggle('label-right');
      r = label.getBoundingClientRect();
      if (!inside(r) || blocked(r)) {
        el.classList.toggle('label-left');
        el.classList.toggle('label-right');
        el.classList.add('label-hidden');
        continue;
      }
    }
    placed.push(r);
  }
}

const ZOOM_LOW = 6.5;
const ZOOM_MID = 9;

/** Padding aus den tatsächlich sichtbaren Overlays (Filterleiste oben, Legende unten) messen */
function padding(map: maplibregl.Map, extra = 30) {
  const box = map.getContainer().getBoundingClientRect();
  const bar = document.querySelector('[data-map-overlay="top"]')?.getBoundingClientRect();
  const legend = document.querySelector('[data-map-overlay="bottom"]')?.getBoundingClientRect();
  let top = (bar ? Math.max(0, bar.bottom - box.top) : 0) + extra;
  const mobile = window.innerWidth < 1024;
  const sheetH = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--sheet-h')) || 0;
  let bottom = mobile ? sheetH + 56 : (legend ? Math.max(0, box.bottom - legend.top) : 0) + 16;
  let side = Math.min(60, box.width * 0.08);
  // Nie mehr als ~60 % der Höhe für Padding verbrauchen
  const maxV = box.height * (mobile ? 0.88 : 0.6);
  if (top + bottom > maxV) {
    const f = maxV / (top + bottom);
    top *= f;
    bottom *= f;
  }
  if (side * 2 > box.width * 0.3) side = box.width * 0.15;
  return { top, bottom, left: side, right: side };
}

/* ---------- Marker-DOM ---------- */

function createDestElement(d: Destination) {
  const spread = SPREAD[d.id] ?? { dx: 0, dy: 0, side: 'right' as const };
  const el = document.createElement('div');
  el.className = `dest-pin label-${spread.side}`;
  el.style.setProperty('--region', REGION_COLOR[d.region]);
  el.style.setProperty('--dx', `${spread.dx}px`);
  el.style.setProperty('--dy', `${spread.dy}px`);
  const len = Math.hypot(spread.dx, spread.dy);
  el.style.setProperty('--len', `${len}px`);
  el.style.setProperty('--ang', `${Math.atan2(spread.dy, spread.dx)}rad`);
  el.innerHTML = `
    <span class="leader"></span>
    <span class="anchor-dot"></span>
    <span class="pin">
      <span class="pin-pulse"></span>
      <span class="pin-core">${d.region === 'festland' ? '★' : ''}</span>
      <span class="route-badge"></span>
      <span class="pin-label">${d.name}</span>
    </span>`;
  return el;
}

function createSubElement(type: keyof typeof SUBSPOT_META) {
  const el = document.createElement('div');
  el.className = 'sub-pin';
  el.style.setProperty('--c', SUBSPOT_META[type].color);
  el.innerHTML = `<span class="sub">${SUBSPOT_META[type].emoji}</span>`;
  return el;
}

/**
 * Öffnet ein Popup über dem Punkt – oder darunter, wenn oben die Filterleiste im Weg wäre.
 * (dx, dy) = Pixelversatz des sichtbaren Pins gegenüber seiner echten Position.
 */
function openPopup(map: maplibregl.Map, lngLat: [number, number], html: string, dx = 0, dy = 0, gap = 16) {
  const box = map.getContainer().getBoundingClientRect();
  const bar = document.querySelector('[data-map-overlay="top"]')?.getBoundingClientRect();
  const barBottom = bar ? bar.bottom - box.top : 0;
  const y = map.project(lngLat).y + dy;
  const below = y - 110 < barBottom;
  return new maplibregl.Popup({
    closeButton: false,
    closeOnClick: false,
    className: 'tie-pop',
    maxWidth: '260px',
    anchor: below ? 'top' : 'bottom',
    offset: [dx, below ? dy + gap : dy - gap],
  })
    .setLngLat(lngLat)
    .setHTML(html)
    .addTo(map);
}

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);

/* ---------- Komponente ---------- */

export default function MapView({ destinations, filters, selected, onSelect, activeSpot, onSpot, showRoute }: Props) {
  const { route } = useTrip();
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const markersRef = useRef<Record<string, { marker: maplibregl.Marker; el: HTMLElement }>>({});
  const subMarkersRef = useRef<maplibregl.Marker[]>([]);
  const hoverPopup = useRef<maplibregl.Popup | null>(null);
  const spotPopup = useRef<maplibregl.Popup | null>(null);
  const pinPopup = useRef<maplibregl.Popup | null>(null);
  const initialFitDone = useRef(false);

  // Aktuelle Props für Event-Handler, die nur einmal registriert werden
  const live = useRef({ onSelect, onSpot, selected, filters, activeSpot });
  live.current = { onSelect, onSpot, selected, filters, activeSpot };

  const routeNumbers = useMemo(() => {
    const m: Record<string, string> = {};
    route.forEach((s, i) => {
      m[s.id] = m[s.id] ? `${m[s.id]},${i + 1}` : String(i + 1);
    });
    return m;
  }, [route]);

  const zonesData = useMemo<GeoJSON.FeatureCollection>(() => ({
    type: 'FeatureCollection',
    features: REGION_ZONES.map((z) => {
      const season = DEST_BY_ID[z.ref].seasons[filters.month];
      return {
        type: 'Feature',
        properties: { color: SEASON_COLOR[season], label: `${REGION_LABEL[z.region]}: ${SEASON_LABEL[season]}` },
        geometry: { type: 'Polygon', coordinates: [circlePolygon(z.center, z.km)] },
      };
    }),
  }), [filters.month]);

  const routeData = useMemo<GeoJSON.FeatureCollection>(() => ({
    type: 'FeatureCollection',
    features: showRoute && route.length > 1
      ? [{ type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates: route.map((s) => [DEST_BY_ID[s.id].coords[1], DEST_BY_ID[s.id].coords[0]]) } }]
      : [],
  }), [route, showRoute]);

  const overlays = useRef({ zonesData, routeData, showZones: !selected });
  overlays.current = { zonesData, routeData, showZones: !selected };

  /* ----- Karte einmalig erzeugen ----- */
  useEffect(() => {
    const container = containerRef.current!;
    const map = new maplibregl.Map({
      container,
      style: PRIMARY_STYLE,
      bounds: ALL_BOUNDS,
      fitBoundsOptions: { padding: 40 },
      minZoom: 4,
      maxZoom: 17,
      maxBounds: [[90, 0], [112, 23]],
      dragRotate: false,
      pitchWithRotate: false,
      touchPitch: false,
      attributionControl: { compact: true },
      fadeDuration: 0,
    });
    mapRef.current = map;
    map.touchZoomRotate.disableRotation();
    map.keyboard.disableRotation();
    map.addControl(new maplibregl.NavigationControl({ showCompass: false }), 'bottom-right');

    /* Ausweichstil bei Ladefehlern */
    let usingFallback = false;
    let errors = 0;
    map.on('error', () => {
      if (usingFallback) return;
      errors += 1;
      if (errors >= 3 || !map.isStyleLoaded()) {
        usingFallback = true;
        map.setStyle(FALLBACK_STYLE);
      }
    });

    /* Overlays nach jedem Stilwechsel (neu) anlegen */
    map.on('style.load', () => {
      if (!usingFallback) localizeLabels(map);
      const o = overlays.current;
      map.addSource('zones', { type: 'geojson', data: o.zonesData });
      map.addLayer({ id: 'zones-fill', type: 'fill', source: 'zones', paint: { 'fill-color': ['get', 'color'], 'fill-opacity': 0.1 } });
      map.addLayer({ id: 'zones-line', type: 'line', source: 'zones', paint: { 'line-color': ['get', 'color'], 'line-width': 1.5, 'line-dasharray': [2, 3], 'line-opacity': 0.8 } });
      map.addSource('route', { type: 'geojson', data: o.routeData });
      map.addLayer({ id: 'route-line', type: 'line', source: 'route', layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': '#f97316', 'line-width': 3, 'line-dasharray': [1.5, 2] } });
      const vis = o.showZones ? 'visible' : 'none';
      map.setLayoutProperty('zones-fill', 'visibility', vis);
      map.setLayoutProperty('zones-line', 'visibility', vis);
    });

    /* Tooltip auf den Saison-Zonen */
    map.on('mousemove', 'zones-fill', (e) => {
      if (live.current.selected) return;
      const f = e.features?.[0];
      if (!f) return;
      hoverPopup.current?.setOffset(0).setLngLat(e.lngLat).setHTML(`<b>${esc(String(f.properties.label))}</b> im ${MONTHS_LONG[live.current.filters.month]}`).addTo(map);
    });
    map.on('mouseleave', 'zones-fill', () => hoverPopup.current?.remove());

    hoverPopup.current = new maplibregl.Popup({ closeButton: false, closeOnClick: false, className: 'tie-pop', offset: 18, maxWidth: '260px' });

    /* Zoom-abhängige Darstellung – nur Klassen/CSS-Variablen, kein React-Render */
    const wrapper = container.parentElement!;
    let lastCls = '';
    const onZoom = () => {
      const z = map.getZoom();
      const cls = z < ZOOM_LOW ? 'zoom-low' : z < ZOOM_MID ? 'zoom-mid' : 'zoom-high';
      if (cls !== lastCls) {
        wrapper.classList.remove('zoom-low', 'zoom-mid', 'zoom-high');
        wrapper.classList.add(cls);
        lastCls = cls;
      }
      for (const [id, { el }] of Object.entries(markersRef.current)) {
        const fade = SPREAD[id]?.fade ?? 8;
        const k = Math.max(0, Math.min(1, (fade - z) / 2));
        const v = k.toFixed(2);
        if (el.dataset.k !== v) {
          el.dataset.k = v;
          el.style.setProperty('--k', v);
        }
      }
    };
    map.on('zoom', onZoom);
    map.on('moveend', () => declutter(markersRef.current, container));

    /* Ziel-Marker einmalig anlegen */
    for (const d of Object.values(DEST_BY_ID)) {
      const el = createDestElement(d);
      el.addEventListener('click', (ev) => {
        ev.stopPropagation();
        const isSel = live.current.selected?.id === d.id;
        hoverPopup.current?.remove();
        pinPopup.current?.remove();
        live.current.onSelect(isSel ? null : d.id);
      });
      el.addEventListener('mouseenter', () => {
        if (live.current.selected?.id === d.id) return;
        const s = d.seasons[live.current.filters.month];
        const sp = SPREAD[d.id];
        const k = parseFloat(el.style.getPropertyValue('--k') || '0');
        pinPopup.current?.remove();
        pinPopup.current = openPopup(
          map,
          [d.coords[1], d.coords[0]],
          `<b>${esc(d.name)}</b> · <span style="color:${SEASON_COLOR[s]}">${SEASON_LABEL[s]}</span><br><span class="muted">${esc(d.tagline)}</span>`,
          sp ? sp.dx * k : 0,
          sp ? sp.dy * k : 0,
        );
      });
      el.addEventListener('mouseleave', () => pinPopup.current?.remove());
      const marker = new maplibregl.Marker({ element: el, anchor: 'center' }).setLngLat([d.coords[1], d.coords[0]]).addTo(map);
      markersRef.current[d.id] = { marker, el };
    }
    onZoom();

    /* Größe beobachten (Layoutwechsel, Safari misst beim Start evtl. 0×0) */
    const ro = new ResizeObserver(() => {
      map.resize();
      requestAnimationFrame(() => declutter(markersRef.current, container));
      if (!initialFitDone.current && container.clientWidth > 50 && container.clientHeight > 50) {
        initialFitDone.current = true;
        if (!live.current.selected) map.fitBounds(ALL_BOUNDS, { padding: padding(map), duration: 0 });
      }
    });
    ro.observe(container);

    return () => {
      ro.disconnect();
      map.remove();
      mapRef.current = null;
      markersRef.current = {};
      initialFitDone.current = false;
    };
  }, []);

  /* ----- Ziel-Marker-Zustände ----- */
  useEffect(() => {
    for (const d of destinations) {
      const entry = markersRef.current[d.id];
      if (!entry) continue;
      const { el } = entry;
      const isSel = selected?.id === d.id;
      const dimmed = !isSel && (!matchesFilters(d, filters) || !!selected);
      el.classList.toggle('is-active', isSel);
      el.classList.toggle('is-dimmed', dimmed);
      el.style.setProperty('--season', SEASON_COLOR[d.seasons[filters.month] as Season]);
      el.style.zIndex = isSel ? '30' : dimmed ? '1' : '10';
      const badge = el.querySelector<HTMLElement>('.route-badge')!;
      const nr = showRoute ? routeNumbers[d.id] : undefined;
      badge.textContent = nr ?? '';
      badge.style.display = nr ? 'grid' : 'none';
    }
    requestAnimationFrame(() => containerRef.current && declutter(markersRef.current, containerRef.current));
  }, [destinations, filters, selected, routeNumbers, showRoute]);

  /* ----- Overlays aktualisieren ----- */
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !map.getSource('zones')) return;
    (map.getSource('zones') as GeoJSONSource).setData(zonesData);
    (map.getSource('route') as GeoJSONSource).setData(routeData);
    const vis = selected ? 'none' : 'visible';
    map.setLayoutProperty('zones-fill', 'visibility', vis);
    map.setLayoutProperty('zones-line', 'visibility', vis);
  }, [zonesData, routeData, selected]);

  /* ----- Sub-Spots der gewählten Insel ----- */
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    subMarkersRef.current.forEach((m) => m.remove());
    subMarkersRef.current = [];
    if (!selected) return;
    selected.subSpots.forEach((s, i) => {
      const el = createSubElement(s.type);
      el.querySelector<HTMLElement>('.sub')!.style.animationDelay = `${i * 40}ms`;
      el.addEventListener('click', (ev) => {
        ev.stopPropagation();
        live.current.onSpot(live.current.activeSpot === i ? null : i);
      });
      el.addEventListener('mouseenter', () => {
        if (live.current.activeSpot === i) return;
        pinPopup.current?.remove();
        pinPopup.current = openPopup(map, [s.coords[1], s.coords[0]], `<b>${SUBSPOT_META[s.type].emoji} ${esc(s.name)}</b><br><span class="muted">${esc(s.note)}</span>`);
      });
      el.addEventListener('mouseleave', () => pinPopup.current?.remove());
      subMarkersRef.current.push(new maplibregl.Marker({ element: el, anchor: 'center' }).setLngLat([s.coords[1], s.coords[0]]).addTo(map));
    });
  }, [selected]);

  /* ----- Aktiver Sub-Spot: Hervorhebung & Popup ----- */
  useEffect(() => {
    const map = mapRef.current;
    subMarkersRef.current.forEach((m, i) => m.getElement().classList.toggle('is-active', i === activeSpot));
    spotPopup.current?.remove();
    if (map && selected && activeSpot !== null && selected.subSpots[activeSpot]) {
      const s = selected.subSpots[activeSpot];
      pinPopup.current?.remove();
      const show = () => {
        spotPopup.current?.remove();
        spotPopup.current = openPopup(map, [s.coords[1], s.coords[0]], `<b>${SUBSPOT_META[s.type].emoji} ${esc(s.name)}</b><br><span class="muted">${esc(s.note)}</span>`);
      };
      // Nach dem Kameraflug öffnen, damit die Richtung (oben/unten) zur Endposition passt
      map.once('moveend', show);
      return () => {
        map.off('moveend', show);
      };
    }
  }, [activeSpot, selected]);

  /* ----- Kamera ----- */
  const firstCamera = useRef(true);
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    const duration = firstCamera.current ? 0 : 1200;
    firstCamera.current = false;
    // MapLibre nutzt 512er-Kacheln: Zoomstufen liegen 1 unter Leaflet-Werten
    if (selected && activeSpot !== null && selected.subSpots[activeSpot]) {
      const s = selected.subSpots[activeSpot];
      map.flyTo({ center: [s.coords[1], s.coords[0]], zoom: Math.max(map.getZoom(), selected.zoom), duration: 900, essential: true });
    } else if (selected) {
      const pts = [selected.coords, ...selected.subSpots.map((s) => s.coords)];
      const lats = pts.map((c) => c[0]);
      const lngs = pts.map((c) => c[1]);
      map.fitBounds([[Math.min(...lngs), Math.min(...lats)], [Math.max(...lngs), Math.max(...lats)]], {
        padding: padding(map, 40), maxZoom: selected.zoom, duration, essential: true,
      });
    } else if (initialFitDone.current) {
      map.fitBounds(ALL_BOUNDS, { padding: padding(map), duration, essential: true });
    }
  }, [selected, activeSpot]);

  return (
    <div className="zoom-low relative h-full w-full">
      <div ref={containerRef} className="h-full w-full" />
      <Legend selected={selected} month={filters.month} />
    </div>
  );
}

function Legend({ selected, month }: { selected: Destination | null; month: number }) {
  const [open, setOpen] = useState(false);
  const content = selected ? (
    <div className="flex flex-wrap gap-x-3 gap-y-1">
      {Object.entries(SUBSPOT_META).map(([k, m]) => (
        <span key={k} className="flex items-center gap-1 font-medium text-slate-600">
          <span className="h-2.5 w-2.5 rounded-full" style={{ background: m.color }} /> {m.label}
        </span>
      ))}
    </div>
  ) : (
    <>
      <div className="mb-1 font-bold text-slate-700">Wetter im {MONTHS_LONG[month]}</div>
      <div className="flex flex-wrap gap-x-3 gap-y-1">
        {(Object.keys(SEASON_COLOR) as Season[]).map((s) => (
          <span key={s} className="flex items-center gap-1 font-medium text-slate-600">
            <span className="h-2.5 w-2.5 rounded-full ring-2 ring-white" style={{ background: SEASON_COLOR[s] }} /> {SEASON_LABEL[s]}
          </span>
        ))}
      </div>
    </>
  );

  return (
    <>
      {/* Desktop */}
      <div data-map-overlay="bottom" className="pointer-events-none absolute bottom-3 left-3 z-[5] hidden max-w-[70%] rounded-xl border border-slate-200/70 bg-white/95 px-3 py-2 text-[11px] shadow-lg lg:block">
        {content}
      </div>
      {/* Handy: kompakter Knopf direkt über dem Bottom Sheet */}
      <div className="mobile-legend absolute left-3 z-[5] max-w-[80%] text-[11px] transition-[bottom] duration-300 lg:hidden" style={{ bottom: 'calc(var(--sheet-h, 0px) + 10px)' }}>
        {open && <div className="mb-1.5 rounded-xl border border-slate-200/70 bg-white/95 px-3 py-2 shadow-lg">{content}</div>}
        <button
          onClick={() => setOpen((o) => !o)}
          className="flex items-center gap-1.5 rounded-full border border-slate-200/70 bg-white/95 px-3 py-1.5 font-semibold text-slate-700 shadow-md"
        >
          {selected ? (
            <span className="flex -space-x-0.5">
              {Object.values(SUBSPOT_META).slice(0, 4).map((m) => <span key={m.label} className="h-2.5 w-2.5 rounded-full ring-1 ring-white" style={{ background: m.color }} />)}
            </span>
          ) : (
            <span className="flex -space-x-0.5">
              {Object.values(SEASON_COLOR).map((c) => <span key={c} className="h-2.5 w-2.5 rounded-full ring-1 ring-white" style={{ background: c }} />)}
            </span>
          )}
          Legende
        </button>
      </div>
    </>
  );
}
