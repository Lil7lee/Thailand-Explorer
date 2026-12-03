import type { VillaInfo } from '../types';

/**
 * Luxus-Villen-Gegenden je Destination. Preise sind Richtwerte für ganze Pool-Villen
 * in der Hochsaison (THB/Nacht) – konkrete Angebote liefert die verlinkte Airbnb-Suche.
 * Railay, Koh Phi Phi, Koh Lipe und Koh Samet haben kaum Villen-Angebot und fehlen bewusst.
 */
export const VILLAS: Record<string, VillaInfo> = {
  bangkok: {
    priceRange: [6000, 25000],
    bedrooms: [2, 4],
    airbnbLocation: 'Sukhumvit, Bangkok, Thailand',
    summary: 'Statt Villen: Penthouses und Pool-Suiten mit Skyline-Blick in Hochhäusern – oft mit Rooftop-Infinity-Pool im Haus.',
    features: ['Skyline-Blick', 'Rooftop-Pool im Gebäude', 'BTS-Station in Laufnähe', 'Concierge & Gym'],
    areas: [
      { name: 'Thonglor & Ekkamai', coords: [13.7325, 100.5835], note: 'Hippe Gegend mit Cafés, Bars & Luxus-Penthouses.' },
      { name: 'Riverside (Charoen Krung)', coords: [13.7235, 100.5145], note: 'Wohnungen mit Blick auf den Chao Phraya.' },
    ],
  },
  'koh-samui': {
    priceRange: [12000, 80000],
    bedrooms: [2, 6],
    airbnbLocation: 'Koh Samui, Thailand',
    summary: 'Thailands größter Villen-Markt: Infinity-Pools mit Meerblick an den Hängen im Nordosten, Sonnenuntergangs-Villen im ruhigen Westen.',
    features: ['Infinity-Pool mit Meerblick', 'Housekeeping täglich', 'Privatkoch auf Anfrage', 'Flughafen-Transfer'],
    areas: [
      { name: 'Villen Chaweng Noi', coords: [9.512, 100.067], note: 'Hanglagen mit Blick über die Bucht, 5 min nach Chaweng.' },
      { name: 'Villen Choeng Mon & Plai Laem', coords: [9.572, 100.078], note: 'Ruhig, exklusiv, nah am Flughafen.' },
      { name: 'Villen Lipa Noi & Taling Ngam', coords: [9.43, 99.94], note: 'Westküste: Sonnenuntergänge & absolute Ruhe.' },
    ],
  },
  'koh-phangan': {
    priceRange: [8000, 40000],
    bedrooms: [2, 5],
    airbnbLocation: 'Koh Phangan, Thailand',
    summary: 'Pool-Villen im Dschungel oder direkt über der Bucht – im Westen mit Sonnenuntergang, im Nordosten abgeschieden.',
    features: ['Dschungel- & Meerblick', 'Privater Pool', 'Yoga-Deck', 'Scooter oft inklusive'],
    areas: [
      { name: 'Villen Haad Yao & Haad Salad', coords: [9.778, 99.972], note: 'Westküste mit Sunset-Blick, gute Restaurants.' },
      { name: 'Villen Thong Nai Pan', coords: [9.776, 100.07], note: 'Abgeschiedene Luxus-Ecke im Nordosten.' },
    ],
  },
  'koh-tao': {
    priceRange: [6000, 25000],
    bedrooms: [1, 4],
    airbnbLocation: 'Koh Tao, Thailand',
    summary: 'Kleine, aber spektakuläre Hang-Villen mit Blick über die Felsbuchten – perfekt nach dem Tauchtag.',
    features: ['Panorama-Meerblick', 'Kleiner Infinity-Pool', 'Steile Zufahrt (4×4/Taxi)'],
    areas: [
      { name: 'Villen über Sairee', coords: [10.106, 99.833], note: 'Hügel mit Sunset-Blick, 5 min zu den Beach-Bars.' },
      { name: 'Villen Tanote Bay & Aow Leuk', coords: [10.082, 99.845], note: 'Ruhige Ostseite, Schnorcheln vor der Tür.' },
    ],
  },
  phuket: {
    priceRange: [15000, 150000],
    bedrooms: [2, 8],
    airbnbLocation: 'Phuket, Thailand',
    summary: 'Die exklusivsten Villen des Landes an der Westküste: Kliff-Villen mit Butler, Strand-Villen und große Anwesen für Gruppen.',
    features: ['Butler & Privatkoch', 'Strandzugang oder Kliff-Lage', 'Fitness & Kino-Raum', 'Bis 8 Schlafzimmer'],
    areas: [
      { name: 'Villen Kamala & Millionaire’s Mile', coords: [7.962, 98.276], note: 'Kliff-Villen zwischen Kamala und Surin.' },
      { name: 'Villen Bang Tao & Layan', coords: [8.02, 98.295], note: 'Beachclubs, Golf, große Familien-Anwesen.' },
      { name: 'Villen Kata Noi & Nai Harn', coords: [7.78, 98.306], note: 'Süden: ruhige Buchten, schönster Sunset.' },
    ],
  },
  krabi: {
    priceRange: [8000, 40000],
    bedrooms: [2, 5],
    airbnbLocation: 'Ao Nang, Krabi, Thailand',
    summary: 'Pool-Villen mit Blick auf die Kalkfelsen – deutlich günstiger als Phuket bei ähnlich spektakulärer Kulisse.',
    features: ['Karstfelsen-Panorama', 'Privater Pool', 'Ruhige Lage außerhalb von Ao Nang'],
    areas: [
      { name: 'Villen Klong Muang & Tubkaek', coords: [8.063, 98.75], note: 'Ruhige Strände mit Blick auf Hong Islands.' },
      { name: 'Villen Ao Nang Hügel', coords: [8.045, 98.83], note: 'Nah an Restaurants & Longtail-Booten.' },
    ],
  },
  'koh-lanta': {
    priceRange: [6000, 30000],
    bedrooms: [2, 5],
    airbnbLocation: 'Koh Lanta, Thailand',
    summary: 'Entspannte Pool-Villen über den Buchten im Süden – viel Platz für wenig Geld.',
    features: ['Sunset-Meerblick', 'Großer Garten', 'Familienfreundlich'],
    areas: [
      { name: 'Villen Kantiang & Klong Nin', coords: [7.5, 99.065], note: 'Hanglagen mit Blick über die Andamanensee.' },
      { name: 'Villen Long Beach', coords: [7.56, 99.048], note: 'Fußläufig zu Strand und Bars.' },
    ],
  },
  'koh-yao-noi': {
    priceRange: [8000, 50000],
    bedrooms: [1, 4],
    airbnbLocation: 'Koh Yao Noi, Thailand',
    summary: 'Pool-Villen mit dem wohl schönsten Blick Thailands: die Karstinseln der Phang-Nga-Bucht direkt vor der Terrasse.',
    features: ['Blick auf Phang-Nga-Bucht', 'Absolute Ruhe', 'Privatboot-Touren organisierbar'],
    areas: [
      { name: 'Villen Ostküste Koh Yao Noi', coords: [8.115, 98.632], note: 'Hang-Villen mit Blick auf die Karstinseln.' },
    ],
  },
  'koh-chang': {
    priceRange: [5000, 25000],
    bedrooms: [2, 4],
    airbnbLocation: 'Koh Chang, Trat, Thailand',
    summary: 'Villen zwischen Regenwald und Meer – die günstigste Luxus-Option dieser Liste.',
    features: ['Dschungel & Meer', 'Privater Pool', 'Sehr gutes Preis-Leistungs-Verhältnis'],
    areas: [
      { name: 'Villen Klong Prao & Kai Bae', coords: [12.075, 102.282], note: 'Westküste mit Sonnenuntergang.' },
    ],
  },
  'koh-kood': {
    priceRange: [8000, 40000],
    bedrooms: [1, 4],
    airbnbLocation: 'Koh Kood, Trat, Thailand',
    summary: 'Abgelegene Strand- und Hang-Villen ohne Massentourismus – Robinson-Feeling mit Komfort.',
    features: ['Strandlage', 'Kajaks inklusive', 'Sehr abgeschieden'],
    areas: [
      { name: 'Villen Ao Tapao & Ao Phrao', coords: [11.62, 102.54], note: 'Ruhige Westküste mit kristallklarem Wasser.' },
    ],
  },
};
