import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import type { BookNumber, GameState, HeroId } from '../types/horizon';
import { BOOKS, HERO_PROFILES } from '../data/horizonLore';

interface HeptalogyIndexViewProps {
  gameState: GameState | null;
  selectedHero: HeroId;
  onSelectHero: (heroId: HeroId) => void;
  selectedBook: BookNumber;
  onSelectBook: (bookNumber: BookNumber) => void;
  onJumpToBook: (heroId: HeroId, bookNumber: BookNumber) => void;
  isLoading: boolean;
}

interface RosterRegion {
  x: number;
  y: number;
  w: number;
  h: number;
  hitLeftPct: number;
  hitWidthPct: number;
  badgeLeftPct: number;
  badgeAlign: 'left' | 'center' | 'right';
}

const ROSTER_ORDER: HeroId[] = [
  'Quentin',
  'Clara',
  'Elaine',
  'Nova',
  'Floyd',
  'Elias',
  'Grant',
];

const ROSTER_REGIONS: Record<HeroId, RosterRegion> = {
  Quentin: {
    x: 24,
    y: 170,
    w: 252,
    h: 510,
    hitLeftPct: 0,
    hitWidthPct: 19.2,
    badgeLeftPct: 10.9,
    badgeAlign: 'left',
  },
  Clara: {
    x: 252,
    y: 205,
    w: 208,
    h: 471,
    hitLeftPct: 19.2,
    hitWidthPct: 12.9,
    badgeLeftPct: 25.9,
    badgeAlign: 'center',
  },
  Elaine: {
    x: 424,
    y: 192,
    w: 224,
    h: 488,
    hitLeftPct: 32.1,
    hitWidthPct: 12.5,
    badgeLeftPct: 38.9,
    badgeAlign: 'center',
  },
  Nova: {
    x: 604,
    y: 222,
    w: 180,
    h: 466,
    hitLeftPct: 44.6,
    hitWidthPct: 11.4,
    badgeLeftPct: 50.4,
    badgeAlign: 'center',
  },
  Floyd: {
    x: 758,
    y: 198,
    w: 218,
    h: 484,
    hitLeftPct: 56.0,
    hitWidthPct: 13.6,
    badgeLeftPct: 63.0,
    badgeAlign: 'center',
  },
  Elias: {
    x: 938,
    y: 288,
    w: 230,
    h: 412,
    hitLeftPct: 69.6,
    hitWidthPct: 12.7,
    badgeLeftPct: 76.5,
    badgeAlign: 'center',
  },
  Grant: {
    x: 1098,
    y: 146,
    w: 268,
    h: 564,
    hitLeftPct: 82.3,
    hitWidthPct: 17.7,
    badgeLeftPct: 89.5,
    badgeAlign: 'right',
  },
};

