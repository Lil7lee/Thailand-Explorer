import { useState } from 'react';
import { motion } from 'framer-motion';
import { BedDouble, Beer, Bike, Home, Hotel, Palmtree, Soup, Sparkles, UtensilsCrossed } from 'lucide-react';
import { useTrip } from '../../context/TripContext';
import { eur, thb } from '../../data/destinations';
import { STYLE_LABEL, dailyCost, villaNight } from '../../budget';
import type { Destination, TravelStyle } from '../../types';

export default function PriceCheck({ dest }: { dest: Destination }) {
  const { budget } = useTrip();
  const [style, setStyle] = useState<TravelStyle>(budget.style);
  const p = dest.prices;
  const toEur = (n: number) => eur(n / budget.eurRate);

  const rows = [
    { icon: BedDouble, label: 'Hostel (Bett im Dorm)', value: p.hostel },
    { icon: Hotel, label: 'Mittelklasse-Hotel (DZ)', value: p.midHotel },
    { icon: Palmtree, label: 'Luxus-Resort (DZ)', value: p.luxury },
    ...(villaNight(dest) ? [{ icon: Home, label: 'Pool-Villa (ganze Villa)', value: villaNight(dest)! }] : []),
    { icon: Soup, label: 'Streetfood-Gericht', value: p.streetFood },
    { icon: UtensilsCrossed, label: 'Restaurant-Dinner', value: p.restaurant },
    { icon: Beer, label: 'Bier (Chang/Leo, groß)', value: p.beer },
    ...(p.scooter ? [{ icon: Bike, label: 'Scooter-Miete / Tag', value: p.scooter }] : []),
    { icon: Sparkles, label: p.activity.label, value: p.activity.price },
  ];

  const styles: TravelStyle[] = dest.villas ? ['backpacker', 'mid', 'luxury', 'villa'] : ['backpacker', 'mid', 'luxury'];
  const costs = Object.fromEntries((['backpacker', 'mid', 'luxury', 'villa'] as TravelStyle[]).map((s) => [s, dailyCost(dest, s, budget.persons)])) as Record<TravelStyle, ReturnType<typeof dailyCost>>;
  const max = Math.max(...styles.map((s) => costs[s].total));
  const c = costs[styles.includes(style) ? style : 'luxury'];

  return (
    <div className="space-y-3">
      <div className="overflow-hidden rounded-2xl border border-slate-200">
        {rows.map(({ icon: Icon, label, value }, i) => (
          <div key={label} className={`flex items-center gap-3 px-3 py-2 text-sm ${i % 2 ? 'bg-slate-50/70' : 'bg-white'}`}>
            <Icon className="h-4 w-4 shrink-0 text-slate-400" />
            <span className="flex-1 text-slate-700">{label}</span>
            <span className="font-semibold tabular-nums text-slate-900">{thb(value)}</span>
            <span className="w-14 text-right text-xs tabular-nums text-slate-500">{toEur(value)}</span>
          </div>
        ))}
        {!p.scooter && (
          <div className="bg-amber-50 px-3 py-2 text-xs text-amber-800">🛶 Keine Straßen für Scooter – Wege zu Fuß oder per Longtail-Boot.</div>
        )}
      </div>

      <div className="rounded-2xl bg-gradient-to-br from-slate-900 to-slate-800 p-4 text-white">
        <div className="mb-3 flex items-center justify-between gap-2">
          <span className="text-xs font-bold uppercase tracking-wide text-white/60">Tagesbudget p. P.</span>
          <div className="flex rounded-full bg-white/10 p-0.5">
            {styles.map((s) => (
              <button
                key={s}
                onClick={() => setStyle(s)}
                className={`rounded-full px-2 py-1 text-[11px] font-semibold transition-colors ${(styles.includes(style) ? style : 'luxury') === s ? 'bg-white text-slate-900' : 'text-white/70 hover:text-white'}`}
              >
                {STYLE_LABEL[s]}
              </button>
            ))}
          </div>
        </div>
        <div className="flex items-baseline gap-2">
          <span className="text-3xl font-extrabold tabular-nums">{toEur(c.total)}</span>
          <span className="text-sm text-white/60">≈ {thb(c.total)}</span>
        </div>
        <div className="mt-3 space-y-1.5">
          {styles.map((s) => (
            <div key={s} className="flex items-center gap-2 text-[11px]">
              <span className={`w-20 ${s === style ? 'font-bold text-white' : 'text-white/50'}`}>{STYLE_LABEL[s]}</span>
              <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/10">
                <motion.div
                  className={`h-full rounded-full ${s === style ? 'bg-cyan-400' : 'bg-white/30'}`}
                  initial={{ width: 0 }}
                  animate={{ width: `${(costs[s].total / max) * 100}%` }}
                  transition={{ duration: 0.6 }}
                />
              </div>
              <span className="w-12 text-right tabular-nums text-white/70">{toEur(costs[s].total)}</span>
            </div>
          ))}
        </div>
        <p className="mt-3 text-[11px] leading-snug text-white/50">
          Unterkunft {toEur(c.stay)} · Essen & Drinks {toEur(c.food)} · Transport & Extras {toEur(c.extra)} — bei {budget.persons} Pers., Kurs 1 € = {budget.eurRate} ฿
        </p>
      </div>
    </div>
  );
}
