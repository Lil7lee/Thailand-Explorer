# Thailand Island Explorer & Trip Guide

Interaktive Entscheidungshilfe für Thailand-Inselhopping: Karte, Merkliste, Routenplaner, Budget-Rechner und Praxis-Guide.

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # Produktions-Build nach dist/
```

**Stack:** React 18, TypeScript, Vite, Tailwind CSS v4, MapLibre GL (OpenFreeMap „Positron“, Fallback Esri Light Gray – kein API-Key nötig), Framer Motion, Lucide Icons.

## Struktur
- `src/data/destinations.ts` – 14 Destinationen (Koordinaten, Saison je Monat, Sub-Spots, Galerie, Preise in THB)
- `src/data/transfers.ts` – Transfer-Schätzungen zwischen Stopps (bekannte Strecken + Fallback nach Distanz)
- `src/data/guide.ts` – Guide-Kapitel, Packliste, Phrasen, Notrufnummern
- `src/context/TripContext.tsx` – Merkliste, Route, Budget-Einstellungen, Packliste → `localStorage`
- `src/components/discover|trip|guide` – die drei Hauptansichten

Neue Insel hinzufügen = ein Objekt in `DESTINATIONS` ergänzen; Karte, Filter, Guide-Tabelle und Budget greifen automatisch darauf zu.
Bilder sind thematische Unsplash-Symbolbilder; schlägt eines fehl, zeigt `SmartImage` einen Platzhalter. Eigene Fotos einfach in `gallery` eintragen.

## Deployment (GitHub Pages)
Jeder Push auf `main` baut die App per GitHub Actions (`.github/workflows/deploy.yml`) und veröffentlicht sie unter
**https://lil7lee.github.io/Thailand-Explorer/**.
Einmalig nötig: *Settings → Pages → Build and deployment → Source: „GitHub Actions“*.
