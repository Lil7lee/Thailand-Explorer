import { createContext, useCallback, useContext, useMemo, type ReactNode } from 'react';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { DEST_BY_ID } from '../data/destinations';
import type { BudgetSettings, RouteStop } from '../types';

interface TripState {
  wishlist: string[];
  route: RouteStop[];
  budget: BudgetSettings;
  packed: string[];
  toggleWishlist: (id: string) => void;
  isWishlisted: (id: string) => boolean;
  addToRoute: (id: string) => void;
  removeFromRoute: (index: number) => void;
  isInRoute: (id: string) => boolean;
  setRoute: (route: RouteStop[]) => void;
  setNights: (index: number, nights: number) => void;
  setBudget: (b: Partial<BudgetSettings>) => void;
  togglePacked: (item: string) => void;
  resetTrip: () => void;
}

const TripContext = createContext<TripState | null>(null);

const DEFAULT_BUDGET: BudgetSettings = {
  persons: 2,
  style: 'mid',
  eurRate: 37.5,
  flightPerPerson: 750,
  bufferPercent: 10,
  startDate: new Date(new Date().getFullYear() + 1, 0, 15).toISOString().slice(0, 10),
};

export function TripProvider({ children }: { children: ReactNode }) {
  const [wishlist, setWishlist] = useLocalStorage<string[]>('tie.wishlist', []);
  const [rawRoute, setRouteState] = useLocalStorage<RouteStop[]>('tie.route', []);
  const [budget, setBudgetState] = useLocalStorage<BudgetSettings>('tie.budget', DEFAULT_BUDGET);
  const [packed, setPacked] = useLocalStorage<string[]>('tie.packed', []);

  // Ungültige IDs aus alten Speicherständen herausfiltern
  const route = useMemo(() => rawRoute.filter((s) => DEST_BY_ID[s.id]), [rawRoute]);

  const toggleWishlist = useCallback(
    (id: string) => setWishlist((w) => (w.includes(id) ? w.filter((x) => x !== id) : [...w, id])),
    [setWishlist],
  );

  const addToRoute = useCallback(
    (id: string) => {
      const d = DEST_BY_ID[id];
      if (!d) return;
      const nights = Math.round((d.recommendedNights[0] + d.recommendedNights[1]) / 2);
      setRouteState((r) => [...r, { id, nights }]);
    },
    [setRouteState],
  );

  const value: TripState = {
    wishlist,
    route,
    budget: { ...DEFAULT_BUDGET, ...budget },
    packed,
    toggleWishlist,
    isWishlisted: (id) => wishlist.includes(id),
    addToRoute,
    removeFromRoute: (index) => setRouteState((r) => r.filter((_, i) => i !== index)),
    isInRoute: (id) => route.some((s) => s.id === id),
    setRoute: setRouteState,
    setNights: (index, nights) =>
      setRouteState((r) => r.map((s, i) => (i === index ? { ...s, nights: Math.max(1, Math.min(30, nights)) } : s))),
    setBudget: (b) => setBudgetState((prev) => ({ ...prev, ...b })),
    togglePacked: (item) => setPacked((p) => (p.includes(item) ? p.filter((x) => x !== item) : [...p, item])),
    resetTrip: () => {
      setRouteState([]);
      setWishlist([]);
    },
  };

  return <TripContext.Provider value={value}>{children}</TripContext.Provider>;
}

export function useTrip() {
  const ctx = useContext(TripContext);
  if (!ctx) throw new Error('useTrip muss innerhalb von <TripProvider> verwendet werden');
  return ctx;
}
