import React, { useRef } from 'react';
import { ArrowRight, Cloud, LogIn, RotateCcw, Trash2, Upload } from 'lucide-react';
import type { BookNumber, HeroId } from '../types/horizon';
import type { ChronicleSummaryDoc } from '../services/chronicleStore';
import { BOOKS, HERO_PROFILES } from '../data/horizonLore';
import { HorizonWatchLogo } from './HorizonWatchLogo';

interface InitializationViewProps {
  selectedHero: HeroId;
  onSelectHero: (heroId: HeroId) => void;
  selectedBook: BookNumber;
  onSelectBook: (bookNumber: BookNumber) => void;
  onStartGame: (heroId: HeroId, bookNumber: BookNumber) => void;
  hasSavedSession: boolean;
  onResumeSaved: () => void;
  onImportFile: (file: File) => void;
  isLoading: boolean;
  error: string | null;
  userSignedIn: boolean;
  userDisplayName: string | null;
  cloudChronicles: ChronicleSummaryDoc[];
  onResumeCloudChronicle: (chronicle: ChronicleSummaryDoc) => void;
  onDeleteCloudChronicle: (chronicleId: string) => void;
  onSignIn: () => void;
  isSigningIn: boolean;
}

export const InitializationView: React.FC<InitializationViewProps> = ({
  selectedHero,
  onSelectHero,
  selectedBook,
  onSelectBook,
  onStartGame,
  hasSavedSession,
  onResumeSaved,
  onImportFile,
  isLoading,
  error,
  userSignedIn,
  userDisplayName,
  cloudChronicles,
  onResumeCloudChronicle,
  onDeleteCloudChronicle,
  onSignIn,
  isSigningIn,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const activeHeroProfile = HERO_PROFILES.find((h) => h.id === selectedHero)!;
  const activeBook = BOOKS.find((b) => b.number === selectedBook)!;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onImportFile(file);
    }
    e.target.value = '';
  };

  return (
    <main className="mx-auto max-w-[1280px] px-4 py-8 sm:px-6 lg:py-12 space-y-12">
      {/* Editorial Preamble + Inline Topological Schematic */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch border-b border-slate-800/80 pb-10">
        <div className="lg:col-span-7 flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <p className="font-mono text-xs uppercase tracking-widest text-cyan-400">
              Seven-Book Hard Sci-Fi &amp; Cosmic-Noir RPG
            </p>
            <div className="flex items-center gap-4">
              <div className="inline-flex h-12 w-12 sm:h-14 sm:w-14 shrink-0 items-center justify-center rounded-lg border border-cyan-500/35 bg-[#0B0E17] p-2">
                <HorizonWatchLogo className="w-full h-full" />
              </div>
              <h1 className="font-display text-4xl sm:text-5xl font-semibold tracking-tight text-slate-50 leading-[1.1]">
                Horizon Watch
              </h1>
            </div>
            <p className="max-w-2xl text-base text-slate-300 leading-relaxed">
              Above the North Atlantic squall line, the Watch Tower’s beacon cuts through
              salt spray and Cherenkov haze—a promise that seven scientists can still outrun
              the sky when it splits open. To the world below, Horizon Watch are untouchable:
              solar-gold interceptors, stitched gravity, impossible rescues made routine. Yet
              every time the containment sirens quiet and Clara’s pulse steadies in the dark,
              a fainter tremor answers from beyond the bulkhead—an unpaid ledger waiting to
              come due.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => onStartGame(selectedHero, selectedBook)}
              disabled={isLoading}
              className="inline-flex items-center gap-2.5 px-5 py-2.5 text-sm font-semibold text-slate-950 bg-cyan-400 hover:bg-cyan-300 rounded-md transition-colors disabled:opacity-50 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
            >
              <span>
                {isLoading
                  ? 'Initializing Chronicle...'
                  : `Begin Book ${activeBook.number}: ${activeBook.title}`}
              </span>
              <ArrowRight className="w-4 h-4" />
            </button>

            {hasSavedSession && (
              <button
                type="button"
                onClick={onResumeSaved}
                disabled={isLoading}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-slate-200 bg-slate-900 border border-slate-700 hover:border-slate-500 rounded-md transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500"
              >
                <RotateCcw className="w-4 h-4" />
                <span>{userSignedIn ? 'Resume Local Backup' : 'Resume Saved Chronicle'}</span>
              </button>
            )}

            {!userSignedIn && (
              <button
                type="button"
                onClick={onSignIn}
                disabled={isLoading || isSigningIn}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-cyan-200 bg-[#0B0E17] border border-cyan-500/40 hover:border-cyan-400 rounded-md transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500 disabled:opacity-50"
              >
                <LogIn className="w-4 h-4" />
                <span>{isSigningIn ? 'Connecting...' : 'Sign In for Cloud Sync'}</span>
              </button>
            )}

            <input
              ref={fileInputRef}
              type="file"
              accept=".json,.md,.markdown,application/json,text/markdown"
              onChange={handleFileChange}
              className="hidden"
              aria-label="Upload Checkpoint File"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={isLoading}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-slate-200 bg-[#0B0E17] border border-slate-700 hover:border-cyan-500/70 hover:text-cyan-200 rounded-md transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500"
            >
              <Upload className="w-4 h-4" />
              <span>Import Checkpoint</span>
            </button>
          </div>

          {error && (
            <div className="border border-rose-500/50 bg-rose-950/30 p-3.5 text-sm text-rose-200">
              {error}
            </div>
          )}
        </div>

        {/* Scientific Causal Lattice Diagram */}
        <div className="lg:col-span-5 border border-slate-800 bg-[#0B0E17] p-5 flex flex-col justify-between">
          <div className="flex items-baseline justify-between text-xs text-slate-400 font-mono">
            <span>Causal Lattice · Topological Suture</span>
            <span>7 Nodes</span>
          </div>

          <svg
            viewBox="0 0 360 210"
            className="w-full h-auto my-3"
            role="img"
            aria-label="Causal Lattice and Bulk Quarantine Schematic"
          >
            <line x1="20" y1="105" x2="340" y2="105" stroke="#1e293b" strokeWidth="1" strokeDasharray="3 3" />
            <line x1="180" y1="15" x2="180" y2="195" stroke="#1e293b" strokeWidth="1" strokeDasharray="3 3" />

            {/* Parallel Branes */}
            <ellipse cx="180" cy="105" rx="145" ry="76" fill="none" stroke="#1e293b" strokeWidth="1" />
            <ellipse cx="180" cy="105" rx="105" ry="52" fill="none" stroke="#334155" strokeWidth="1" />
            <circle cx="180" cy="105" r="24" fill="#0d1119" stroke="#06b6d4" strokeWidth="1.5" />
            <circle cx="180" cy="105" r="5" fill="#06b6d4" />

            {/* 6 Standard Model Rivets */}
            {[0, 60, 120, 180, 240, 300].map((deg) => {
              const rad = (deg * Math.PI) / 180;
              const x = 180 + 105 * Math.cos(rad);
              const y = 105 + 52 * Math.sin(rad);
              return (
                <g key={deg}>
                  <line x1="180" y1="105" x2={x} y2={y} stroke="#1e293b" strokeWidth="1" />
                  <circle cx={x} cy={y} r="4.5" fill="#0d1119" stroke="#94a3b8" strokeWidth="1.25" />
                </g>
              );
            })}

            <text x="26" y="30" className="fill-slate-500 font-mono text-[9px]">
              Bulk Quarantine Membrane
            </text>
            <text x="192" y="98" className="fill-cyan-400 font-mono text-[9px]">
              Quark Core
            </text>
          </svg>

          <div className="border-t border-slate-800/80 pt-3 flex items-center justify-between text-xs text-slate-400 font-mono">
            <span>POV: {activeHeroProfile.codename}</span>
            <span aria-hidden="true">·</span>
            <span>Book {activeBook.number}: {activeBook.title}</span>
          </div>
        </div>
      </section>

      {/* Saved Cloud Chronicles (when signed in) */}
      {userSignedIn && (
        <section className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-2">
            <div className="flex items-center gap-2">
              <Cloud className="w-4 h-4 text-cyan-400" />
              <h2 className="font-display text-2xl font-semibold text-slate-100">
                Cloud Chronicles
              </h2>
            </div>
            <span className="font-mono text-xs text-slate-400">
              {userDisplayName} · {cloudChronicles.length}{' '}
              {cloudChronicles.length === 1 ? 'chronicle' : 'chronicles'}
            </span>
          </div>

          {cloudChronicles.length === 0 ? (
            <div className="border border-slate-800 bg-[#0B0E17] p-5 text-sm text-slate-400">
              No cloud chronicles saved yet. Start any book below or import a checkpoint to persist your progress to Firestore.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {cloudChronicles.map((chr) => (
                <div
                  key={chr.id}
                  className="border border-slate-800 bg-[#0B0E17] p-4 flex flex-col justify-between gap-3"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-baseline justify-between gap-2 font-mono text-xs">
                      <span className="text-cyan-400">Book {chr.bookNumber}</span>
                      <span className="text-slate-400 tabular-nums">
                        Turn {chr.turnCount}
                      </span>
                    </div>
                    <h3 className="text-sm font-semibold text-slate-100 leading-snug">
                      {chr.title}
                    </h3>
                    <p className="text-xs text-slate-400">
                      {chr.gameState?.meta?.location || 'Watch Tower'}
                      {chr.endingReached ? ` · ${chr.endingReached}` : ''}
                    </p>
                  </div>

                  <div className="flex items-center justify-between gap-2 border-t border-slate-800/80 pt-3">
                    <button
                      type="button"
                      onClick={() => onResumeCloudChronicle(chr)}
                      disabled={isLoading}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-950 bg-cyan-400 hover:bg-cyan-300 rounded-md transition-colors disabled:opacity-50"
                    >
                      <span>Resume</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteCloudChronicle(chr.id)}
                      disabled={isLoading}
                      aria-label={`Delete ${chr.title}`}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs text-slate-400 hover:text-rose-300 border border-slate-800 hover:border-rose-500/40 rounded-md transition-colors disabled:opacity-50"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Delete</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* Step 1: Playable Hero Selection */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-2">
          <div>
            <h2 className="font-display text-2xl font-semibold text-slate-100">
              01. Select Your Playable Perspective
            </h2>
            <p className="text-sm text-slate-400 mt-1">
              Each hero experiences strict information asymmetry, sensory telemetry, and Enneagram stress or growth arcs.
            </p>
          </div>
          <span className="font-mono text-xs text-cyan-400 shrink-0">
            Selected: {activeHeroProfile.name}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {HERO_PROFILES.map((hero) => {
            const isSelected = selectedHero === hero.id;
            return (
              <button
                key={hero.id}
                type="button"
                onClick={() => onSelectHero(hero.id)}
                className={`relative overflow-hidden text-left p-5 border transition-colors flex flex-col justify-between gap-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500 ${
                  isSelected
                    ? 'border-cyan-400 bg-[#0E1522]'
                    : 'border-slate-800 bg-[#0B0E17] hover:border-slate-600'
                }`}
              >
                <img
                  src={hero.portraitUrl}
                  alt=""
                  aria-hidden="true"
                  loading="lazy"
                  className="pointer-events-none select-none absolute inset-y-0 left-[73%] -translate-x-1/2 h-full w-auto max-w-none opacity-40 z-0"
                />

                <div className="relative z-10 space-y-2">
                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="text-base font-semibold text-slate-100">
                      {hero.name}
                    </h3>
                    <span className="font-mono text-xs text-cyan-400 shrink-0">
                      {hero.codename}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-400">
                    <span>{hero.civilianRole}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono text-slate-300">{hero.enneagramCore}</span>
                  </div>

                  <p className="text-sm text-slate-300 leading-relaxed pt-1">
                    {hero.hook}
                  </p>
                </div>

                <div className="relative z-10 border-t border-slate-800/80 pt-3 space-y-1 text-xs text-slate-400">
                  <div>
                    <span className="text-slate-500">Suit: </span>
                    <span className="text-slate-200">{hero.suitName}</span>
                  </div>
                  <div>
                    <span className="text-slate-500">Kit: </span>
                    <span className="text-slate-300">
                      {hero.signatureMoves.map((m) => m.name).join(' · ')}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-500">Branch: </span>
                    <span className="text-slate-300">{hero.powerBranch}</span>
                  </div>
                  <div>
                    <span className="text-slate-500">Arrows: </span>
                    <span className="text-slate-300">
                      Stress → {hero.stressArrow.split(' ')[0]} · Growth → {hero.growthArrow.split(' ')[0]}
                    </span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Step 2: Starting Entry Point */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-2">
          <div>
            <h2 className="font-display text-2xl font-semibold text-slate-100">
              02. Select Starting Entry Point
            </h2>
            <p className="text-sm text-slate-400 mt-1">
              Begin with Book I for the complete tragic arc, or jump straight into any later volume with canonical state presets.
            </p>
          </div>
          <span className="font-mono text-xs text-cyan-400 shrink-0">
            Selected: Book {activeBook.number} · {activeBook.title}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {BOOKS.map((book) => {
            const isSelected = selectedBook === book.number;
            return (
              <button
                key={book.number}
                type="button"
                onClick={() => onSelectBook(book.number)}
                className={`text-left p-4 border transition-colors flex flex-col justify-between gap-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500 ${
                  isSelected
                    ? 'border-cyan-400 bg-[#0E1522]'
                    : 'border-slate-800 bg-[#0B0E17] hover:border-slate-600'
                }`}
              >
                <div className="space-y-3">
                  <div className="space-y-1.5">
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="font-mono text-xs text-slate-400">
                        Book {book.number}
                      </span>
                      {book.recommended && (
                        <span className="font-mono text-[11px] text-cyan-400">
                          Recommended
                        </span>
                      )}
                    </div>
                    <h3 className="font-display text-lg font-semibold text-slate-100">
                      {book.title}
                    </h3>
                    <p className="text-xs text-slate-400">{book.subtitle}</p>
                  </div>

                  <div className="w-full overflow-hidden border border-slate-800/80 bg-[#07090E]">
                    <img
                      src={book.coverUrl}
                      alt={`Book ${book.number}: ${book.title} — ${book.subtitle} cover`}
                      loading="lazy"
                      className="block w-full h-auto"
                    />
                  </div>

                  <p className="text-xs text-slate-300 leading-relaxed">
                    {book.premise}
                  </p>
                </div>

                <div className="border-t border-slate-800/80 pt-2 space-y-1 text-[11px] text-slate-400">
                  <div>{book.genreTone}</div>
                  <div className="font-mono text-cyan-400/90">{book.skyquakeTier}</div>
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </main>
  );
};
