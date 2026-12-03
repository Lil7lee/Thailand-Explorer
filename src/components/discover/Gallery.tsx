import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import SmartImage from './SmartImage';
import type { Destination, GalleryCategory } from '../../types';

const TABS: { id: GalleryCategory; label: string; emoji: string }[] = [
  { id: 'beaches', label: 'Strände', emoji: '🏖️' },
  { id: 'city', label: 'Stadtleben & Nightlife', emoji: '🌃' },
  { id: 'nature', label: 'Natur & Spots', emoji: '🌴' },
];

export default function Gallery({ dest }: { dest: Destination }) {
  const [tab, setTab] = useState<GalleryCategory>('beaches');
  const [[index, dir], setIndex] = useState<[number, number]>([0, 0]);
  const images = dest.gallery[tab];

  useEffect(() => setIndex([0, 0]), [tab, dest.id]);

  const go = (d: number) => setIndex(([i]) => [(i + d + images.length) % images.length, d]);
  const img = images[index] ?? images[0];

  return (
    <div>
      <div className="no-scrollbar mb-2 flex gap-1 overflow-x-auto">
        {TABS.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold transition-colors ${
              tab === t.id ? 'bg-cyan-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            {t.emoji} {t.label}
          </button>
        ))}
      </div>

      <div className="group relative aspect-[16/10] overflow-hidden rounded-2xl bg-slate-100">
        <AnimatePresence initial={false} custom={dir} mode="popLayout">
          <motion.div
            key={`${tab}-${index}`}
            custom={dir}
            className="absolute inset-0 cursor-grab active:cursor-grabbing"
            initial={{ x: dir >= 0 ? '100%' : '-100%', opacity: 0.4 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: dir >= 0 ? '-100%' : '100%', opacity: 0.4 }}
            transition={{ duration: 0.4, ease: [0.2, 0.8, 0.2, 1] }}
            drag="x"
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.3}
            onDragEnd={(_, info) => {
              if (info.offset.x < -60) go(1);
              else if (info.offset.x > 60) go(-1);
            }}
          >
            <SmartImage
              src={img.url}
              alt={img.caption}
              className="h-full w-full"
              fallbackEmoji={tab === 'beaches' ? '🏖️' : tab === 'city' ? '🌃' : '🌴'}
            />
          </motion.div>
        </AnimatePresence>

        <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent px-4 pt-10 pb-3">
          <p className="text-sm font-semibold text-white drop-shadow">{img.caption}</p>
          <p className="text-[11px] text-white/70">Symbolbild · {index + 1}/{images.length}</p>
        </div>

        {images.length > 1 && (
          <>
            <button onClick={() => go(-1)} aria-label="Vorheriges Bild" className="absolute top-1/2 left-2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-full bg-white/85 text-slate-800 opacity-0 shadow transition-opacity group-hover:opacity-100 max-sm:opacity-100">
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button onClick={() => go(1)} aria-label="Nächstes Bild" className="absolute top-1/2 right-2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-full bg-white/85 text-slate-800 opacity-0 shadow transition-opacity group-hover:opacity-100 max-sm:opacity-100">
              <ChevronRight className="h-4 w-4" />
            </button>
            <div className="absolute top-3 right-3 flex gap-1">
              {images.map((_, i) => (
                <button
                  key={i}
                  onClick={() => setIndex([i, i > index ? 1 : -1])}
                  aria-label={`Bild ${i + 1}`}
                  className={`h-1.5 rounded-full transition-all ${i === index ? 'w-5 bg-white' : 'w-1.5 bg-white/55'}`}
                />
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
