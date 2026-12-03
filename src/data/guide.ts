export interface GuideSection {
  id: string;
  title: string;
  emoji: string;
  intro: string;
  tips: { title: string; text: string; warn?: boolean }[];
}

export const GUIDE_SECTIONS: GuideSection[] = [
  {
    id: 'einreise',
    title: 'Einreise & Visum',
    emoji: '🛂',
    intro: 'Für deutsche, österreichische und Schweizer Staatsangehörige ist ein touristischer Aufenthalt in der Regel visumfrei. Die Regeln ändern sich zuletzt häufiger – vor Abreise immer beim Auswärtigen Amt bzw. der Thai-Botschaft prüfen.',
    tips: [
      { title: 'Visumfreier Aufenthalt', text: 'Aktuell bis zu 60 Tage visumfrei (Stand der Regelung seit Juli 2024; eine Verkürzung wurde diskutiert). Verlängerung um 30 Tage beim Immigration Office möglich (1.900 THB).' },
      { title: 'Thailand Digital Arrival Card (TDAC)', text: 'Seit Mai 2025 Pflicht: online innerhalb von 3 Tagen vor Ankunft ausfüllen – kostenlos über die offizielle Regierungsseite. Vorsicht vor kostenpflichtigen Fake-Portalen!', warn: true },
      { title: 'Reisepass', text: 'Muss bei Einreise noch mindestens 6 Monate gültig sein. Weiterreise- oder Rückflugticket kann verlangt werden.' },
      { title: 'Einreisegebühr', text: 'Eine Tourismusgebühr (ca. 300 THB) ist angekündigt – Status vor Reise prüfen.' },
    ],
  },
  {
    id: 'geld',
    title: 'Geld & Bezahlen',
    emoji: '💸',
    intro: 'Bargeld ist auf den Inseln König – Kartenzahlung klappt in Hotels und größeren Restaurants, aber nicht am Streetfood-Stand oder bei Longtail-Booten.',
    tips: [
      { title: 'Geldautomaten', text: 'Thailändische ATMs verlangen ca. 220–250 THB Gebühr pro Abhebung. Lieber seltener größere Beträge abheben (max. meist 20.000–30.000 THB).' },
      { title: 'Dynamic Currency Conversion ablehnen', text: 'Am ATM und Kartenterminal immer „ohne Umrechnung“ / in THB bezahlen – sonst zahlst du einen schlechten Kurs.', warn: true },
      { title: 'Passende Karte', text: 'Kreditkarte ohne Auslandseinsatzgebühr (z. B. Direktbanken oder Wise/Revolut) spart viel Geld.' },
      { title: 'Trinkgeld', text: 'Nicht verpflichtend, aber geschätzt: 20–50 THB bei Massagen, Kleingeld aufrunden im Restaurant, 10 % in gehobenen Lokalen (sofern kein Service Charge).' },
      { title: 'Handeln', text: 'Auf Märkten und bei Tuk-Tuks üblich – freundlich und mit Lächeln. In Läden mit Preisschild und 7-Eleven nicht.' },
    ],
  },
  {
    id: 'transport',
    title: 'Unterwegs & Transport',
    emoji: '🛵',
    intro: 'Inselhopping funktioniert per Fähre, Speedboot und Joint Tickets (Bus + Fähre). Für das Festland gibt es günstige Inlandsflüge, Nachtzüge und VIP-Busse.',
    tips: [
      { title: 'Grab & Bolt', text: 'Die Ride-Hailing-Apps funktionieren in Bangkok, Phuket, Krabi und Samui – feste Preise, kein Verhandeln.' },
      { title: 'Tickets buchen', text: 'Fähren und Busse über 12Go oder direkt beim Anbieter (z. B. Lomprayah). In der Hochsaison 1–3 Tage vorher buchen.' },
      { title: 'Scooter fahren', text: 'Nur mit internationalem Führerschein inkl. Motorradklasse (A) – sonst zahlt die Versicherung bei Unfällen nicht und es drohen Strafen. Immer Helm tragen!', warn: true },
      { title: 'Pass nicht als Pfand', text: 'Beim Scooter-Verleih nie den Reisepass hinterlegen – lieber Kaution in bar. Vorher Fotos/Video von allen Kratzern machen.', warn: true },
      { title: 'Songthaew', text: 'Die Pick-up-Sammeltaxis fahren feste Routen; Preis vorher klären.' },
    ],
  },
  {
    id: 'kommunikation',
    title: 'Internet & SIM',
    emoji: '📶',
    intro: 'Mobiles Internet ist schnell und günstig – auch auf den meisten Inseln.',
    tips: [
      { title: 'eSIM vorab', text: 'Airalo, Holafly & Co. – einfach vor Abflug aktivieren.' },
      { title: 'Lokale SIM', text: 'AIS, TrueMove oder dtac direkt am Flughafen: Touristen-SIM mit viel Datenvolumen ab ca. 300–600 THB (Pass nötig).' },
      { title: 'Nützliche Apps', text: 'Grab/Bolt, Google Maps (offline speichern), Google Translate (Thai offline), 12Go, Windy für Wetter.' },
    ],
  },
  {
    id: 'kultur',
    title: 'Kultur & Etikette',
    emoji: '🙏',
    intro: 'Thais sind sehr gastfreundlich – ein paar Regeln zeigen Respekt und öffnen Türen.',
    tips: [
      { title: 'Königshaus', text: 'Kritik am Königshaus ist strafbar (Majestätsbeleidigung) – auch in Social Media. Bei der Nationalhymne (z. B. im Kino) aufstehen.', warn: true },
      { title: 'Tempelbesuch', text: 'Schultern und Knie bedecken, Schuhe ausziehen, Füße nie auf Buddha-Statuen richten. Frauen dürfen Mönche nicht berühren.' },
      { title: 'Kopf & Füße', text: 'Den Kopf nicht berühren (heilig), mit Füßen nicht auf Menschen oder Dinge zeigen.' },
      { title: 'Ruhe bewahren', text: 'Laut werden führt zu Gesichtsverlust – Probleme lassen sich mit Lächeln und Geduld lösen.' },
      { title: 'Wai-Gruß', text: 'Handflächen vor der Brust zusammen, leicht verbeugen. Gegenüber Kindern oder Servicekräften reicht ein Lächeln.' },
    ],
  },
  {
    id: 'gesundheit',
    title: 'Gesundheit',
    emoji: '🩺',
    intro: 'Thailand hat eine sehr gute private Gesundheitsversorgung – aber nur mit Auslandskrankenversicherung bezahlbar.',
    tips: [
      { title: 'Auslandskrankenversicherung', text: 'Pflicht für jeden – inkl. Rücktransport. Tauchen und Scooter-Unfälle in den Bedingungen prüfen.', warn: true },
      { title: 'Impfungen', text: 'Standardimpfungen auffrischen, Hepatitis A empfohlen. Ggf. Hep. B, Typhus, Tollwut – Reisemediziner fragen.' },
      { title: 'Mücken & Dengue', text: 'Dengue kommt besonders in der Regenzeit vor: Repellent mit DEET/Icaridin, lange Kleidung abends.' },
      { title: 'Wasser & Essen', text: 'Kein Leitungswasser trinken; Eis in Restaurants ist in der Regel aus gefiltertem Wasser. Streetfood mit viel Andrang ist meist frisch.' },
      { title: 'Sonne & Hitze', text: 'UV-Index oft über 11: Riff-freundliche Sonnencreme, viel trinken, Elektrolyte bei Magen-Darm.' },
    ],
  },
  {
    id: 'sicherheit',
    title: 'Sicherheit & Scams',
    emoji: '⚠️',
    intro: 'Thailand ist ein sicheres Reiseland – typische Touristenfallen kennt man aber besser vorher.',
    tips: [
      { title: '„Der Palast ist heute geschlossen“', text: 'Klassiker in Bangkok: Ein Fremder schickt dich auf eine Tuk-Tuk-Tour zu Juwelieren. Einfach freundlich ablehnen.', warn: true },
      { title: 'Jetski-Scam', text: 'Besonders in Phuket: angebliche Schäden werden teuer abkassiert. Vorher Fotos machen – oder ganz verzichten.', warn: true },
      { title: 'Full Moon Party', text: 'Wertsachen im Safe lassen, Buckets nicht unbeaufsichtigt, Feuer-Seilspringen meiden, in Gruppen zurück.' },
      { title: 'Drogen', text: 'Drakonische Strafen (bis zur Todesstrafe) für harte Drogen. Cannabis-Regeln wurden 2024/25 wieder verschärft – Freizeitkonsum ist nicht legal.', warn: true },
      { title: 'Strömungen', text: 'Rote Flaggen beachten – in der Monsunzeit gibt es gefährliche Rip Currents (z. B. Phuket-Westküste).' },
    ],
  },
  {
    id: 'essen',
    title: 'Essen & Trinken',
    emoji: '🍜',
    intro: 'Thailands Küche ist ein Hauptgrund für die Reise – probier dich quer durch die Garküchen.',
    tips: [
      { title: 'Must-eats', text: 'Pad Thai, Khao Soi, Som Tam (Papayasalat), Massaman Curry, Tom Yum Goong, Mango Sticky Rice, Khao Man Gai.' },
      { title: 'Schärfe', text: '„Mai pet“ = nicht scharf, „pet nit noi“ = ein bisschen scharf. Thai-scharf ist wirklich scharf!' },
      { title: 'Alkohol-Verkaufszeiten', text: 'Alkohol wird in Läden nur 11–14 und 17–24 Uhr verkauft, an buddhistischen Feiertagen teils gar nicht.' },
      { title: '7-Eleven', text: 'Überall: Toasties, Snacks, Wasser, Sonnencreme, SIM-Aufladung – Lebensretter.' },
    ],
  },
];

