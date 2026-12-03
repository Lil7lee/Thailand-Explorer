import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CalendarDays, ChevronDown, Route, SlidersHorizontal, Sun, X } from 'lucide-react';
import { BUDGET_LABEL, MONTHS, MONTHS_LONG, VIBE_EMOJI, VIBE_LABEL } from '../../data/destinations';
import type { Filters } from '../../filters';
import type { BudgetLevel, Vibe } from '../../types';

interface Props {
  filters: Filters;
  onChange: (f: Filters) => void;
  showRoute: boolean;
  onToggleRoute: () => void;
}

const VIBES = Object.keys(VIBE_LABEL) as Vibe[];
const BUDGETS: BudgetLevel[] = [1, 2, 3];

function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      className={`shrink-0 rounded-full border px-3 py-1 text-xs font-semibold transition-all ${
        active
          ? 'border-slate-900 bg-slate-900 text-white shadow-sm'
          : 'border-slate-200 bg-white text-slate-600 hover:border-slate-400 hover:text-slate-900'
      }`}
    >
      {children}
    </button>
  );
}

export default function FilterBar({ filters, onChange, showRoute, onToggleRoute }: Props) {
  const [open, setOpen] = useState(false);
  const monthsRef = useRef<HTMLDivElement>(null);

  // Gewählten Monat in der (auf dem Handy scrollbaren) Leiste mittig zeigen
  useEffect(() => {
    const box = monthsRef.current;
    const btn = box?.children[filters.month] as HTMLElement | undefined;
    if (box && btn) box.scrollTo({ left: btn.offsetLeft - box.clientWidth / 2 + btn.clientWidth / 2, behavior: 'smooth' });
  }, [filters.month]);
  const toggle = <T,>(list: T[], v: T) => (list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);
  const activeCount = filters.vibes.length + filters.budgets.length + (filters.onlyGoodSeason ? 1 : 0);

  return (
    <div className="pointer-events-none absolute inset-x-0 top-0 z-[600] p-2 sm:p-3">
      <div data-map-overlay="top" className="pointer-events-auto rounded-2xl border border-slate-200/70 bg-white/95 shadow-xl shadow-slate-900/10">
        {/* Monatsleiste */}
        <div className="flex items-center gap-2 px-3 pt-2.5 pb-2">
          <CalendarDays className="h-4 w-4 shrink-0 text-cyan-600" />
          <span className="hidden shrink-0 text-xs font-bold text-slate-700 sm:inline">Reisemonat</span>
          <div ref={monthsRef} className="no-scrollbar relative flex flex-1 gap-1 overflow-x-auto">
            {MONTHS.map((m, i) => (
              <button
                key={m}
                title={MONTHS_LONG[i]}
                onClick={() => onChange({ ...filters, month: i })}
                className={`relative shrink-0 rounded-lg px-2 py-1 text-xs font-semibold transition-colors ${
                  filters.month === i ? 'text-white' : 'text-slate-500 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                {filters.month === i && (
                  <motion.span layoutId="month-pill" className="absolute inset-0 rounded-lg bg-cyan-600" transition={{ type: 'spring', stiffness: 500, damping: 35 }} />
                )}
                <span className="relative">{m}</span>
              </button>
            ))}
          </div>
          <button
            onClick={() => setOpen((o) => !o)}
            className={`flex shrink-0 items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold hover:bg-slate-100 ${open ? 'bg-slate-100 text-slate-900' : 'text-slate-600'}`}
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Filter</span>
            {activeCount > 0 && <span className="grid h-4 min-w-4 place-items-center rounded-full bg-orange-500 px-1 text-[10px] text-white">{activeCount}</span>}
            <ChevronDown className={`h-3.5 w-3.5 transition-transform ${open ? 'rotate-180' : ''}`} />
          </button>
        </div>

        <AnimatePresence initial={false}>
          {open && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden"
            >
              <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto border-t border-slate-100 px-3 py-2">
                <span className="shrink-0 pr-1 text-[11px] font-bold uppercase tracking-wide text-slate-400">Vibe</span>
                {VIBES.map((v) => (
                  <Chip key={v} active={filters.vibes.includes(v)} onClick={() => onChange({ ...filters, vibes: toggle(filters.vibes, v) })}>
                    {VIBE_EMOJI[v]} {VIBE_LABEL[v]}
                  </Chip>
                ))}
              </div>
              <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto border-t border-slate-100 px-3 py-2">
                <span className="shrink-0 pr-1 text-[11px] font-bold uppercase tracking-wide text-slate-400">Budget</span>
                {BUDGETS.map((b) => (
                  <Chip key={b} active={filters.budgets.includes(b)} onClick={() => onChange({ ...filters, budgets: toggle(filters.budgets, b) })}>
                    {BUDGET_LABEL[b]}
                  </Chip>
                ))}
                <span className="mx-1 h-5 w-px shrink-0 bg-slate-200" />
                <Chip active={filters.onlyGoodSeason} onClick={() => onChange({ ...filters, onlyGoodSeason: !filters.onlyGoodSeason })}>
                  <Sun className="mr-1 inline h-3 w-3" />
                  Keine Regenzeit
                </Chip>
                <Chip active={showRoute} onClick={onToggleRoute}>
                  <Route className="mr-1 inline h-3 w-3" />
                  Route zeigen
                </Chip>
                {activeCount > 0 && (
                  <button
                    onClick={() => onChange({ ...filters, vibes: [], budgets: [], onlyGoodSeason: false })}
                    className="flex shrink-0 items-center gap-1 px-2 text-xs font-semibold text-slate-500 hover:text-red-600"
                  >
                    <X className="h-3 w-3" /> Zurücksetzen
                  </button>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
