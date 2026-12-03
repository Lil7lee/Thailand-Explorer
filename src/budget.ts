import type { Destination, TravelStyle } from './types';

export const STYLE_LABEL: Record<TravelStyle, string> = {
  backpacker: 'Backpacker',
  mid: 'Komfort',
  luxury: 'Luxus',
  villa: 'Villa',
};

export const STYLE_DESC: Record<TravelStyle, string> = {
  backpacker: 'Hostel-Bett, Streetfood, Scooter',
  mid: 'Mittelklasse-DZ, Mix aus Garküche & Restaurant',
  luxury: 'Resort, Restaurants, Privattransfers',
  villa: 'Private Pool-Villa geteilt, Privatkoch & Restaurants',
};

/**
 * Geschätzte Tageskosten pro Person (THB).
 * Unterkunft: Hostel = pro Bett, Hotels = Doppelzimmer geteilt (bei 1 Person voll).
 */
/** Realistischer Preis einer guten Pool-Villa (30 % der Spanne) – THB pro Nacht, ganze Villa */
export function villaNight(d: Destination) {
  if (!d.villas) return null;
  const [min, max] = d.villas.priceRange;
  return Math.round((min + (max - min) * 0.3) / 500) * 500;
}

export function dailyCost(d: Destination, style: TravelStyle, persons = 2) {
  const p = d.prices;
  const share = persons >= 2 ? 2 : 1;
  const scooter = p.scooter ? p.scooter / share : 150; // ohne Scooter: Taxi/Longtail
  let stay = 0, food = 0, extra = 0;
  if (style === 'backpacker') {
    stay = p.hostel;
    food = p.streetFood * 3 + p.beer * 2;
    extra = scooter + 150;
  } else if (style === 'mid') {
    stay = p.midHotel / share;
    food = p.streetFood + p.restaurant * 2 + p.beer * 2;
    extra = scooter + 400;
  } else if (style === 'villa' && villaNight(d)) {
    // Ganze Villa wird von allen Reisenden geteilt
    stay = villaNight(d)! / Math.max(1, persons);
    food = p.streetFood + p.restaurant * 2 * 1.6 + p.beer * 3;
    extra = 800;
  } else {
    // Luxus (und Villa-Fallback, wo es kaum Villen gibt)
    stay = p.luxury / share;
    food = p.restaurant * 3 * 1.8 + p.beer * 4;
    extra = 1500;
  }
  return { stay, food, extra, total: stay + food + extra };
}
