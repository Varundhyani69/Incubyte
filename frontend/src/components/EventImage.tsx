import { useState } from 'react';

type Category = 'concert' | 'conference' | 'sports' | 'theatre';

const CATEGORY_CONFIG: Record<Category, { gradient: string; emoji: string }> = {
  concert:    { gradient: 'from-purple-600 to-pink-500',   emoji: '🎵' },
  conference: { gradient: 'from-blue-600 to-cyan-500',     emoji: '🎤' },
  sports:     { gradient: 'from-green-600 to-emerald-400', emoji: '🏆' },
  theatre:    { gradient: 'from-orange-600 to-amber-400',  emoji: '🎭' },
};

interface EventImageProps {
  imageUrl?: string;
  category: Category;
  name: string;
  /** Tailwind height class, e.g. "h-48" */
  heightClass?: string;
  className?: string;
}

export function EventImage({
  imageUrl,
  category,
  name,
  heightClass = 'h-48',
  className = '',
}: EventImageProps) {
  const [errored, setErrored] = useState(false);
  const cfg = CATEGORY_CONFIG[category] ?? CATEGORY_CONFIG.concert;

  if (imageUrl && !errored) {
    return (
      <div className={`${heightClass} ${className} overflow-hidden bg-gray-100`}>
        <img
          src={imageUrl}
          alt={name}
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
          onError={() => setErrored(true)}
          loading="lazy"
        />
      </div>
    );
  }

  return (
    <div
      className={`${heightClass} ${className} bg-gradient-to-br ${cfg.gradient} flex items-center justify-center`}
      aria-label={`${category} event placeholder`}
    >
      <span className="text-5xl opacity-80">{cfg.emoji}</span>
    </div>
  );
}
