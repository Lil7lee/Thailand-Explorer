import type { Destination } from '../types';

export interface Transfer {
  mode: 'ferry' | 'flight' | 'bus' | 'combo' | 'longtail';
  label: string;
  hours: number;
  /** pro Person, THB */
  cost: number;
}

const key = (a: string, b: string) => [a, b].sort().join('|');

/** Handgepflegte Verbindungen für typische Inselhopping-Strecken */
const KNOWN: Record<string, Transfer> = {
  [key('koh-samui', 'koh-phangan')]: { mode: 'ferry', label: 'Fähre (Haad Rin Queen / Lomprayah)', hours: 0.75, cost: 400 },
  [key('koh-phangan', 'koh-tao')]: { mode: 'ferry', label: 'Lomprayah-Katamaran', hours: 1.25, cost: 700 },
  [key('koh-samui', 'koh-tao')]: { mode: 'ferry', label: 'Lomprayah-Katamaran via Phangan', hours: 2, cost: 800 },
  [key('bangkok', 'koh-samui')]: { mode: 'flight', label: 'Flug BKK → USM', hours: 1.2, cost: 4500 },
  [key('bangkok', 'koh-phangan')]: { mode: 'combo', label: 'Flug nach Surat Thani + Bus & Fähre', hours: 6, cost: 2200 },
  [key('bangkok', 'koh-tao')]: { mode: 'combo', label: 'Nachtbus/Zug + Lomprayah ab Chumphon', hours: 10, cost: 1300 },
  [key('bangkok', 'phuket')]: { mode: 'flight', label: 'Inlandsflug DMK/BKK → HKT', hours: 1.4, cost: 1500 },
  [key('bangkok', 'krabi')]: { mode: 'flight', label: 'Inlandsflug → KBV', hours: 1.3, cost: 1300 },
  [key('bangkok', 'koh-chang')]: { mode: 'combo', label: 'Bus nach Trat + Autofähre', hours: 6, cost: 450 },
  [key('bangkok', 'koh-samet')]: { mode: 'combo', label: 'Bus nach Ban Phe + Fähre', hours: 4, cost: 350 },
  [key('bangkok', 'koh-kood')]: { mode: 'combo', label: 'Bus nach Trat + Speedboot', hours: 7, cost: 1100 },
  [key('bangkok', 'koh-lanta')]: { mode: 'combo', label: 'Flug nach Krabi + Minivan', hours: 4.5, cost: 1800 },
  [key('bangkok', 'koh-lipe')]: { mode: 'combo', label: 'Flug nach Hat Yai + Van + Speedboot', hours: 7, cost: 2800 },
  [key('phuket', 'koh-phi-phi')]: { mode: 'ferry', label: 'Fähre ab Rassada Pier', hours: 2, cost: 600 },
  [key('krabi', 'koh-phi-phi')]: { mode: 'ferry', label: 'Fähre ab Nopparat Thara', hours: 1.5, cost: 500 },
  [key('koh-phi-phi', 'koh-lanta')]: { mode: 'ferry', label: 'Fähre Tonsai → Saladan', hours: 1.25, cost: 550 },
  [key('krabi', 'railay')]: { mode: 'longtail', label: 'Longtail ab Ao Nang', hours: 0.25, cost: 150 },
  [key('railay', 'koh-phi-phi')]: { mode: 'ferry', label: 'Fähre (Stopp vor Railay)', hours: 1.5, cost: 550 },
  [key('krabi', 'koh-lanta')]: { mode: 'bus', label: 'Minivan inkl. Autofähre', hours: 2.5, cost: 400 },
  [key('phuket', 'krabi')]: { mode: 'bus', label: 'Minivan / Fähre', hours: 3, cost: 400 },
  [key('phuket', 'koh-yao-noi')]: { mode: 'ferry', label: 'Speedboot ab Bang Rong', hours: 0.5, cost: 250 },
  [key('krabi', 'koh-yao-noi')]: { mode: 'ferry', label: 'Speedboot ab Tha Len', hours: 0.75, cost: 250 },
  [key('koh-lanta', 'koh-lipe')]: { mode: 'ferry', label: 'Speedboot (nur Hochsaison)', hours: 4.5, cost: 2000 },
  [key('phuket', 'koh-lanta')]: { mode: 'ferry', label: 'Fähre via Phi Phi', hours: 3.5, cost: 900 },
  [key('koh-chang', 'koh-kood')]: { mode: 'ferry', label: 'Speedboot (Inselhopping)', hours: 2, cost: 900 },
  [key('koh-chang', 'koh-samet')]: { mode: 'combo', label: 'Fähre + Minivan + Fähre', hours: 5, cost: 700 },
  [key('koh-samui', 'krabi')]: { mode: 'combo', label: 'Fähre + Bus (Joint Ticket)', hours: 7, cost: 900 },
  [key('koh-phangan', 'krabi')]: { mode: 'combo', label: 'Fähre + Bus (Joint Ticket)', hours: 8, cost: 1000 },
  [key('koh-samui', 'phuket')]: { mode: 'flight', label: 'Flug USM → HKT', hours: 1, cost: 3500 },
};

function distanceKm(a: [number, number], b: [number, number]) {
  const R = 6371;
  const toRad = (x: number) => (x * Math.PI) / 180;
  const dLat = toRad(b[0] - a[0]);
  const dLon = toRad(b[1] - a[1]);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(a[0])) * Math.cos(toRad(b[0])) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

/** Schätzt einen Transfer zwischen zwei Destinationen */
export function estimateTransfer(a: Destination, b: Destination): Transfer {
  const known = KNOWN[key(a.id, b.id)];
  if (known) return known;

  const km = distanceKm(a.coords, b.coords);
  if (a.region === b.region && km < 120) {
    return { mode: 'ferry', label: 'Fähre / Speedboot', hours: Math.max(1, km / 35), cost: Math.round(300 + km * 6) };
  }
  if (km > 400) {
    return { mode: 'flight', label: 'Inlandsflug (ggf. via Bangkok)', hours: 4, cost: 2500 };
  }
  return { mode: 'combo', label: 'Bus + Fähre (Joint Ticket)', hours: Math.max(3, km / 55), cost: Math.round(500 + km * 2.5) };
}

export const TRANSFER_EMOJI: Record<Transfer['mode'], string> = {
  ferry: '⛴️',
  flight: '✈️',
  bus: '🚐',
  combo: '🚌',
  longtail: '🛶',
};
