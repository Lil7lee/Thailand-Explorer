export type Region = 'golf' | 'andaman' | 'ost' | 'festland';

export type Vibe = 'party' | 'ruhe' | 'tauchen' | 'luxus' | 'backpacker';

export type BudgetLevel = 1 | 2 | 3;

/** dry = Trockenzeit, mixed = Übergang, wet = Regenzeit */
export type Season = 'dry' | 'mixed' | 'wet';

export type SubSpotType = 'beach' | 'viewpoint' | 'nightlife' | 'pier' | 'dive' | 'villa';

export interface SubSpot {
  name: string;
  type: SubSpotType;
  coords: [number, number];
  note: string;
}

export interface GalleryImage {
  url: string;
  caption: string;
}

export type GalleryCategory = 'beaches' | 'city' | 'nature';

/** Preise pro Person und Tag in THB (Unterkunft: pro Zimmer/Nacht) */
export interface PriceInfo {
  hostel: number;
  midHotel: number;
  luxury: number;
  streetFood: number;
  restaurant: number;
  scooter: number;
  beer: number;
  activity: { label: string; price: number };
}

export interface Destination {
  id: string;
  name: string;
  thaiName: string;
  region: Region;
  coords: [number, number];
  zoom: number;
  tagline: string;
  why: string;
  vibes: Vibe[];
  budget: BudgetLevel;
  /** 12 Einträge, Jan–Dez */
  seasons: Season[];
  subSpots: SubSpot[];
  gallery: Record<GalleryCategory, GalleryImage[]>;
  prices: PriceInfo;
  gettingThere: string;
  recommendedNights: [number, number];
  /** Luxus-Villen / Ferienhäuser (Airbnb & Co.), falls es ein nennenswertes Angebot gibt */
  villas?: VillaInfo;
  pros: string[];
  cons: string[];
}

export interface RouteStop {
  id: string;
  nights: number;
}

export interface VillaInfo {
  /** Typische Preisspanne pro Nacht für die ganze Villa (THB, Hochsaison) */
  priceRange: [number, number];
  /** Typische Schlafzimmerzahl */
  bedrooms: [number, number];
  /** Suchbegriff für Airbnb */
  airbnbLocation: string;
  summary: string;
  features: string[];
  areas: { name: string; coords: [number, number]; note: string }[];
}

export type TravelStyle = 'backpacker' | 'mid' | 'luxury' | 'villa';

export interface BudgetSettings {
  persons: number;
  style: TravelStyle;
  eurRate: number;
  flightPerPerson: number;
  bufferPercent: number;
  /** ISO-Datum des Reisebeginns */
  startDate: string;
}

export type View = 'discover' | 'trip' | 'guide';
