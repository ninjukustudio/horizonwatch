import React, { useState } from 'react';
import { Eye, EyeOff, Lock } from 'lucide-react';
import type { DossierEntry, GameState } from '../types/horizon';
import { DOSSIER_ENTRIES } from '../data/horizonLore';

interface DossierViewProps {
  gameState: GameState | null;
}

type CategoryFilter = 'All' | DossierEntry['category'];

const CATEGORIES: CategoryFilter[] = [
  'All',
  'Physics & Mechanics',
  'Civilian Anchors',
  'Earth-Prime Factions',
  'Multiversal Entities',
];

export const DossierView: React.FC<DossierViewProps> = ({ gameState }) => {
  const [filter, setFilter] = useState<CategoryFilter>('All');
  const [revealAll, setRevealAll] = useState(false);

  const currentBook = gameState?.meta.book_number ?? 1;
  const knowsEntropy = gameState?.knowledge_flags.pov_knows_entropy_ledger ?? false;
  const knowsQchd = gameState?.knowledge_flags.pov_knows_clara_qchd_cost ?? false;

  const isEntryUnlocked = (entry: DossierEntry): boolean => {
    if (revealAll) return true;
    if (!gameState) {
      return entry.minBook === 1 && !entry.secretRequires;
    }
    if (entry.minBook > currentBook) return false;
    if (entry.secretRequires === 'entropy_ledger' && !knowsEntropy) return false;
    if (entry.secretRequires === 'qchd_cost' && !knowsQchd) return false;
    return true;
  };

  const filtered = DOSSIER_ENTRIES.filter(
    (e) => filter === 'All' || e.category === filter
  );

  return (
    <main className="mx-auto max-w-[1200px] px-4 py-8 sm:px-6 space-y-8">
      <div className="border-b border-slate-800 pb-5 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1">
          <p className="font-mono text-xs text-cyan-400">
            Hard Sci-Fi Physics &amp; Cast Archive
          </p>
          <h1 className="font-display text-3xl font-semibold text-slate-100">
            Field Dossier
          </h1>
          <p className="text-sm text-slate-400 max-w-2xl">
            Classified physics entries and future-book factions remain sealed until your active POV uncovers them—or until you enable Archive Override.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setRevealAll((prev) => !prev)}
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-slate-200 bg-slate-900 border border-slate-700 hover:border-cyan-500 rounded-md transition-colors whitespace-nowrap shrink-0"
        >
          {revealAll ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
          <span>{revealAll ? 'Respect POV Asymmetry' : 'Reveal Full Archive'}</span>
        </button>
      </div>

      {/* Interactive Filter Tabs */}
      <div className="flex flex-wrap items-center gap-1.5 border-b border-slate-800/80 pb-4">
        {CATEGORIES.map((cat) => {
          const active = filter === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => setFilter(cat)}
              className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                active
                  ? 'bg-cyan-400 text-slate-950 font-semibold'
                  : 'bg-[#0B0E17] text-slate-400 border border-slate-800 hover:text-slate-200'
              }`}
            >
              {cat}
            </button>
          );
        })}
      </div>

      {/* Dossier Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {filtered.map((entry) => {
          const unlocked = isEntryUnlocked(entry);
          return (
            <article
              key={entry.id}
              className="border border-slate-800 bg-[#0B0E17] p-5 space-y-3"
            >
              <div className="flex items-baseline justify-between gap-2 text-xs text-slate-400">
                <span>{entry.category}</span>
                <span className="font-mono">Book {entry.minBook}+</span>
              </div>

              {unlocked ? (
                <>
                  <div>
                    <h2 className="font-display text-xl font-semibold text-slate-100">
                      {entry.title}
                    </h2>
                    <p className="font-mono text-xs text-cyan-400 mt-0.5">
                      {entry.subtitle}
                    </p>
                  </div>
                  <p className="text-sm text-slate-200 leading-relaxed">
                    {entry.summary}
                  </p>
                  <p className="text-xs text-slate-400 leading-relaxed border-t border-slate-800/80 pt-3">
                    {entry.details}
                  </p>
                </>
              ) : (
                <div className="py-4 space-y-2">
                  <div className="flex items-center gap-2 text-sm font-medium text-slate-300">
                    <Lock className="w-4 h-4 text-slate-500" />
                    <span>Sealed Record — Unlocks via Investigation or Book {entry.minBook}</span>
                  </div>
                  <p className="text-xs text-slate-500">
                    Your current POV hero has not yet encountered or deduced this data.
                  </p>
                </div>
              )}
            </article>
          );
        })}
      </div>
    </main>
  );
};
