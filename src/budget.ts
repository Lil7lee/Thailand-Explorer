import type { Destination, TravelStyle } from './types';

export const STYLE_LABEL: Record<TravelStyle, string> = {
  backpacker: 'Backpacker',
  mid: 'Komfort',
  luxury: 'Luxus',
};

export const STYLE_DESC: Record<TravelStyle, string> = {
  backpacker: 'Hostel-Bett, Streetfood, Scooter',
  mid: 'Mittelklasse-DZ, Mix aus Garküche & Restaurant',
  luxury: 'Resort, Restaurants, Privattransfers',
};

/**
 * Geschätzte Tageskosten pro Person (THB).
 * Unterkunft: Hostel = pro Bett, Hotels = Doppelzimmer geteilt (bei 1 Person voll).
 */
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
  } else {
    stay = p.luxury / share;
    food = p.restaurant * 3 * 1.8 + p.beer * 4;
    extra = 1500;
  }
  return { stay, food, extra, total: stay + food + extra };
}
