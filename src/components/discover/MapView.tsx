import { useEffect, useMemo, useRef, useState } from 'react';
import { Circle, MapContainer, Marker, Polyline, TileLayer, Tooltip, useMap } from 'react-leaflet';
import L from 'leaflet';
import {
  MONTHS_LONG, REGION_COLOR, REGION_LABEL, SEASON_COLOR, SEASON_LABEL, SUBSPOT_META, DEST_BY_ID,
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

const OVERVIEW_CENTER: [number, number] = [10.6, 100.6];
const OVERVIEW_ZOOM = 6;
const ALL_BOUNDS = L.latLngBounds(DESTINATIONS_COORDS());

function DESTINATIONS_COORDS() {
  return Object.values(DEST_BY_ID).map((d) => d.coords);
}

/** Setzt die Zoom-Klasse direkt am Wrapper – ohne React-State, damit Zoomen keine Re-Renders auslöst */
function ZoomClassSync() {
  const map = useMap();
  useEffect(() => {
    const wrapper = map.getContainer().parentElement;
    if (!wrapper) return;
    const apply = () => {
      const z = map.getZoom();
      const cls = z < 7.5 ? 'zoom-low' : z < 10 ? 'zoom-mid' : 'zoom-high';
      wrapper.classList.remove('zoom-low', 'zoom-mid', 'zoom-high');
      wrapper.classList.add(cls);
    };
    apply();
    map.on('zoomend', apply);
    return () => {
      map.off('zoomend', apply);
    };
  }, [map]);
  return null;
}

/** Großflächige Saison-Indikatoren je Küstenregion */
const REGION_ZONES: { region: Exclude<Region, 'festland'>; center: [number, number]; radius: number; ref: string }[] = [
  { region: 'andaman', center: [7.7, 98.8], radius: 150_000, ref: 'phuket' },
  { region: 'golf', center: [9.8, 99.95], radius: 90_000, ref: 'koh-samui' },
  { region: 'ost', center: [12.15, 102.05], radius: 95_000, ref: 'koh-chang' },
];

function FlyController({ selected, activeSpot }: { selected: Destination | null; activeSpot: number | null }) {
  const map = useMap();
  const [ready, setReady] = useState(false);

  // Erst loslegen, wenn der Container eine echte Größe hat (Safari misst sonst 0×0
  // und der Startausschnitt landet im Nirgendwo). Bei jeder Größenänderung neu messen.
  useEffect(() => {
    const el = map.getContainer();
    const check = () => {
      map.invalidateSize({ pan: false });
      const size = map.getSize();
      if (size.x > 50 && size.y > 50) setReady(true);
    };
    check();
    const ro = new ResizeObserver(check);
    ro.observe(el);
    return () => ro.disconnect();
  }, [map]);

  const first = useRef(true);
  useEffect(() => {
    if (!ready) return;
    const animate = !first.current;
    first.current = false;
    if (selected && activeSpot !== null && selected.subSpots[activeSpot]) {
      map.flyTo(selected.subSpots[activeSpot].coords, Math.max(map.getZoom(), selected.zoom + 1), { duration: 0.8 });
    } else if (selected) {
      // Auf Insel inkl. aller Sub-Spots zoomen
      const bounds = L.latLngBounds([selected.coords, ...selected.subSpots.map((s) => s.coords)]);
      const opts = { maxZoom: selected.zoom + 1, ...padFor(map, [40, 150], [40, 60]) };
      if (animate) map.flyToBounds(bounds, { ...opts, duration: 1.1 });
      else map.fitBounds(bounds, opts);
    } else {
      const opts = padFor(map, [20, 140], [20, 40]);
      if (animate) map.flyToBounds(ALL_BOUNDS, { ...opts, duration: 1 });
      else map.fitBounds(ALL_BOUNDS, opts);
    }
  }, [selected, activeSpot, map, ready]);

  return null;
}

/** Padding nur so groß, wie der Kartenbereich es zulässt (kleine Screens) */
function padFor(map: L.Map, tl: L.PointTuple, br: L.PointTuple) {
  const { x, y } = map.getSize();
  const fx = Math.min(1, (x * 0.4) / (tl[0] + br[0]));
  const fy = Math.min(1, (y * 0.5) / (tl[1] + br[1]));
  return {
    paddingTopLeft: [tl[0] * fx, tl[1] * fy] as L.PointTuple,
    paddingBottomRight: [br[0] * fx, br[1] * fy] as L.PointTuple,
  };
}

/** Kartenkacheln ohne API-Key; fällt bei Ladefehlern automatisch auf Esri zurück */
const TILE_PROVIDERS = [
  {
    url: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    maxNativeZoom: 19,
  },
  {
    url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}',
    attribution: 'Tiles &copy; Esri',
    maxNativeZoom: 19,
  },
];

function BaseTiles() {
  const [idx, setIdx] = useState(0);
  const errors = useRef(0);
  const p = TILE_PROVIDERS[idx];
  return (
    <TileLayer
      key={p.url}
      url={p.url}
      attribution={p.attribution}
      maxNativeZoom={p.maxNativeZoom}
      className="base-tiles"
      eventHandlers={{
        tileerror: () => {
          errors.current += 1;
          if (errors.current > 6 && idx < TILE_PROVIDERS.length - 1) {
            errors.current = 0;
            setIdx(idx + 1);
          }
        },
      }}
    />
  );
}

const iconCache = new Map<string, L.DivIcon>();
function cached(key: string, make: () => L.DivIcon) {
  let icon = iconCache.get(key);
  if (!icon) {
    icon = make();
    iconCache.set(key, icon);
  }
  return icon;
}

