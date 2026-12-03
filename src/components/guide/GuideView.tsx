import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertTriangle, CheckCircle2, ChevronDown, Circle, Languages, Phone, Search, CloudSun, Backpack } from 'lucide-react';
import { CLIMATE_NOTES, EMERGENCY, GUIDE_SECTIONS, PACKING_LIST, PHRASES } from '../../data/guide';
import { DESTINATIONS, MONTHS, SEASON_COLOR, SEASON_LABEL } from '../../data/destinations';
import { useTrip } from '../../context/TripContext';
import type { Season } from '../../types';

const EXTRA_NAV = [
  { id: 'reisezeit', title: 'Reisezeit', emoji: '🌦️' },
  { id: 'packliste', title: 'Packliste', emoji: '🎒' },
  { id: 'phrasen', title: 'Thai-Phrasen', emoji: '🗣️' },
  { id: 'notfall', title: 'Notfall', emoji: '🆘' },
];

export default function GuideView() {
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState<string[]>(['einreise']);
  const q = query.trim().toLowerCase();

  const sections = useMemo(() => {
    if (!q) return GUIDE_SECTIONS;
    return GUIDE_SECTIONS.map((s) => ({
      ...s,
      tips: s.tips.filter((t) => `${t.title} ${t.text} ${s.title}`.toLowerCase().includes(q)),
    })).filter((s) => s.tips.length);
  }, [q]);

  const isOpen = (id: string) => !!q || open.includes(id);
  const toggle = (id: string) => setOpen((o) => (o.includes(id) ? o.filter((x) => x !== id) : [...o, id]));
  const jump = (id: string) => {
    if (!open.includes(id)) setOpen((o) => [...o, id]);
    setTimeout(() => document.getElementById(`g-${id}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 50);
  };

  return (
    <div className="scrollbar-thin h-full overflow-y-auto" id="guide-scroll">
      <div className="mx-auto max-w-6xl px-3 py-5 sm:px-6 sm:py-8">
        <div className="mb-6 overflow-hidden rounded-3xl bg-gradient-to-br from-teal-600 via-cyan-600 to-sky-700 p-6 text-white shadow-lg sm:p-8">
          <div className="text-xs font-bold uppercase tracking-widest text-white/70">Survival- & Praxis-Guide</div>
          <h1 className="mt-1 text-2xl font-extrabold tracking-tight sm:text-3xl">Thailand – das Wichtigste kompakt</h1>
          <p className="mt-2 max-w-2xl text-sm text-white/80">Einreise, Geld, Transport, Etikette und Sicherheit auf einen Blick. Stand: Ende 2026 – Einreiseregeln bitte vor Abflug beim Auswärtigen Amt prüfen.</p>
          <div className="relative mt-5 max-w-md">
            <Search className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Suchen, z. B. „Scooter“, „ATM“, „Tempel“ …"
              className="w-full rounded-xl bg-white py-2.5 pr-3 pl-9 text-sm text-slate-900 shadow outline-none placeholder:text-slate-400 focus:ring-4 focus:ring-white/30"
            />
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-[200px_1fr]">
          <nav className="no-scrollbar flex gap-1.5 overflow-x-auto lg:sticky lg:top-4 lg:flex-col lg:self-start lg:overflow-visible">
            {[...GUIDE_SECTIONS, ...EXTRA_NAV].map((s) => (
              <button key={s.id} onClick={() => jump(s.id)} className="shrink-0 rounded-xl px-3 py-2 text-left text-sm font-semibold text-slate-600 hover:bg-white hover:text-slate-900 hover:shadow-sm">
                <span className="mr-1.5">{s.emoji}</span>{s.title}
              </button>
            ))}
          </nav>

          <div className="min-w-0 space-y-3">
            {sections.map((s) => (
              <div key={s.id} id={`g-${s.id}`} className="scroll-mt-4 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                <button onClick={() => toggle(s.id)} className="flex w-full items-center gap-3 px-4 py-3.5 text-left sm:px-5">
                  <span className="text-2xl">{s.emoji}</span>
                  <span className="flex-1">
                    <span className="block font-bold text-slate-900">{s.title}</span>
                    <span className="block text-xs text-slate-500">{s.tips.length} Tipps</span>
                  </span>
                  <ChevronDown className={`h-4 w-4 text-slate-400 transition-transform ${isOpen(s.id) ? 'rotate-180' : ''}`} />
                </button>
                <AnimatePresence initial={false}>
                  {isOpen(s.id) && (
                    <motion.div initial={{ height: 0 }} animate={{ height: 'auto' }} exit={{ height: 0 }} className="overflow-hidden">
                      <div className="border-t border-slate-100 px-4 pt-3 pb-4 sm:px-5">
                        <p className="mb-3 text-sm text-slate-600">{s.intro}</p>
                        <div className="grid gap-2 sm:grid-cols-2">
                          {s.tips.map((t) => (
                            <div key={t.title} className={`rounded-xl p-3 ${t.warn ? 'bg-amber-50 ring-1 ring-amber-200' : 'bg-slate-50'}`}>
                              <div className="mb-0.5 flex items-center gap-1.5 text-sm font-bold text-slate-900">
                                {t.warn && <AlertTriangle className="h-3.5 w-3.5 text-amber-600" />}
                                {t.title}
                              </div>
                              <p className="text-[13px] leading-relaxed text-slate-600">{t.text}</p>
                            </div>
                          ))}
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ))}
            {q && sections.length === 0 && <p className="rounded-2xl bg-white p-6 text-center text-sm text-slate-500">Keine Treffer für „{query}“.</p>}

            {!q && (
              <>
                <ClimateCard />
                <PackingCard />
                <div className="grid gap-3 md:grid-cols-2">
                  <PhrasesCard />
                  <EmergencyCard />
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function Card({ id, title, icon, children }: { id: string; title: string; icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <div id={`g-${id}`} className="scroll-mt-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
      <h3 className="mb-3 flex items-center gap-2 font-bold text-slate-900">{icon}{title}</h3>
      {children}
    </div>
  );
}

function ClimateCard() {
  const islands = DESTINATIONS;
  return (
    <Card id="reisezeit" title="Reisezeit nach Region" icon={<CloudSun className="h-5 w-5 text-amber-500" />}>
      <div className="mb-4 grid gap-2 sm:grid-cols-2">
        {CLIMATE_NOTES.map((c) => (
          <div key={c.region} className="rounded-xl bg-slate-50 p-3 text-[13px]">
            <div className="font-bold text-slate-900">{c.region}</div>
            <div className="text-emerald-700">☀️ Beste Zeit: {c.best}</div>
            <div className="text-slate-500">🌧️ {c.rain}</div>
          </div>
        ))}
      </div>
      <div className="scrollbar-thin overflow-x-auto">
        <table className="w-full min-w-[560px] border-separate border-spacing-0.5 text-[11px]">
          <thead>
            <tr>
              <th className="text-left font-semibold text-slate-400">Destination</th>
              {MONTHS.map((m) => <th key={m} className="font-semibold text-slate-400">{m}</th>)}
            </tr>
          </thead>
          <tbody>
            {islands.map((d) => (
              <tr key={d.id}>
                <td className="pr-2 font-semibold whitespace-nowrap text-slate-700">{d.name}</td>
                {d.seasons.map((s, i) => (
                  <td key={i} title={SEASON_LABEL[s]} className="h-5 rounded" style={{ background: SEASON_COLOR[s], opacity: 0.8 }} />
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="mt-2 flex gap-3 text-[11px] text-slate-500">
        {(Object.keys(SEASON_COLOR) as Season[]).map((s) => (
          <span key={s} className="flex items-center gap-1"><span className="h-2 w-2 rounded-full" style={{ background: SEASON_COLOR[s] }} />{SEASON_LABEL[s]}</span>
        ))}
      </div>
    </Card>
  );
}

function PackingCard() {
  const { packed, togglePacked } = useTrip();
  const all = PACKING_LIST.flatMap((c) => c.items);
  const done = all.filter((i) => packed.includes(i)).length;
  return (
    <Card id="packliste" title="Packliste" icon={<Backpack className="h-5 w-5 text-cyan-600" />}>
      <div className="mb-3 flex items-center gap-3">
        <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-100">
          <motion.div className="h-full rounded-full bg-emerald-500" animate={{ width: `${(done / all.length) * 100}%` }} />
        </div>
        <span className="text-xs font-bold tabular-nums text-slate-600">{done}/{all.length}</span>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {PACKING_LIST.map((c) => (
          <div key={c.category}>
            <div className="mb-1.5 text-[11px] font-bold uppercase tracking-wide text-slate-400">{c.category}</div>
            <ul className="space-y-0.5">
              {c.items.map((item) => {
                const checked = packed.includes(item);
                return (
                  <li key={item}>
                    <button onClick={() => togglePacked(item)} className="flex w-full items-start gap-2 rounded-lg px-1.5 py-1 text-left text-[13px] hover:bg-slate-50">
                      {checked ? <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" /> : <Circle className="mt-0.5 h-4 w-4 shrink-0 text-slate-300" />}
                      <span className={checked ? 'text-slate-400 line-through' : 'text-slate-700'}>{item}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>
    </Card>
  );
}

function PhrasesCard() {
  return (
    <Card id="phrasen" title="Thai-Phrasen" icon={<Languages className="h-5 w-5 text-violet-500" />}>
      <p className="mb-2 text-xs text-slate-500">Männer enden höflich mit „khrap“, Frauen mit „kha“.</p>
      <div className="divide-y divide-slate-100">
        {PHRASES.map((p) => (
          <div key={p.de} className="flex items-center justify-between gap-3 py-1.5 text-[13px]">
            <span className="text-slate-600">{p.de}</span>
            <span className="text-right">
              <span className="block font-semibold text-slate-900">{p.say}</span>
              <span className="block text-[11px] text-slate-400">{p.th}</span>
            </span>
          </div>
        ))}
      </div>
    </Card>
  );
}

function EmergencyCard() {
  return (
    <Card id="notfall" title="Notrufnummern" icon={<Phone className="h-5 w-5 text-rose-500" />}>
      <div className="space-y-1.5">
        {EMERGENCY.map((e) => (
          <a key={e.number} href={`tel:${e.number.replace(/\s/g, '')}`} className="flex items-center justify-between rounded-xl bg-rose-50/60 px-3 py-2 text-[13px] hover:bg-rose-50">
            <span className="text-slate-700">{e.label}</span>
            <span className="font-bold tabular-nums text-rose-600">{e.number}</span>
          </a>
        ))}
      </div>
      <p className="mt-3 text-[11px] text-slate-400">Tipp: Registriere dich in der Krisenvorsorgeliste „Elefand“ des Auswärtigen Amts.</p>
    </Card>
  );
}
