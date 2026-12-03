import { AnimatePresence, motion } from 'framer-motion';
import { Heart, MapPin, Plus, X } from 'lucide-react';
import { useTrip } from '../../context/TripContext';
import { BUDGET_LABEL, DEST_BY_ID, REGION_LABEL, VIBE_EMOJI } from '../../data/destinations';
import SmartImage from '../discover/SmartImage';

export default function Wishlist({ onOpen }: { onOpen: (id: string) => void }) {
  const { wishlist, toggleWishlist, addToRoute, isInRoute } = useTrip();
  const items = wishlist.map((id) => DEST_BY_ID[id]).filter(Boolean);

  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
      <h2 className="mb-1 flex items-center gap-2 text-lg font-extrabold text-slate-900">
        <Heart className="h-5 w-5 fill-rose-500 text-rose-500" /> Merkliste
        <span className="rounded-full bg-rose-50 px-2 text-xs font-bold text-rose-600">{items.length}</span>
      </h2>
      <p className="mb-4 text-sm text-slate-500">Deine Favoriten zum Vergleichen.</p>

      {items.length === 0 ? (
        <div className="rounded-2xl border-2 border-dashed border-slate-200 p-5 text-center text-sm text-slate-500">
          Tippe auf der Karte bei einer Insel auf ♡, um sie hier zu sammeln.
        </div>
      ) : (
        <div className="grid gap-2.5 sm:grid-cols-2">
          <AnimatePresence>
            {items.map((d) => (
              <motion.div
                key={d.id}
                layout
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className="group relative overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm"
              >
                <SmartImage src={d.gallery.beaches[0].url.replace('w=1200', 'w=500')} alt={d.name} className="h-24 w-full" />
                <button onClick={() => toggleWishlist(d.id)} aria-label="Entfernen" className="absolute top-2 right-2 grid h-7 w-7 place-items-center rounded-full bg-white/90 text-slate-500 shadow hover:text-rose-600">
                  <X className="h-3.5 w-3.5" />
                </button>
                <div className="p-3">
                  <div className="font-bold text-slate-900">{d.name}</div>
                  <div className="text-[11px] text-slate-500">
                    {REGION_LABEL[d.region]} · <b className="text-amber-700">{BUDGET_LABEL[d.budget]}</b> · {d.vibes.map((v) => VIBE_EMOJI[v]).join(' ')}
                  </div>
                  <div className="mt-2 flex gap-1.5">
                    <button onClick={() => onOpen(d.id)} className="flex flex-1 items-center justify-center gap-1 rounded-lg bg-slate-100 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-200">
                      <MapPin className="h-3 w-3" /> Karte
                    </button>
                    <button onClick={() => addToRoute(d.id)} className="flex flex-1 items-center justify-center gap-1 rounded-lg bg-slate-900 py-1.5 text-xs font-semibold text-white hover:bg-slate-700">
                      <Plus className="h-3 w-3" /> {isInRoute(d.id) ? 'Nochmal' : 'Route'}
                    </button>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}
