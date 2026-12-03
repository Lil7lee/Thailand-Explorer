import { motion } from 'framer-motion';
import { Check, Heart, MapPin, Moon, Navigation, Plus, Ship, ThumbsDown, ThumbsUp, X } from 'lucide-react';
import Gallery from './Gallery';
import PriceCheck from './PriceCheck';
import VillaSection from './VillaSection';
import { useTrip } from '../../context/TripContext';
import {
  BUDGET_LABEL, MONTHS, MONTHS_LONG, REGION_COLOR, REGION_LABEL, SEASON_COLOR, SEASON_LABEL, SUBSPOT_META, VIBE_EMOJI, VIBE_LABEL,
} from '../../data/destinations';
import type { Destination } from '../../types';

interface Props {
  dest: Destination;
  month: number;
  onClose: () => void;
  activeSpot: number | null;
  onSpot: (i: number | null) => void;
}

function Section({ title, children, icon }: { title: string; children: React.ReactNode; icon?: React.ReactNode }) {
  return (
    <section className="space-y-2.5">
      <h3 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-400">
        {icon}
        {title}
      </h3>
      {children}
    </section>
  );
}

export default function DetailDrawer({ dest, month, onClose, activeSpot, onSpot }: Props) {
  const { isWishlisted, toggleWishlist, isInRoute, addToRoute } = useTrip();
  const liked = isWishlisted(dest.id);
  const inRoute = isInRoute(dest.id);
  const season = dest.seasons[month];

  return (
    <div className="scrollbar-thin h-full overflow-y-auto">
      {/* Header */}
      <div className="sticky top-0 z-10 border-b border-slate-100 bg-white/90 px-5 pt-4 pb-3 backdrop-blur-md">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider" style={{ color: REGION_COLOR[dest.region] }}>
              <MapPin className="h-3 w-3" /> {REGION_LABEL[dest.region]}
            </div>
            <h2 className="truncate text-2xl font-extrabold tracking-tight text-slate-900">
              {dest.name} <span className="text-base font-medium text-slate-400">{dest.thaiName}</span>
            </h2>
            <p className="text-sm text-slate-500">{dest.tagline}</p>
          </div>
          <button onClick={onClose} aria-label="Schließen" className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-slate-100 text-slate-500 hover:bg-slate-200 hover:text-slate-900">
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-3 flex gap-2">
          <motion.button
            whileTap={{ scale: 0.94 }}
            onClick={() => toggleWishlist(dest.id)}
            className={`flex flex-1 items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-sm font-semibold transition-colors ${
              liked ? 'border-rose-200 bg-rose-50 text-rose-600' : 'border-slate-200 text-slate-700 hover:border-rose-300 hover:text-rose-600'
            }`}
          >
            <motion.span key={String(liked)} initial={{ scale: 0.4 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 500, damping: 15 }}>
              <Heart className={`h-4 w-4 ${liked ? 'fill-rose-500 text-rose-500' : ''}`} />
            </motion.span>
            {liked ? 'Auf der Merkliste' : 'Auf die Merkliste'}
          </motion.button>
          <motion.button
            whileTap={{ scale: 0.94 }}
            onClick={() => addToRoute(dest.id)}
            className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-slate-900 px-3 py-2 text-sm font-semibold text-white hover:bg-slate-700"
          >
            {inRoute ? <Check className="h-4 w-4 text-emerald-400" /> : <Plus className="h-4 w-4" />}
            {inRoute ? 'Erneut hinzufügen' : 'Zur Route hinzufügen'}
          </motion.button>
        </div>
      </div>

      <div className="space-y-6 px-5 py-5">
        {/* Warum hierher */}
        <div>
          <p className="text-[15px] leading-relaxed text-slate-700">
            <span className="font-bold text-slate-900">Warum hierher? </span>
            {dest.why}
          </p>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {dest.vibes.map((v) => (
              <span key={v} className="rounded-full bg-cyan-50 px-2.5 py-1 text-xs font-semibold text-cyan-800 ring-1 ring-cyan-100">
                {VIBE_EMOJI[v]} {VIBE_LABEL[v]}
              </span>
            ))}
            <span className="rounded-full bg-amber-50 px-2.5 py-1 text-xs font-bold text-amber-800 ring-1 ring-amber-100">{BUDGET_LABEL[dest.budget]}</span>
          </div>
        </div>

        <Gallery dest={dest} />

        {/* Reisezeit */}
        <Section title="Reisezeit">
          <div className="rounded-2xl border border-slate-200 p-3">
            <div className="mb-2 flex items-center justify-between text-sm">
              <span className="text-slate-600">{MONTHS_LONG[month]}:</span>
              <span className="flex items-center gap-1.5 font-bold" style={{ color: SEASON_COLOR[season] }}>
                <span className="h-2 w-2 rounded-full" style={{ background: SEASON_COLOR[season] }} />
                {SEASON_LABEL[season]}
              </span>
            </div>
            <div className="grid grid-cols-12 gap-0.5">
              {dest.seasons.map((s, i) => (
                <div key={i} className="text-center">
                  <div
                    className={`h-6 rounded ${i === month ? 'ring-2 ring-slate-900 ring-offset-1' : ''}`}
                    style={{ background: SEASON_COLOR[s], opacity: i === month ? 1 : 0.7 }}
                    title={`${MONTHS_LONG[i]}: ${SEASON_LABEL[s]}`}
                  />
                  <span className={`text-[9px] ${i === month ? 'font-bold text-slate-900' : 'text-slate-400'}`}>{MONTHS[i].slice(0, 1)}</span>
                </div>
              ))}
            </div>
          </div>
        </Section>

        {/* Sub-Spots */}
        <Section title={`Top-Spots (${dest.subSpots.filter((s) => s.type !== 'villa').length})`} icon={<Navigation className="h-3 w-3" />}>
          <div className="space-y-1.5">
            {dest.subSpots.map((s, i) => {
              if (s.type === 'villa') return null; // eigene Villen-Sektion
              const meta = SUBSPOT_META[s.type];
              const active = activeSpot === i;
              return (
                <button
                  key={s.name}
                  onClick={() => onSpot(active ? null : i)}
                  className={`flex w-full items-start gap-3 rounded-xl border p-2.5 text-left transition-all ${
                    active ? 'border-slate-900 bg-slate-50 shadow-sm' : 'border-slate-100 hover:border-slate-300'
                  }`}
                >
                  <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full text-sm" style={{ background: `${meta.color}1a`, boxShadow: `inset 0 0 0 2px ${meta.color}` }}>
                    {meta.emoji}
                  </span>
                  <span className="min-w-0">
                    <span className="block text-sm font-semibold text-slate-900">{s.name}</span>
                    <span className="block text-xs text-slate-500">{s.note}</span>
                  </span>
                </button>
              );
            })}
          </div>
        </Section>

        {/* Luxus-Villen */}
        {dest.villas && (
          <Section title="Luxus-Villen (Airbnb)" icon={<span>🏡</span>}>
            <VillaSection dest={dest} onArea={(i) => onSpot(i)} />
          </Section>
        )}

        {/* Preis-Check */}
        <Section title="Preis-Check (€ & THB)">
          <PriceCheck dest={dest} />
        </Section>

        {/* Pro/Contra */}
        <div className="grid grid-cols-2 gap-2">
          <div className="rounded-2xl bg-emerald-50 p-3">
            <div className="mb-1.5 flex items-center gap-1 text-xs font-bold text-emerald-700"><ThumbsUp className="h-3.5 w-3.5" /> Pro</div>
            <ul className="space-y-1 text-xs text-emerald-900">{dest.pros.map((p) => <li key={p}>• {p}</li>)}</ul>
          </div>
          <div className="rounded-2xl bg-rose-50 p-3">
            <div className="mb-1.5 flex items-center gap-1 text-xs font-bold text-rose-700"><ThumbsDown className="h-3.5 w-3.5" /> Contra</div>
            <ul className="space-y-1 text-xs text-rose-900">{dest.cons.map((p) => <li key={p}>• {p}</li>)}</ul>
          </div>
        </div>

        {/* Anreise */}
        <Section title="Anreise & Aufenthalt" icon={<Ship className="h-3 w-3" />}>
          <p className="text-sm leading-relaxed text-slate-700">{dest.gettingThere}</p>
          <p className="flex items-center gap-1.5 text-sm text-slate-700">
            <Moon className="h-4 w-4 text-indigo-500" /> Empfohlen: <b>{dest.recommendedNights[0]}–{dest.recommendedNights[1]} Nächte</b>
          </p>
        </Section>

        <p className="pb-4 text-[11px] text-slate-400">Preise sind Richtwerte (Hochsaison 2025/26) und schwanken je nach Saison und Lage.</p>
      </div>
    </div>
  );
}
