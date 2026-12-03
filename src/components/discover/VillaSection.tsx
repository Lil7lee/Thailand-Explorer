import { CalendarCheck, ExternalLink, Home, MapPin, Sparkles, Users } from 'lucide-react';
import { useTrip } from '../../context/TripContext';
import { eur, thb } from '../../data/destinations';
import { airbnbSearchUrl } from '../../data/airbnb';
import { villaNight } from '../../budget';
import { buildLegs, fmtDate } from '../trip/tripMath';
import type { Destination } from '../../types';

interface Props {
  dest: Destination;
  /** Index der ersten Villen-Gegend in dest.subSpots */
  onArea: (subSpotIndex: number) => void;
}

export default function VillaSection({ dest, onArea }: Props) {
  const { budget, route } = useTrip();
  const v = dest.villas;
  if (!v) return null;

  const toEur = (n: number) => eur(n / budget.eurRate);
  const typical = villaNight(dest)!;
  const persons = Math.max(1, budget.persons);
  // Schlafzimmer: grob 2 Personen pro Zimmer, im Rahmen des typischen Angebots
  const minBedrooms = Math.min(v.bedrooms[1], Math.max(v.bedrooms[0], Math.ceil(persons / 2)));

  // Reisedaten übernehmen, falls die Insel in der Route ist
  const leg = buildLegs(route, budget.startDate).find((l) => l.dest.id === dest.id);
  const checkin = leg?.arrival;
  const checkout = leg ? new Date(leg.arrival.getTime() + leg.stop.nights * 86_400_000) : undefined;

  const url = airbnbSearchUrl(dest, {
    persons,
    minBedrooms,
    minPriceEur: (v.priceRange[0] / budget.eurRate) * 0.8,
    checkin,
    checkout,
  });

  const firstVillaIdx = dest.subSpots.findIndex((s) => s.type === 'villa');

  return (
    <div className="overflow-hidden rounded-2xl border border-amber-200 bg-gradient-to-br from-amber-50 via-white to-white">
      <div className="p-4">
        <p className="text-sm leading-relaxed text-slate-700">{v.summary}</p>

        <div className="mt-3 grid grid-cols-2 gap-2">
          <div className="rounded-xl bg-white p-2.5 ring-1 ring-amber-100">
            <div className="text-[10px] font-bold uppercase tracking-wide text-amber-700">Pro Nacht (Villa)</div>
            <div className="text-base font-extrabold tabular-nums text-slate-900">
              {toEur(v.priceRange[0])} – {toEur(v.priceRange[1])}
            </div>
            <div className="text-[11px] tabular-nums text-slate-500">{thb(v.priceRange[0])} – {thb(v.priceRange[1])}</div>
          </div>
          <div className="rounded-xl bg-white p-2.5 ring-1 ring-amber-100">
            <div className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wide text-amber-700">
              <Users className="h-3 w-3" /> Bei {persons} Pers.
            </div>
            <div className="text-base font-extrabold tabular-nums text-slate-900">{toEur(typical / persons)}</div>
            <div className="text-[11px] text-slate-500">pro Person & Nacht (typ. Villa {toEur(typical)})</div>
          </div>
        </div>

        <div className="mt-3 flex flex-wrap gap-1.5">
          <span className="flex items-center gap-1 rounded-full bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 ring-1 ring-slate-200">
            <Home className="h-3 w-3 text-amber-600" /> {v.bedrooms[0]}–{v.bedrooms[1]} Schlafzimmer
          </span>
          {v.features.map((f) => (
            <span key={f} className="flex items-center gap-1 rounded-full bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 ring-1 ring-slate-200">
              <Sparkles className="h-3 w-3 text-amber-500" /> {f}
            </span>
          ))}
        </div>

        <div className="mt-3 space-y-1">
          {v.areas.map((a, i) => (
            <button
              key={a.name}
              onClick={() => firstVillaIdx >= 0 && onArea(firstVillaIdx + i)}
              className="flex w-full items-start gap-2 rounded-lg px-1.5 py-1.5 text-left hover:bg-amber-50"
            >
              <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600" />
              <span>
                <span className="block text-[13px] font-semibold text-slate-900">{a.name.replace(/^Villen /, '')}</span>
                <span className="block text-xs text-slate-500">{a.note}</span>
              </span>
            </button>
          ))}
        </div>
      </div>

      <a
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        className="flex items-center justify-center gap-2 bg-[#ff385c] px-4 py-3 text-sm font-bold text-white transition-colors hover:bg-[#e31c5f]"
      >
        Pool-Villen auf Airbnb ansehen <ExternalLink className="h-4 w-4" />
      </a>
      <div className="flex items-center justify-center gap-1.5 bg-rose-50 px-3 py-1.5 text-[11px] text-rose-900">
        <CalendarCheck className="h-3 w-3" />
        {checkin && checkout
          ? `Mit deinen Reisedaten: ${fmtDate(checkin)} – ${fmtDate(checkout)}, ${persons} Pers., ab ${minBedrooms} Schlafzimmer`
          : `${persons} Pers., ab ${minBedrooms} Schlafzimmer, mit Pool – zur Route hinzufügen für passende Daten`}
      </div>
    </div>
  );
}
