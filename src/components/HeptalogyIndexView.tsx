import React from 'react';
import { ArrowRight } from 'lucide-react';
import type { BookNumber, GameState, HeroId } from '../types/horizon';
import { BOOKS, HERO_PROFILES } from '../data/horizonLore';

interface HeptalogyIndexViewProps {
  gameState: GameState | null;
  selectedHero: HeroId;
  onJumpToBook: (heroId: HeroId, bookNumber: BookNumber) => void;
  isLoading: boolean;
}

export const HeptalogyIndexView: React.FC<HeptalogyIndexViewProps> = ({
  gameState,
  selectedHero,
  onJumpToBook,
  isLoading,
}) => {
  const activeBook = gameState?.meta.book_number;
  const activeHeroId: HeroId = gameState?.meta.pov_hero_id ?? selectedHero;
  const activeHero = HERO_PROFILES.find((h) => h.id === activeHeroId) ?? HERO_PROFILES[0];

  return (
    <main className="mx-auto max-w-[1160px] px-4 py-8 sm:px-6 space-y-8">
      <div className="border-b border-slate-800 pb-5 space-y-1">
        <p className="font-mono text-xs text-cyan-400">
          Seven-Book Narrative Architecture
        </p>
        <h1 className="font-display text-3xl font-semibold text-slate-100">
          The Horizon Watch Heptalogy
        </h1>
        <p className="text-sm text-slate-400 max-w-2xl">
          Trace the seven-volume arc from the Watch Tower’s public debut in Tower to the final reckoning in Dower, or open a new branch at any volume as{' '}
          <span className="text-slate-200 font-medium">{activeHero.name}</span>.
        </p>
      </div>

      <div className="divide-y divide-slate-800/80 border border-slate-800 bg-[#0B0E17]">
        {BOOKS.map((book) => {
          const isCurrent = activeBook === book.number;
          return (
            <div
              key={book.number}
              className={`p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-5 ${
                isCurrent ? 'bg-[#0E1522]' : ''
              }`}
            >
              <div className="space-y-2 max-w-3xl">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="font-mono text-cyan-400 font-semibold">
                    Book {book.number}
                  </span>
                  <span className="text-slate-600" aria-hidden="true">·</span>
                  <span className="text-slate-300">{book.genreTone}</span>
                  <span className="text-slate-600" aria-hidden="true">·</span>
                  <span className="font-mono text-slate-400">{book.skyquakeTier}</span>
                  {isCurrent && (
                    <>
                      <span className="text-slate-600" aria-hidden="true">·</span>
                      <span className="font-mono text-emerald-400">Active Volume</span>
                    </>
                  )}
                </div>

                <h2 className="font-display text-2xl font-semibold text-slate-100">
                  {book.title}: {book.subtitle}
                </h2>

                <p className="text-sm text-slate-300 leading-relaxed">
                  {book.premise}
                </p>

                <div className="space-y-1 text-xs text-slate-400">
                  <p>
                    <span className="text-slate-300 font-medium">Skyquake Signature: </span>
                    {book.skyquakeDescription}
                  </p>
                  <p>
                    <span className="text-slate-300 font-medium">Central Tension: </span>
                    {book.keyDilemma}
                  </p>
                </div>
              </div>

              <div className="shrink-0">
                <button
                  type="button"
                  disabled={isLoading}
                  onClick={() => onJumpToBook(activeHeroId, book.number)}
                  className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-slate-100 bg-slate-900 border border-slate-700 hover:border-cyan-500 hover:text-cyan-200 rounded-md transition-colors whitespace-nowrap disabled:opacity-50"
                >
                  <span>Start Book {book.number}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </main>
  );
};
