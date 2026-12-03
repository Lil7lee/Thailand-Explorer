import { motion } from 'framer-motion';
import { ChevronRight, Compass, Heart } from 'lucide-react';
import { useTrip } from '../../context/TripContext';
import {
  BUDGET_LABEL, DESTINATIONS, MONTHS_LONG, REGION_COLOR, REGION_LABEL, SEASON_COLOR, SEASON_LABEL, VIBE_EMOJI,
} from '../../data/destinations';
import { matchesFilters, scoreDestination, type Filters } from '../../filters';
import SmartImage from './SmartImage';

export default function Overview({ filters, onSelect, onExpand }: { filters: Filters; onSelect: (id: string) => void; onExpand?: () => void }) {
  const { isWishlisted } = useTrip();
  const list = DESTINATIONS.filter((d) => matchesFilters(d, filters)).sort(
    (a, b) => scoreDestination(b, filters) - scoreDestination(a, filters),
  );

  return (
    <div className="scrollbar-thin h-full overflow-y-auto px-5 pt-1 pb-5 lg:pt-5">
      <div className="mb-4" onClick={onExpand} role={onExpand ? 'button' : undefined}>
        <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-cyan-600">
          <Compass className="h-3.5 w-3.5" /> Empfehlungen für {MONTHS_LONG[filters.month]}
        </div>
        <h2 className="mt-1 text-xl font-extrabold tracking-tight text-slate-900">Wohin soll’s gehen?</h2>
        <p className="mt-1 text-sm text-slate-500 max-lg:text-[13px]">
          Klicke auf einen Pin oder eine Karte. Sortiert nach Wetter und deinen Vibes – {list.length} von {DESTINATIONS.length} Spots passen.
        </p>
      </div>

      <div className="space-y-2.5">
        {list.map((d, i) => {
          const s = d.seasons[filters.month];
          return (
            <motion.button
              key={d.id}
              layout
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: Math.min(i * 0.03, 0.3) }}
              onClick={() => onSelect(d.id)}
              className="group flex w-full items-center gap-3 rounded-2xl border border-slate-100 bg-white p-2 text-left shadow-sm transition-all hover:-translate-y-0.5 hover:border-slate-200 hover:shadow-md"
            >
              <SmartImage src={d.gallery.beaches[0].url.replace('w=1200', 'w=300')} alt={d.name} className="h-16 w-20 shrink-0 rounded-xl" compact />
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5">
                  <span className="truncate font-bold text-slate-900">{d.name}</span>
                  {isWishlisted(d.id) && <Heart className="h-3.5 w-3.5 shrink-0 fill-rose-500 text-rose-500" />}
                </div>
                <div className="truncate text-xs text-slate-500">{d.tagline}</div>
                <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[11px]">
                  <span className="font-semibold" style={{ color: REGION_COLOR[d.region] }}>{REGION_LABEL[d.region]}</span>
                  <span className="flex items-center gap-1 rounded-full px-1.5 font-semibold" style={{ background: `${SEASON_COLOR[s]}1f`, color: SEASON_COLOR[s] }}>
                    <span className="h-1.5 w-1.5 rounded-full" style={{ background: SEASON_COLOR[s] }} />
                    {SEASON_LABEL[s]}
                  </span>
                  <span className="font-bold text-amber-700">{BUDGET_LABEL[d.budget]}</span>
                  <span>{d.vibes.map((v) => VIBE_EMOJI[v]).join(' ')}</span>
                </div>
              </div>
              <ChevronRight className="h-4 w-4 shrink-0 text-slate-300 transition-transform group-hover:translate-x-0.5 group-hover:text-slate-500" />
            </motion.button>
          );
        })}
        {list.length === 0 && (
          <div className="rounded-2xl border border-dashed border-slate-300 p-6 text-center text-sm text-slate-500">
            Keine Destination passt zu allen Filtern. Lockere Vibe oder Budget etwas. 🌴
          </div>
        )}
      </div>
    </div>
  );
}
