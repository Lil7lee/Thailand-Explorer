import { RotateCcw } from 'lucide-react';
import { useTrip } from '../../context/TripContext';
import RoutePlanner from './RoutePlanner';
import Wishlist from './Wishlist';
import BudgetCalculator from './BudgetCalculator';

export default function TripView({ onOpen }: { onOpen: (id: string) => void }) {
  const { resetTrip, route, wishlist } = useTrip();
  return (
    <div className="scrollbar-thin h-full overflow-y-auto">
      <div className="mx-auto max-w-6xl px-3 py-5 sm:px-6 sm:py-8">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">Mein Trip</h1>
            <p className="text-sm text-slate-500">Merkliste, Route und Budget – automatisch im Browser gespeichert.</p>
          </div>
          {(route.length > 0 || wishlist.length > 0) && (
            <button
              onClick={() => confirm('Merkliste und Route wirklich zurücksetzen?') && resetTrip()}
              className="flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-500 hover:border-rose-300 hover:text-rose-600"
            >
              <RotateCcw className="h-3.5 w-3.5" /> Alles zurücksetzen
            </button>
          )}
        </div>
        <div className="grid gap-4 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
          <div className="min-w-0 space-y-4">
            <RoutePlanner onOpen={onOpen} />
            <Wishlist onOpen={onOpen} />
          </div>
          <div className="min-w-0 lg:sticky lg:top-0 lg:self-start">
            <BudgetCalculator />
          </div>
        </div>
      </div>
    </div>
  );
}
