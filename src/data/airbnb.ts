import type { Destination } from '../types';

interface SearchOptions {
  persons: number;
  checkin?: Date;
  checkout?: Date;
  minBedrooms?: number;
  /** Mindestpreis pro Nacht in EUR, um Zimmer & einfache Unterkünfte auszublenden */
  minPriceEur?: number;
}

const iso = (d: Date) => d.toISOString().slice(0, 10);

/** Baut eine Airbnb-Suche: ganze Unterkunft mit Pool, passende Schlafzimmer & Personen */
export function airbnbSearchUrl(d: Destination, o: SearchOptions) {
  const loc = d.villas?.airbnbLocation ?? `${d.name}, Thailand`;
  const params = new URLSearchParams();
  params.set('adults', String(Math.max(1, o.persons)));
  params.append('room_types[]', 'Entire home/apt');
  params.append('amenities[]', '7'); // 7 = Pool
  if (o.minBedrooms) params.set('min_bedrooms', String(o.minBedrooms));
  if (o.minPriceEur) params.set('price_min', String(Math.round(o.minPriceEur)));
  if (o.checkin && o.checkout) {
    params.set('checkin', iso(o.checkin));
    params.set('checkout', iso(o.checkout));
  }
  const slug = loc.replace(/,\s*/g, '--').replace(/\s+/g, '-');
  return `https://www.airbnb.de/s/${encodeURIComponent(slug)}/homes?${params.toString()}`;
}