export const HeptalogyIndexView: React.FC<HeptalogyIndexViewProps> = ({
  gameState,
  selectedHero,
  onSelectHero,
  selectedBook,
  onSelectBook,
  onJumpToBook,
  isLoading,
}) => {
  const activeBook = gameState?.meta.book_number;
  const activeHeroId: HeroId = selectedHero;
  const activeHero = HERO_PROFILES.find((h) => h.id === activeHeroId) ?? HERO_PROFILES[0];
  const spot = ROSTER_REGIONS[activeHeroId];
  const cornerLen = 22;

  // Looping carousel: [Book 7 clone, Book 1..7, Book 1 clone]
  const totalBooks = BOOKS.length;
  const loopedBooks = [BOOKS[totalBooks - 1], ...BOOKS, BOOKS[0]];

  const [trackIndex, setTrackIndex] = useState<number>(selectedBook);
  const [isTransitionEnabled, setIsTransitionEnabled] = useState<boolean>(true);
  const [dragOffsetPx, setDragOffsetPx] = useState<number>(0);
  const [isHorizontalDrag, setIsHorizontalDrag] = useState<boolean>(false);

  const viewportRef = useRef<HTMLDivElement>(null);
  const dragStateRef = useRef<{
    active: boolean;
    pointerId: number | null;
    startX: number;
    startY: number;
    lockedHorizontal: boolean;
    lockedVertical: boolean;
  }>({
    active: false,
    pointerId: null,
    startX: 0,
    startY: 0,
    lockedHorizontal: false,
    lockedVertical: false,
  });

  const logicalBookIndex =
    trackIndex === 0
      ? totalBooks - 1
      : trackIndex === totalBooks + 1
        ? 0
        : trackIndex - 1;
  const currentCarouselBook = BOOKS[logicalBookIndex] ?? BOOKS[0];

  // Listen to external selectedBook changes (e.g. from Chronicle page or vertical preview switcher)
  useEffect(() => {
    if (selectedBook >= 1 && selectedBook <= totalBooks && selectedBook !== currentCarouselBook.number) {
      setIsTransitionEnabled(false);
      setTrackIndex(selectedBook);
    }
  }, [selectedBook, totalBooks, currentCarouselBook.number]);

  const goNext = () => {
    if (trackIndex >= totalBooks + 1) {
      const nextBook = BOOKS[1].number;
      onSelectBook(nextBook);
      setIsTransitionEnabled(false);
      setTrackIndex(1);
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          setIsTransitionEnabled(true);
          setTrackIndex(2);
        });
      });
      return;
    }
    const nextIdx = (logicalBookIndex + 1) % totalBooks;
    onSelectBook(BOOKS[nextIdx].number);
    setIsTransitionEnabled(true);
    setTrackIndex((prev) => prev + 1);
  };

  const goPrev = () => {
    if (trackIndex <= 0) {
      const prevBook = BOOKS[totalBooks - 2].number;
      onSelectBook(prevBook);
      setIsTransitionEnabled(false);
      setTrackIndex(totalBooks);
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          setIsTransitionEnabled(true);
          setTrackIndex(totalBooks - 1);
        });
      });
      return;
    }
    const prevIdx = (logicalBookIndex - 1 + totalBooks) % totalBooks;
    onSelectBook(BOOKS[prevIdx].number);
    setIsTransitionEnabled(true);
    setTrackIndex((prev) => prev - 1);
  };

  const goToBookIndex = (idx: number) => {
    onSelectBook(BOOKS[idx].number);
    setIsTransitionEnabled(true);
    setTrackIndex(idx + 1);
  };

  const handleTrackTransitionEnd = (e: React.TransitionEvent<HTMLDivElement>) => {
    if (e.target !== e.currentTarget || e.propertyName !== 'transform') return;
    if (trackIndex === 0) {
      setIsTransitionEnabled(false);
      setTrackIndex(totalBooks);
    } else if (trackIndex === totalBooks + 1) {
      setIsTransitionEnabled(false);
      setTrackIndex(1);
    }
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    if ((e.target as HTMLElement).closest('button, a')) return;

    dragStateRef.current = {
      active: true,
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      lockedHorizontal: false,
      lockedVertical: false,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = dragStateRef.current;
    if (!d.active || d.pointerId !== e.pointerId || d.lockedVertical) return;

    const dx = e.clientX - d.startX;
    const dy = e.clientY - d.startY;

    if (!d.lockedHorizontal) {
      if (Math.abs(dy) > 8 && Math.abs(dy) > Math.abs(dx)) {
        d.lockedVertical = true;
        return;
      }
      if (Math.abs(dx) > 8) {
        d.lockedHorizontal = true;
        setIsHorizontalDrag(true);
        try {
          e.currentTarget.setPointerCapture(e.pointerId);
        } catch {
          // Ignore pointer capture failures
        }
      } else {
        return;
      }
    }

    setDragOffsetPx(dx);
  };

  const finishDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = dragStateRef.current;
    if (!d.active || d.pointerId !== e.pointerId) return;

    const wasHorizontal = d.lockedHorizontal;
    const finalDx = e.clientX - d.startX;

    dragStateRef.current.active = false;
    dragStateRef.current.pointerId = null;
    dragStateRef.current.lockedHorizontal = false;
    dragStateRef.current.lockedVertical = false;
    setIsHorizontalDrag(false);
    setDragOffsetPx(0);

    if (!wasHorizontal) return;

    const width = viewportRef.current?.offsetWidth ?? 600;
    const threshold = Math.min(72, Math.max(40, width * 0.12));

    if (finalDx <= -threshold) {
      goNext();
    } else if (finalDx >= threshold) {
      goPrev();
    } else {
      setIsTransitionEnabled(true);
    }
  };

  const handleCarouselKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      goNext();
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      goPrev();
    }
  };

  const badgeTransform =
    spot.badgeAlign === 'left'
      ? 'translateX(-15%)'
      : spot.badgeAlign === 'right'
        ? 'translateX(-85%)'
        : 'translateX(-50%)';

  return (
    <main className="mx-auto w-full min-w-0 max-w-[1160px] px-4 py-8 sm:px-6 space-y-8">
      <div className="border-b border-slate-800 pb-6 space-y-5">
        <div className="space-y-1">
          <p className="font-mono text-xs text-cyan-400">
            Seven-Book Narrative Architecture
          </p>
          <h1 className="font-display text-3xl font-semibold text-slate-100">
            The Horizon Watch Heptalogy
          </h1>
          <p className="text-sm text-slate-400 max-w-2xl">
            Trace the seven-volume arc from the Watch Tower’s public debut in Tower to the final reckoning in Dower. Tap any operative below to highlight their dossier perspective, or open a new branch at any volume as{' '}
            <span className="text-slate-200 font-medium">{activeHero.name}</span>.
          </p>
        </div>

        {/* Roster Portrait with Interactive Active POV Spotlight Overlay */}
        <div className="border border-slate-800 bg-[#07090E] overflow-hidden">
          <div className="relative w-full aspect-[1376/768] overflow-hidden bg-[#07090E]">
            <img
              src="/assets/aistudio/horizonwatch-roster_b7e36659.jpg"
              alt={`Horizon Watch full team roster with ${activeHero.name} highlighted`}
              className="block h-full w-full object-cover select-none"
            />

            {/* Soft spotlight mask + HUD targeting brackets */}
            <svg
              viewBox="0 0 1376 768"
              className="pointer-events-none absolute inset-0 h-full w-full"
              aria-hidden="true"
            >
              <defs>
                <filter id="roster-spotlight-blur" x="-25%" y="-25%" width="150%" height="150%">
                  <feGaussianBlur stdDeviation="16" />
                </filter>
                <mask id="roster-spotlight-mask">
                  <rect width="1376" height="768" fill="white" />
                  <rect
                    x={spot.x}
                    y={spot.y}
                    width={spot.w}
                    height={spot.h}
                    rx="28"
                    fill="black"
                    filter="url(#roster-spotlight-blur)"
                  />
                </mask>
              </defs>

              <rect
                width="1376"
                height="768"
                fill="rgba(7, 9, 14, 0.62)"
                mask="url(#roster-spotlight-mask)"
              />

              {/* Subtle bounding frame & bright corner brackets around active hero */}
              <rect
                x={spot.x}
                y={spot.y}
                width={spot.w}
                height={spot.h}
                rx="8"
                fill="none"
                stroke="#00C8FF"
                strokeOpacity="0.28"
                strokeWidth="1.5"
              />
              <g stroke="#00C8FF" strokeWidth="3.5" strokeLinecap="square" fill="none">
                <path d={`M ${spot.x} ${spot.y + cornerLen} L ${spot.x} ${spot.y} L ${spot.x + cornerLen} ${spot.y}`} />
                <path d={`M ${spot.x + spot.w - cornerLen} ${spot.y} L ${spot.x + spot.w} ${spot.y} L ${spot.x + spot.w} ${spot.y + cornerLen}`} />
                <path d={`M ${spot.x} ${spot.y + spot.h - cornerLen} L ${spot.x} ${spot.y + spot.h} L ${spot.x + cornerLen} ${spot.y + spot.h}`} />
                <path d={`M ${spot.x + spot.w - cornerLen} ${spot.y + spot.h} L ${spot.x + spot.w} ${spot.y + spot.h} L ${spot.x + spot.w} ${spot.y + spot.h - cornerLen}`} />
              </g>
            </svg>

            {/* Interactive tap/click zones for each operative */}
            {ROSTER_ORDER.map((heroId) => {
              const region = ROSTER_REGIONS[heroId];
              const hero = HERO_PROFILES.find((h) => h.id === heroId)!;
              const isSelected = heroId === activeHeroId;
              return (
                <button
                  key={heroId}
                  type="button"
                  onClick={() => onSelectHero(heroId)}
                  aria-label={`Select ${hero.name} (${hero.codename})`}
                  aria-pressed={isSelected}
                  style={{
                    left: `${region.hitLeftPct}%`,
                    width: `${region.hitWidthPct}%`,
                  }}
                  className="absolute inset-y-0 z-10 cursor-pointer bg-transparent transition-colors hover:bg-cyan-400/[0.06] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-cyan-400"
                />
              );
            })}

            {/* Floating callout anchored near the highlighted character */}
            <div
              style={{
                left: `${spot.badgeLeftPct}%`,
                top: `${Math.max(4, ((spot.y - 54) / 768) * 100)}%`,
                transform: badgeTransform,
              }}
              className="pointer-events-none absolute z-20 hidden sm:flex items-center gap-2 whitespace-nowrap border border-cyan-400/60 bg-[#07090E]/90 px-2.5 py-1 backdrop-blur-sm shadow-lg transition-all duration-200"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-cyan-400" aria-hidden="true" />
              <span className="font-mono text-[11px] uppercase tracking-wider text-cyan-300">
                {activeHero.codename}
              </span>
              <span className="text-slate-600" aria-hidden="true">·</span>
              <span className="text-xs font-medium text-slate-100">
                {activeHero.name}
              </span>
            </div>
          </div>

          <div className="border-t border-slate-800/80 bg-[#0B0E17] px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-[11px] uppercase tracking-wider text-cyan-400">
                Active Perspective
              </span>
              <span className="text-slate-600" aria-hidden="true">·</span>
              <span className="font-medium text-slate-100">{activeHero.name}</span>
              <span className="font-mono text-cyan-300/90">({activeHero.codename})</span>
            </div>
            <div className="font-mono text-[11px] text-slate-400">
              {activeHero.enneagramCore} · Tap any character to switch
            </div>
          </div>
        </div>
      </div>

      {/* Swipeable, Looping Seven-Volume Carousel */}
      <section
        aria-label="Heptalogy volume carousel"
        aria-roledescription="carousel"
        tabIndex={0}
        onKeyDown={handleCarouselKeyDown}
        className="w-full min-w-0 space-y-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500"
      >
        {/* Top Carousel Controls & Compact Numbered Volume Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {BOOKS.map((book, idx) => {
              const isActiveSlide = logicalBookIndex === idx;
              const isCurrentRun = activeBook === book.number;
              return (
                <button
                  key={book.number}
                  type="button"
                  onClick={() => goToBookIndex(idx)}
                  aria-label={`Book ${book.number}: ${book.title}`}
                  aria-current={isActiveSlide ? 'true' : undefined}
                  className={`inline-flex h-8 min-w-[2rem] items-center justify-center gap-1 px-2.5 text-xs font-mono border transition-colors shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500 ${
                    isActiveSlide
                      ? 'border-cyan-400 bg-[#0E1522] text-cyan-300'
                      : 'border-slate-800 bg-[#0B0E17] text-slate-400 hover:border-slate-600 hover:text-slate-200'
                  }`}
                >
                  <span>{book.number}</span>
                  {isCurrentRun && (
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" aria-label="Active volume" />
                  )}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <span className="font-mono text-xs text-slate-400 tabular-nums mr-1">
              {currentCarouselBook.number} / {totalBooks}
            </span>
            <button
              type="button"
              onClick={goPrev}
              aria-label="Previous book"
              className="inline-flex h-8 w-8 items-center justify-center border border-slate-700 bg-[#0B0E17] text-slate-200 hover:border-cyan-400 hover:text-cyan-300 rounded-md transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={goNext}
              aria-label="Next book"
              className="inline-flex h-8 w-8 items-center justify-center border border-slate-700 bg-[#0B0E17] text-slate-200 hover:border-cyan-400 hover:text-cyan-300 rounded-md transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Swipe Viewport */}
        <div
          ref={viewportRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={finishDrag}
          onPointerCancel={finishDrag}
          style={{ touchAction: 'pan-y' }}
          className="relative w-full min-w-0 overflow-hidden border border-slate-800 bg-[#0B0E17] select-none cursor-grab active:cursor-grabbing"
        >
          <div
            onTransitionEnd={handleTrackTransitionEnd}
            style={{
              transform: `translate3d(calc(${-trackIndex * 100}% + ${dragOffsetPx}px), 0, 0)`,
            }}
            className={`flex w-full items-stretch ${
              !isHorizontalDrag && isTransitionEnabled
                ? 'transition-transform duration-300 ease-out'
                : 'transition-none'
            }`}
          >
            {loopedBooks.map((book, slideIdx) => {
              const isCurrent = activeBook === book.number;
              const isClone = slideIdx === 0 || slideIdx === loopedBooks.length - 1;
              return (
                <article
                  key={`${slideIdx}-${book.number}`}
                  aria-hidden={isClone || slideIdx !== trackIndex}
                  className={`w-full min-w-full shrink-0 p-5 sm:p-7 grid grid-cols-1 md:grid-cols-12 gap-6 items-center ${
                    isCurrent ? 'bg-[#0E1522]' : ''
                  }`}
                >
                  <div className="md:col-span-4 lg:col-span-3 min-w-0">
                    <div className="mx-auto max-w-[230px] md:max-w-none overflow-hidden border border-slate-800/90 bg-[#07090E]">
                      <img
                        src={book.coverUrl}
                        alt={`Book ${book.number}: ${book.title} — ${book.subtitle} cover`}
                        draggable={false}
                        className="block w-full h-auto pointer-events-none"
                      />
                    </div>
                  </div>

                  <div className="md:col-span-8 lg:col-span-9 min-w-0 space-y-4 select-text">
                    <div className="space-y-1.5">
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

                      <h2 className="font-display text-2xl sm:text-3xl font-semibold text-slate-100">
                        {book.title}: {book.subtitle}
                      </h2>
                    </div>

                    <p className="text-sm text-slate-300 leading-relaxed max-w-2xl">
                      {book.premise}
                    </p>

                    <div className="space-y-1.5 text-xs text-slate-400 border-t border-slate-800/80 pt-3">
                      <p>
                        <span className="text-slate-300 font-medium">Skyquake Signature: </span>
                        {book.skyquakeDescription}
                      </p>
                      <p>
                        <span className="text-slate-300 font-medium">Central Tension: </span>
                        {book.keyDilemma}
                      </p>
                    </div>

                    <div className="pt-1 flex flex-wrap items-center justify-between gap-3">
                      <button
                        type="button"
                        disabled={isLoading}
                        onClick={() => onJumpToBook(activeHeroId, book.number)}
                        className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-slate-950 bg-cyan-400 hover:bg-cyan-300 rounded-md transition-colors whitespace-nowrap disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
                      >
                        <span>Start Book {book.number} as {activeHero.codename}</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>

                      <span className="font-mono text-[11px] text-slate-500">
                        Swipe or use arrows · Loops Books I–VII
                      </span>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>
    </main>
  );
};