export const PACKING_LIST: { category: string; items: string[] }[] = [
  { category: 'Dokumente', items: ['Reisepass (6+ Monate gültig)', 'Internationaler Führerschein', 'Auslandskrankenversicherung', 'Kopien / Fotos aller Dokumente', 'TDAC-Bestätigung', 'Kreditkarte ohne Auslandsgebühr + Backup-Karte'] },
  { category: 'Kleidung', items: ['Leichte Leinen-/Baumwollkleidung', 'Tempeltaugliches Outfit (Schultern & Knie bedeckt)', 'Badesachen (2×)', 'Flip-Flops + feste Sandalen', 'Leichte Regenjacke', 'Pulli für Busse & Flieger (Klimaanlage!)'] },
  { category: 'Gesundheit', items: ['Riff-freundliche Sonnencreme LSF 50', 'Mückenschutz (DEET/Icaridin)', 'Reiseapotheke & Elektrolyte', 'Pflaster & Desinfektion', 'Persönliche Medikamente'] },
  { category: 'Technik', items: ['Powerbank', 'Wasserdichte Handyhülle', 'Universal-Adapter (Typ A/B/C/O)', 'eSIM / SIM-Karte', 'Kopfhörer'] },
  { category: 'Extras', items: ['Dry Bag für Bootstouren', 'Schnorchelmaske (eigene passt besser)', 'Mikrofaser-Handtuch', 'Schloss fürs Hostel-Locker', 'Wiederbefüllbare Trinkflasche'] },
];

