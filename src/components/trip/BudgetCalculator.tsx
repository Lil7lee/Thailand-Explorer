import { motion } from 'framer-motion';
import { Calculator, Plane, Users, Wallet } from 'lucide-react';
import { useTrip } from '../../context/TripContext';
import { eur } from '../../data/destinations';
import { STYLE_DESC, STYLE_LABEL } from '../../budget';
import { buildLegs, computeBudget } from './tripMath';
import type { TravelStyle } from '../../types';

function NumberField({ label, value, onChange, suffix, step = 1, min = 0, icon }: {
  label: string; value: number; onChange: (n: number) => void; suffix?: string; step?: number; min?: number; icon?: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-1 flex items-center gap-1 text-[11px] font-bold uppercase tracking-wide text-slate-400">{icon}{label}</span>
      <div className="flex items-center rounded-xl border border-slate-200 bg-white px-3 focus-within:border-cyan-500 focus-within:ring-2 focus-within:ring-cyan-100">
        <input
          type="number"
          value={value}
          min={min}
          step={step}
          onChange={(e) => onChange(Math.max(min, Number(e.target.value) || 0))}
          className="w-full bg-transparent py-2 text-sm font-semibold tabular-nums text-slate-900 outline-none"
        />
        {suffix && <span className="text-xs text-slate-400">{suffix}</span>}
      </div>
    </label>
  );
}

export default function BudgetCalculator() {
  const { route, budget, setBudget } = useTrip();
  const legs = buildLegs(route, budget.startDate);
  const result = computeBudget(legs, budget);
  const styles: TravelStyle[] = ['backpacker', 'mid', 'luxury', 'villa'];
  const compare = styles.map((s) => ({ s, total: computeBudget(legs, { ...budget, style: s }).total }));

  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
      <h2 className="mb-1 flex items-center gap-2 text-lg font-extrabold text-slate-900">
        <Calculator className="h-5 w-5 text-cyan-600" /> Budget-Rechner
      </h2>
      <p className="mb-4 text-sm text-slate-500">Basierend auf deiner Route und den Preisen vor Ort.</p>

      <div className="mb-3 grid grid-cols-4 gap-1 rounded-2xl bg-slate-100 p-1">
        {styles.map((s) => (
          <button
            key={s}
            onClick={() => setBudget({ style: s })}
            className={`relative rounded-xl px-2 py-2 text-xs font-bold transition-colors ${budget.style === s ? 'text-slate-900' : 'text-slate-500 hover:text-slate-800'}`}
          >
            {budget.style === s && <motion.span layoutId="style-pill" className="absolute inset-0 rounded-xl bg-white shadow" />}
            <span className="relative">{STYLE_LABEL[s]}</span>
          </button>
        ))}
      </div>
      <p className="mb-4 text-center text-[11px] text-slate-500">
        {STYLE_DESC[budget.style]}
        {budget.style === 'villa' && ' · Wo es kaum Villen gibt (Railay, Phi Phi, Lipe, Samet), rechnet der Planer mit einem Luxus-Resort.'}
      </p>

      <div className="mb-5 grid grid-cols-2 gap-2.5">
        <NumberField label="Personen" icon={<Users className="h-3 w-3" />} value={budget.persons} min={1} onChange={(n) => setBudget({ persons: Math.min(12, n) })} />
        <NumberField label="Flug p. P." icon={<Plane className="h-3 w-3" />} value={budget.flightPerPerson} step={50} suffix="€" onChange={(n) => setBudget({ flightPerPerson: n })} />
        <NumberField label="Kurs 1 € =" value={budget.eurRate} step={0.1} min={1} suffix="฿" onChange={(n) => setBudget({ eurRate: n })} />
        <NumberField label="Puffer" value={budget.bufferPercent} step={5} suffix="%" onChange={(n) => setBudget({ bufferPercent: Math.min(50, n) })} />
      </div>

      {route.length === 0 ? (
        <div className="rounded-2xl bg-slate-50 p-4 text-center text-sm text-slate-500">
          <Wallet className="mx-auto mb-2 h-6 w-6 text-slate-300" />
          Plane zuerst eine Route, um dein Budget zu sehen.
        </div>
      ) : (
        <>
          <div className="rounded-2xl bg-gradient-to-br from-cyan-600 to-teal-700 p-4 text-white shadow-lg shadow-cyan-700/20">
            <div className="text-xs font-semibold uppercase tracking-wide text-white/70">Gesamtbudget · {result.nights} Nächte</div>
            <motion.div key={Math.round(result.total)} initial={{ opacity: 0.4, y: 4 }} animate={{ opacity: 1, y: 0 }} className="text-4xl font-extrabold tabular-nums">
              {eur(result.total)}
            </motion.div>
            <div className="mt-1 flex flex-wrap gap-x-4 text-sm text-white/80">
              <span><b className="text-white">{eur(result.perPerson)}</b> pro Person</span>
              <span><b className="text-white">{eur(result.perDay)}</b> / Tag p. P. vor Ort</span>
            </div>
            <div className="mt-4 flex h-2.5 overflow-hidden rounded-full bg-white/20">
              {result.parts.map((p) => (
                <motion.div
                  key={p.key}
                  style={{ background: p.color }}
                  initial={{ width: 0 }}
                  animate={{ width: `${(p.eur / result.total) * 100}%` }}
                  transition={{ duration: 0.5 }}
                  title={p.label}
                />
              ))}
            </div>
          </div>

          <div className="mt-3 space-y-1">
            {result.parts.map((p) => (
              <div key={p.key} className="flex items-center gap-2 px-1 py-1 text-sm">
                <span className="h-2.5 w-2.5 rounded-full" style={{ background: p.color }} />
                <span className="flex-1 text-slate-600">{p.label}</span>
                <span className="font-semibold tabular-nums text-slate-900">{eur(p.eur)}</span>
              </div>
            ))}
          </div>

          <div className="mt-4 border-t border-slate-100 pt-3">
            <p className="mb-2 text-[11px] font-bold uppercase tracking-wide text-slate-400">Vergleich Reisestil (gesamt)</p>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {compare.map(({ s, total }) => (
                <button
                  key={s}
                  onClick={() => setBudget({ style: s })}
                  className={`rounded-xl p-2 text-center transition-colors ${budget.style === s ? 'bg-slate-900 text-white' : 'bg-slate-50 text-slate-700 hover:bg-slate-100'}`}
                >
                  <div className="text-[11px] opacity-70">{STYLE_LABEL[s]}</div>
                  <div className="text-sm font-bold tabular-nums">{eur(total)}</div>
                </button>
              ))}
            </div>
            <p className="mt-3 text-[11px] text-slate-400">
              Transfers: ca. {result.transferHours.toLocaleString('de-DE', { maximumFractionDigits: 1 })} h Reisezeit. Alle Werte sind Schätzungen.
            </p>
          </div>
        </>
      )}
    </div>
  );
}
