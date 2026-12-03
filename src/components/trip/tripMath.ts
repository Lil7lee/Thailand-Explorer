import { DEST_BY_ID } from '../../data/destinations';
import { estimateTransfer, type Transfer } from '../../data/transfers';
import { dailyCost } from '../../budget';
import type { BudgetSettings, Destination, RouteStop } from '../../types';

export interface Leg {
  stop: RouteStop;
  dest: Destination;
  arrival: Date;
  transferIn: Transfer | null;
}

export function buildLegs(route: RouteStop[], startDate: string): Leg[] {
  const legs: Leg[] = [];
  let cursor = new Date(startDate || Date.now());
  if (Number.isNaN(cursor.getTime())) cursor = new Date();
  route.forEach((stop, i) => {
    const dest = DEST_BY_ID[stop.id];
    const prev = i > 0 ? DEST_BY_ID[route[i - 1].id] : null;
    legs.push({ stop, dest, arrival: new Date(cursor), transferIn: prev && prev.id !== dest.id ? estimateTransfer(prev, dest) : null });
    cursor = new Date(cursor.getTime() + stop.nights * 86_400_000);
  });
  return legs;
}

export function computeBudget(legs: Leg[], b: BudgetSettings) {
  let stay = 0, food = 0, extra = 0, transfers = 0, transferHours = 0;
  for (const leg of legs) {
    const c = dailyCost(leg.dest, b.style, b.persons);
    stay += c.stay * leg.stop.nights * b.persons;
    food += c.food * leg.stop.nights * b.persons;
    extra += c.extra * leg.stop.nights * b.persons;
    if (leg.transferIn) {
      transfers += leg.transferIn.cost * b.persons;
      transferHours += leg.transferIn.hours;
    }
  }
  const toEur = (thb: number) => thb / b.eurRate;
  const flights = b.flightPerPerson * b.persons;
  const subtotal = toEur(stay) + toEur(food) + toEur(extra) + toEur(transfers) + flights;
  const buffer = subtotal * (b.bufferPercent / 100);
  const total = subtotal + buffer;
  const nights = legs.reduce((s, l) => s + l.stop.nights, 0);
  return {
    parts: [
      { key: 'stay', label: 'Unterkunft', eur: toEur(stay), color: '#0891b2' },
      { key: 'food', label: 'Essen & Drinks', eur: toEur(food), color: '#f59e0b' },
      { key: 'extra', label: 'Mobilität & Aktivitäten', eur: toEur(extra), color: '#8b5cf6' },
      { key: 'transfers', label: 'Transfers (Fähren, Busse, Flüge)', eur: toEur(transfers), color: '#14b8a6' },
      { key: 'flights', label: 'Langstreckenflug', eur: flights, color: '#64748b' },
      { key: 'buffer', label: `Puffer (${b.bufferPercent} %)`, eur: buffer, color: '#cbd5e1' },
    ],
    total,
    perPerson: total / Math.max(1, b.persons),
    perDay: nights ? (total - flights) / nights / Math.max(1, b.persons) : 0,
    nights,
    transferHours,
  };
}

export const fmtDate = (d: Date) => d.toLocaleDateString('de-DE', { day: '2-digit', month: 'short' });