export const PHRASES: { de: string; th: string; say: string }[] = [
  { de: 'Hallo', th: 'สวัสดี', say: 'Sawasdee khrap / kha' },
  { de: 'Danke', th: 'ขอบคุณ', say: 'Khob khun khrap / kha' },
  { de: 'Wie viel kostet das?', th: 'เท่าไหร่', say: 'Tao rai?' },
  { de: 'Zu teuer', th: 'แพงไป', say: 'Paeng bpai' },
  { de: 'Nicht scharf, bitte', th: 'ไม่เผ็ด', say: 'Mai pet' },
  { de: 'Lecker!', th: 'อร่อย', say: 'Aroi!' },
  { de: 'Kein Problem / Schon gut', th: 'ไม่เป็นไร', say: 'Mai pen rai' },
  { de: 'Wo ist die Toilette?', th: 'ห้องน้ำอยู่ที่ไหน', say: 'Hong nam yuu tii nai?' },
  { de: 'Die Rechnung, bitte', th: 'เช็คบิล', say: 'Check bin' },
];

export const EMERGENCY: { label: string; number: string }[] = [
  { label: 'Touristenpolizei (Englisch)', number: '1155' },
  { label: 'Polizei', number: '191' },
  { label: 'Rettungsdienst / Ambulanz', number: '1669' },
  { label: 'Feuerwehr', number: '199' },
  { label: 'Deutsche Botschaft Bangkok', number: '+66 2 287 9000' },
];

/** Wetterüberblick nach Region für die Reisezeit-Tabelle */
export const CLIMATE_NOTES = [
  { region: 'Andamanensee (Phuket, Krabi, Phi Phi, Lanta, Lipe)', best: 'Nov – Apr', rain: 'Mai – Okt (Südwest-Monsun, raue See, manche Fähren pausieren)' },
  { region: 'Golf von Thailand (Samui, Phangan, Tao)', best: 'Jan – Aug', rain: 'Okt – Dez (Nordost-Monsun, Spitze im November)' },
  { region: 'Ostküste (Koh Chang, Koh Kood, Koh Samet)', best: 'Nov – Apr', rain: 'Jun – Sep (Samet deutlich trockener)' },
  { region: 'Bangkok & Zentralthailand', best: 'Nov – Feb', rain: 'Mai – Okt; März–Mai sehr heiß (bis 38 °C)' },
];
