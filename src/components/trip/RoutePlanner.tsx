import { AnimatePresence, Reorder, motion, useDragControls } from 'framer-motion';
import { AlertTriangle, CalendarDays, GripVertical, MapPin, Minus, Plus, Route as RouteIcon, Trash2 } from 'lucide-react';
import { useTrip } from '../../context/TripContext';
import { DESTINATIONS, MONTHS_LONG, REGION_COLOR, REGION_LABEL, SEASON_COLOR, SEASON_LABEL } from '../../data/destinations';
import { TRANSFER_EMOJI } from '../../data/transfers';
import SmartImage from '../discover/SmartImage';
import { buildLegs, fmtDate, type Leg } from './tripMath';
import type { RouteStop } from '../../types';

/** Stabile Keys für Reorder, auch wenn eine Insel mehrfach vorkommt */
type KeyedStop = RouteStop & { key: string };

export default function RoutePlanner({ onOpen }: { onOpen: (id: string) => void }) {
  const { route, setRoute, setNights, removeFromRoute, addToRoute, budget, setBudget } = useTrip();
  const legs = buildLegs(route, budget.startDate);
  const keyed: KeyedStop[] = route.map((s, i) => ({ ...s, key: `${s.id}#${route.slice(0, i).filter((x) => x.id === s.id).length}` }));
  const totalNights = route.reduce((s, r) => s + r.nights, 0);
  const end = legs.length ? new Date(legs[legs.length - 1].arrival.getTime() + legs[legs.length - 1].stop.nights * 86_400_000) : null;
  const wetStops = legs.filter((l) => l.dest.seasons[l.arrival.getMonth()] === 'wet');

  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="flex items-center gap-2 text-lg font-extrabold text-slate-900">
            <RouteIcon className="h-5 w-5 text-orange-500" /> Inselhopping-Planer
          </h2>
          <p className="text-sm text-slate-500">Ziehe Stopps per Griff in die richtige Reihenfolge – Transfers werden automatisch geschätzt.</p>
        </div>
        <label className="flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-1.5 text-sm">
          <CalendarDays className="h-4 w-4 text-cyan-600" />
          <span className="text-slate-500">Start</span>
          <input
            type="date"
            value={budget.startDate}
            onChange={(e) => setBudget({ startDate: e.target.value })}
            className="bg-transparent font-semibold text-slate-900 outline-none"
          />
        </label>
      </div>

      {route.length > 0 && (
        <div className="mb-4 grid grid-cols-3 gap-2 text-center">
          <Stat label="Stopps" value={String(route.length)} />
          <Stat label="Nächte" value={String(totalNights)} />
          <Stat label="Rückreise" value={end ? fmtDate(end) : '–'} />
        </div>
      )}

      {wetStops.length > 0 && (
        <div className="mb-4 flex gap-2 rounded-xl bg-amber-50 p-3 text-xs text-amber-900 ring-1 ring-amber-200">
          <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600" />
          <span>
            Regenzeit-Warnung: {wetStops.map((l) => `${l.dest.name} (${MONTHS_LONG[l.arrival.getMonth()]})`).join(', ')}. Überlege, die Reihenfolge oder Region zu tauschen.
          </span>
        </div>
      )}

      {route.length === 0 ? (
        <EmptyRoute onAdd={addToRoute} />
      ) : (
        <Reorder.Group
          axis="y"
          values={keyed}
          onReorder={(next: KeyedStop[]) => setRoute(next.map(({ id, nights }) => ({ id, nights })))}
          className="space-y-0"
        >
          <AnimatePresence initial={false}>
            {keyed.map((item, i) => (
              <StopItem
                key={item.key}
                item={item}
                leg={legs[i]}
                index={i}
                onNights={(n) => setNights(i, n)}
                onRemove={() => removeFromRoute(i)}
                onOpen={() => onOpen(item.id)}
              />
            ))}
          </AnimatePresence>
        </Reorder.Group>
      )}

      {route.length > 0 && (
        <div className="mt-4">
          <p className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-400">Stopp hinzufügen</p>
          <div className="no-scrollbar flex gap-1.5 overflow-x-auto pb-1">
            {DESTINATIONS.map((d) => (
              <button key={d.id} onClick={() => addToRoute(d.id)} className="flex shrink-0 items-center gap-1 rounded-full border border-slate-200 px-3 py-1 text-xs font-semibold text-slate-600 hover:border-slate-900 hover:text-slate-900">
                <Plus className="h-3 w-3" /> {d.name}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl bg-slate-50 py-2">
      <div className="text-lg font-extrabold tabular-nums text-slate-900">{value}</div>
      <div className="text-[11px] font-medium text-slate-500">{label}</div>
    </div>
  );
}

function StopItem({ item, leg, index, onNights, onRemove, onOpen }: {
  item: KeyedStop; leg: Leg; index: number; onNights: (n: number) => void; onRemove: () => void; onOpen: () => void;
}) {
  const controls = useDragControls();
  const season = leg.dest.seasons[leg.arrival.getMonth()];

  return (
    <Reorder.Item
      value={item}
      dragListener={false}
      dragControls={controls}
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, x: -30 }}
      className="relative list-none"
      whileDrag={{ scale: 1.02, zIndex: 20 }}
    >
      {leg.transferIn && (
        <div className="flex items-center gap-3 py-1.5 pl-[30px]">
          <div className="h-8 w-0.5 bg-[repeating-linear-gradient(to_bottom,#fb923c_0_4px,transparent_4px_8px)]" />
          <div className="flex flex-wrap items-center gap-x-2 text-xs text-slate-500">
            <span>{TRANSFER_EMOJI[leg.transferIn.mode]}</span>
            <span className="font-medium text-slate-700">{leg.transferIn.label}</span>
            <span>· ca. {leg.transferIn.hours < 1 ? `${Math.round(leg.transferIn.hours * 60)} min` : `${leg.transferIn.hours.toLocaleString('de-DE', { maximumFractionDigits: 1 })} h`}</span>
            <span>· ~{leg.transferIn.cost.toLocaleString('de-DE')} ฿ p. P.</span>
          </div>
        </div>
      )}

      <div className="flex items-center gap-2 rounded-2xl border border-slate-200 bg-white p-2 shadow-sm sm:gap-3">
        <button
          onPointerDown={(e) => controls.start(e)}
          className="grid h-9 w-6 shrink-0 cursor-grab touch-none place-items-center text-slate-300 hover:text-slate-600 active:cursor-grabbing"
          aria-label="Verschieben"
        >
          <GripVertical className="h-4 w-4" />
        </button>
        <div className="relative shrink-0">
          <SmartImage src={leg.dest.gallery.beaches[0].url.replace('w=1200', 'w=200')} alt={leg.dest.name} className="h-12 w-12 rounded-xl" compact />
          <span className="absolute -top-1.5 -left-1.5 grid h-5 w-5 place-items-center rounded-full border-2 border-white bg-orange-500 text-[10px] font-bold text-white">{index + 1}</span>
        </div>
        <div className="min-w-0 flex-1">
          <button onClick={onOpen} className="flex items-center gap-1 truncate font-bold text-slate-900 hover:text-cyan-700">
            {leg.dest.name} <MapPin className="h-3 w-3 text-slate-400" />
          </button>
          <div className="flex flex-wrap items-center gap-x-2 text-[11px] text-slate-500">
            <span style={{ color: REGION_COLOR[leg.dest.region] }} className="font-semibold">{REGION_LABEL[leg.dest.region]}</span>
            <span>ab {fmtDate(leg.arrival)}</span>
            <span className="flex items-center gap-1 font-semibold" style={{ color: SEASON_COLOR[season] }}>
              <span className="h-1.5 w-1.5 rounded-full" style={{ background: SEASON_COLOR[season] }} /> {SEASON_LABEL[season]}
            </span>
          </div>
        </div>
        <div className="flex shrink-0 items-center rounded-xl bg-slate-100">
          <button onClick={() => onNights(item.nights - 1)} className="grid h-8 w-7 place-items-center text-slate-500 hover:text-slate-900" aria-label="Weniger Nächte"><Minus className="h-3.5 w-3.5" /></button>
          <span className="w-12 text-center text-xs font-bold tabular-nums text-slate-900">{item.nights} N.</span>
          <button onClick={() => onNights(item.nights + 1)} className="grid h-8 w-7 place-items-center text-slate-500 hover:text-slate-900" aria-label="Mehr Nächte"><Plus className="h-3.5 w-3.5" /></button>
        </div>
        <button onClick={onRemove} className="grid h-8 w-8 shrink-0 place-items-center rounded-lg text-slate-300 hover:bg-rose-50 hover:text-rose-500" aria-label="Entfernen">
          <Trash2 className="h-4 w-4" />
        </button>
      </div>
    </Reorder.Item>
  );
}

const TEMPLATES: { name: string; desc: string; stops: [string, number][] }[] = [
  { name: 'Golf-Klassiker', desc: 'Jan–Aug · Party, Tauchen & Chillen', stops: [['bangkok', 3], ['koh-samui', 3], ['koh-phangan', 5], ['koh-tao', 4]] },
  { name: 'Andamanen-Traum', desc: 'Nov–Apr · Karstfelsen & Traumstrände', stops: [['phuket', 3], ['koh-phi-phi', 3], ['railay', 2], ['koh-lanta', 4], ['koh-lipe', 4]] },
  { name: 'Ostküste kompakt', desc: 'Nov–Apr · Ruhig & nah an Bangkok', stops: [['bangkok', 2], ['koh-samet', 2], ['koh-chang', 4], ['koh-kood', 4]] },
];

function EmptyRoute({ onAdd }: { onAdd: (id: string) => void }) {
  const { setRoute } = useTrip();
  return (
    <div className="rounded-2xl border-2 border-dashed border-slate-200 p-5 text-center">
      <p className="text-sm text-slate-500">Noch keine Stopps. Füge Inseln über die Karte hinzu – oder starte mit einer Vorlage:</p>
      <div className="mt-4 grid gap-2 sm:grid-cols-3">
        {TEMPLATES.map((t) => (
          <motion.button
            key={t.name}
            whileHover={{ y: -2 }}
            onClick={() => setRoute(t.stops.map(([id, nights]) => ({ id, nights })))}
            className="rounded-xl border border-slate-200 bg-white p-3 text-left shadow-sm hover:border-orange-300"
          >
            <div className="text-sm font-bold text-slate-900">{t.name}</div>
            <div className="text-[11px] text-slate-500">{t.desc}</div>
          </motion.button>
        ))}
      </div>
      <button onClick={() => onAdd('bangkok')} className="mt-3 text-xs font-semibold text-cyan-700 hover:underline">
        + Mit Bangkok beginnen
      </button>
    </div>
  );
}
