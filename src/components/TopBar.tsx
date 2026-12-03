import { motion } from 'framer-motion';
import { BookOpen, Map, Route } from 'lucide-react';
import { useTrip } from '../context/TripContext';
import type { View } from '../types';

const TABS: { id: View; label: string; short: string; icon: typeof Map }[] = [
  { id: 'discover', label: 'Entdecken', short: 'Karte', icon: Map },
  { id: 'trip', label: 'Mein Trip & Route', short: 'Trip', icon: Route },
  { id: 'guide', label: 'Urlaubs-Guide', short: 'Guide', icon: BookOpen },
];

export default function TopBar({ view, onChange }: { view: View; onChange: (v: View) => void }) {
  const { wishlist, route } = useTrip();
  const badge = wishlist.length + route.length;

  return (
    <header className="z-[1100] flex h-14 shrink-0 items-center justify-between gap-3 border-b border-slate-200/80 bg-white/85 px-3 backdrop-blur-md sm:px-5">
      <div className="flex min-w-0 items-center gap-2.5">
        <div className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-cyan-400 to-teal-600 text-lg shadow-md shadow-cyan-500/30">
          🏝️
        </div>
        <div className="hidden min-w-0 leading-tight sm:block">
          <div className="truncate text-[15px] font-extrabold tracking-tight text-slate-900">Thailand Island Explorer</div>
          <div className="text-[11px] font-medium text-slate-500">Inseln vergleichen · Route planen · Tipps</div>
        </div>
      </div>

      <nav className="flex items-center gap-1 rounded-full bg-slate-100 p-1">
        {TABS.map(({ id, label, short, icon: Icon }) => {
          const active = view === id;
          return (
            <button
              key={id}
              onClick={() => onChange(id)}
              className={`relative flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-semibold transition-colors sm:px-4 ${
                active ? 'text-white' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {active && (
                <motion.span
                  layoutId="tab-pill"
                  className="absolute inset-0 rounded-full bg-slate-900 shadow"
                  transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                />
              )}
              <Icon className="relative h-4 w-4" />
              <span className="relative hidden md:inline">{label}</span>
              <span className="relative md:hidden">{short}</span>
              {id === 'trip' && badge > 0 && (
                <span className="relative ml-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-orange-500 px-1 text-[10px] font-bold text-white">
                  {badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>
    </header>
  );
}
