import type { BudgetLevel, Destination, Vibe } from './types';

export interface Filters {
  month: number; // 0–11
  vibes: Vibe[];
  budgets: BudgetLevel[];
  onlyGoodSeason: boolean;
}

export function matchesFilters(d: Destination, f: Filters) {
  if (f.vibes.length && !f.vibes.some((v) => d.vibes.includes(v))) return false;
  if (f.budgets.length && !f.budgets.includes(d.budget)) return false;
  if (f.onlyGoodSeason && d.seasons[f.month] === 'wet') return false;
  return true;
}

/** Score für die Sortierung der Übersicht: Saison + Vibe-Treffer */
export function scoreDestination(d: Destination, f: Filters) {
  const season = { dry: 3, mixed: 1.5, wet: 0 }[d.seasons[f.month]];
  const vibeHits = f.vibes.filter((v) => d.vibes.includes(v)).length;
  return season + vibeHits * 1.2 + (d.region === 'festland' ? -1 : 0);
}