function destIcon(d: Destination, season: Season, state: 'active' | 'dimmed' | 'normal', routeNr: string | null) {
  const initials = d.name.replace(/^Koh /, '').slice(0, 1);
  return cached(`d|${d.id}|${season}|${state}|${routeNr ?? ''}`, () => L.divIcon({
    className: `dest-pin pin-${d.id} ${state === 'active' ? 'is-active' : state === 'dimmed' ? 'is-dimmed' : ''}`,
    iconSize: [34, 34],
    iconAnchor: [17, 17],
    html: `
      <div class="pin" style="--region:${REGION_COLOR[d.region]};--season:${SEASON_COLOR[season]}">
        <span class="pin-pulse"></span>
        <span class="pin-core">${d.region === 'festland' ? '★' : initials}</span>
        ${routeNr ? `<span class="route-badge">${routeNr}</span>` : ''}
        <span class="pin-label">${d.name}</span>
      </div>`,
  }));
}

function subIcon(type: keyof typeof SUBSPOT_META, active: boolean) {
  const meta = SUBSPOT_META[type];
  return cached(`s|${type}|${active}`, () => L.divIcon({
    className: `sub-pin ${active ? 'is-active' : ''}`,
    iconSize: [26, 26],
    iconAnchor: [13, 13],
    html: `<div class="sub" style="--c:${meta.color}">${meta.emoji}</div>`,
  }));
}

export default function MapView({ destinations, filters, selected, onSelect, activeSpot, onSpot, showRoute }: Props) {
  const { route } = useTrip();

  const routeNumbers = useMemo(() => {
    const m: Record<string, string> = {};
    route.forEach((s, i) => {
      m[s.id] = m[s.id] ? `${m[s.id]},${i + 1}` : String(i + 1);
    });
    return m;
  }, [route]);

  const routeLine = route.map((s) => DEST_BY_ID[s.id]?.coords).filter(Boolean) as [number, number][];

  return (
    <div className="zoom-low h-full w-full">
      <MapContainer
        center={OVERVIEW_CENTER}
        zoom={OVERVIEW_ZOOM}
        minZoom={5}
        zoomSnap={0.25}
        zoomDelta={0.5}
        wheelPxPerZoomLevel={90}
        maxZoom={17}
        zoomControl={false}
        className="h-full w-full"
        maxBounds={[[3, 94], [21, 108]]}
      >
        <BaseTiles />
        <ZoomControlBottom />
        <ZoomClassSync />
        <FlyController selected={selected} activeSpot={activeSpot} />

        {/* Saison-Farbindikator */}
        {!selected &&
          REGION_ZONES.map((z) => {
            const season = DEST_BY_ID[z.ref].seasons[filters.month];
            return (
              <Circle
                key={z.region}
                center={z.center}
                radius={z.radius}
                pathOptions={{ color: SEASON_COLOR[season], weight: 1.5, dashArray: '4 6', fillColor: SEASON_COLOR[season], fillOpacity: 0.12 }}
              >
                <Tooltip className="tie-tip" sticky>
                  <b>{REGION_LABEL[z.region]}</b> im {MONTHS_LONG[filters.month]}: {SEASON_LABEL[season]}
                </Tooltip>
              </Circle>
            );
          })}

        {/* Route */}
        {showRoute && routeLine.length > 1 && (
          <Polyline positions={routeLine} pathOptions={{ color: '#f97316', weight: 3, dashArray: '8 8', opacity: 0.9 }} />
        )}

        {/* Destinationen */}
        {destinations.map((d) => {
          const isSel = selected?.id === d.id;
          const state = isSel ? 'active' : !matchesFilters(d, filters) || (selected && !isSel) ? 'dimmed' : 'normal';
          return (
            <Marker
              key={d.id}
              position={d.coords}
              icon={destIcon(d, d.seasons[filters.month], state, showRoute ? routeNumbers[d.id] ?? null : null)}
              zIndexOffset={isSel ? 1000 : 0}
              eventHandlers={{ click: () => onSelect(isSel ? null : d.id) }}
            >
              {!isSel && (
                <Tooltip className="tie-tip" direction="top" offset={[0, -18]}>
                  <b>{d.name}</b> · {SEASON_LABEL[d.seasons[filters.month]]}
                  <br />
                  <span style={{ opacity: 0.75 }}>{d.tagline}</span>
                </Tooltip>
              )}
            </Marker>
          );
        })}

        {/* Sub-Spots der gewählten Insel */}
        {selected?.subSpots.map((s, i) => (
          <Marker
            key={`${selected.id}-${i}`}
            position={s.coords}
            icon={subIcon(s.type, activeSpot === i)}
            zIndexOffset={activeSpot === i ? 900 : 500}
            eventHandlers={{ click: () => onSpot(activeSpot === i ? null : i) }}
          >
            <Tooltip className="tie-tip" direction="top" offset={[0, -14]} permanent={activeSpot === i}>
              <b>{SUBSPOT_META[s.type].emoji} {s.name}</b>
              <br />
              <span style={{ opacity: 0.8 }}>{s.note}</span>
            </Tooltip>
          </Marker>
        ))}
      </MapContainer>

      <Legend selected={selected} month={filters.month} />
    </div>
  );
}

function ZoomControlBottom() {
  const map = useMap();
  useEffect(() => {
    const ctrl = L.control.zoom({ position: 'bottomright' });
    ctrl.addTo(map);
    return () => {
      ctrl.remove();
    };
  }, [map]);
  return null;
}

function Legend({ selected, month }: { selected: Destination | null; month: number }) {
  return (
    <div className="pointer-events-none absolute bottom-3 left-3 z-[500] max-w-[70%] rounded-xl max-sm:scale-90 max-sm:origin-bottom-left border border-slate-200/70 bg-white/95 px-3 py-2 text-[11px] shadow-lg">
      {selected ? (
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
      )}
    </div>
  );
}
