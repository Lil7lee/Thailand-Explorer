import { useState } from 'react';
import { ImageOff } from 'lucide-react';

interface Props {
  src: string;
  alt: string;
  className?: string;
  fallbackEmoji?: string;
  /** Kleine Thumbnails: Fallback ohne Text */
  compact?: boolean;
}

/** Bild mit Lade-Shimmer und gestaltetem Fallback, falls die URL nicht lädt */
export default function SmartImage({ src, alt, className = '', fallbackEmoji = '🏝️', compact = false }: Props) {
  const [state, setState] = useState<'loading' | 'ok' | 'error'>('loading');

  if (state === 'error') {
    return (
      <div className={`flex flex-col items-center justify-center gap-1 bg-gradient-to-br from-cyan-200 via-teal-200 to-amber-100 text-slate-600 ${className}`}>
        <span className={`${compact ? 'text-2xl' : 'text-4xl'} drop-shadow-sm`}>{fallbackEmoji}</span>
        {!compact && <span className="flex items-center gap-1 text-[11px] font-medium opacity-70">
          <ImageOff className="h-3 w-3" /> Bild nicht verfügbar
        </span>}
      </div>
    );
  }

  return (
    <div className={`relative overflow-hidden ${className}`}>
      {state === 'loading' && <div className="absolute inset-0 animate-pulse bg-gradient-to-br from-slate-200 to-slate-100" />}
      <img
        src={src}
        alt={alt}
        loading="lazy"
        draggable={false}
        onLoad={() => setState('ok')}
        onError={() => setState('error')}
        className={`h-full w-full object-cover transition-opacity duration-500 ${state === 'ok' ? 'opacity-100' : 'opacity-0'}`}
      />
    </div>
  );
}
