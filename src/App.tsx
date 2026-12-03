import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import TopBar from './components/TopBar';
import FilterBar from './components/discover/FilterBar';
import MapView from './components/discover/MapView';
import DetailDrawer from './components/discover/DetailDrawer';
import Overview from './components/discover/Overview';
import MobileSheet, { type SheetSnap } from './components/discover/MobileSheet';
import { useMediaQuery } from './hooks/useMediaQuery';
import TripView from './components/trip/TripView';
import GuideView from './components/guide/GuideView';
import { DESTINATIONS, DEST_BY_ID } from './data/destinations';
import { useLocalStorage } from './hooks/useLocalStorage';
import type { Filters } from './filters';
import type { View } from './types';

export default function App() {
  const [view, setView] = useLocalStorage<View>('tie.view', 'discover');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [activeSpot, setActiveSpot] = useState<number | null>(null);
  const [showRoute, setShowRoute] = useState(true);
  const isDesktop = useMediaQuery('(min-width: 1024px)');
  const [sheet, setSheet] = useState<SheetSnap>('peek');
  const [filters, setFilters] = useLocalStorage<Filters>('tie.filters', {
    month: new Date().getMonth(),
    vibes: [],
    budgets: [],
    onlyGoodSeason: false,
  });

  const selected = selectedId ? DEST_BY_ID[selectedId] : null;

  const select = (id: string | null) => {
    setSelectedId(id);
    setActiveSpot(null);
    setSheet(id ? 'half' : 'peek');
  };

  const openOnMap = (id: string) => {
    setView('discover');
    select(id);
  };

  const renderContent = () => {
    if (view === 'trip') return <TripView onOpen={openOnMap} />;
    if (view === 'guide') return <GuideView />;
    const panel = (
      <AnimatePresence mode="wait">
        {selected ? (
          <motion.div
            key={selected.id}
            className="absolute inset-0"
            initial={{ opacity: 0, x: isDesktop ? 40 : 0, y: isDesktop ? 0 : 20 }}
            animate={{ opacity: 1, x: 0, y: 0 }}
            exit={{ opacity: 0, x: isDesktop ? 40 : 0 }}
            transition={{ duration: 0.28, ease: [0.2, 0.8, 0.2, 1] }}
          >
            <DetailDrawer
              dest={selected}
              month={filters.month}
              onClose={() => select(null)}
              activeSpot={activeSpot}
              onSpot={setActiveSpot}
            />
          </motion.div>
        ) : (
          <motion.div key="overview" className="absolute inset-0" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <Overview filters={filters} onSelect={select} onExpand={isDesktop ? undefined : () => setSheet(sheet === 'peek' ? 'half' : 'full')} />
          </motion.div>
        )}
      </AnimatePresence>
    );

    return (
      <div className="relative h-full lg:flex">
        <section className="absolute inset-0 lg:relative lg:inset-auto lg:h-full lg:w-[65%]">
          <FilterBar filters={filters} onChange={setFilters} showRoute={showRoute} onToggleRoute={() => setShowRoute((s) => !s)} />
          <MapView
            destinations={DESTINATIONS}
            filters={filters}
            selected={selected}
            onSelect={select}
            activeSpot={activeSpot}
            onSpot={setActiveSpot}
            showRoute={showRoute}
          />
        </section>
        {isDesktop ? (
          <aside className="relative min-h-0 border-l border-slate-200 bg-white lg:w-[35%]">{panel}</aside>
        ) : (
          <MobileSheet snap={sheet} onSnap={setSheet}>{panel}</MobileSheet>
        )}
      </div>
    );
  };

  return (
    <div className="flex h-full flex-col">
      <TopBar view={view} onChange={setView} />
      <main className="relative min-h-0 flex-1 overflow-hidden">
        <AnimatePresence mode="wait">
          <motion.div
            key={view}
            className="h-full"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
          >
            {renderContent()}
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  );
}
