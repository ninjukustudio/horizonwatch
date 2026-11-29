import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, Cloud, Download, RotateCcw, Send, Upload } from 'lucide-react';
import type { BookNumber, GameState, TurnEntry } from '../types/horizon';
import { BOOK_DEFAULT_TELEMETRY, BOOKS } from '../data/horizonLore';

interface ChronicleConsoleProps {
  turns: TurnEntry[];
  gameState: GameState;
  isLoading: boolean;
  isHydratingChoices: boolean;
  error: string | null;
  isCloudSynced: boolean;
  canSaveToCloud: boolean;
  isSavingToCloud: boolean;
  onSaveToCloud: () => void;
  onSelectChoice: (choiceText: string) => void;
  onAdvanceBook: (nextBook: BookNumber) => void;
  onRetryLast: () => void;
  onExportMarkdown: () => void;
  onExportJson: () => void;
  onImportFile: (file: File) => void;
  onResetSession: () => void;
}

export const ChronicleConsole: React.FC<ChronicleConsoleProps> = ({
  turns,
  gameState,
  isLoading,
  isHydratingChoices,
  error,
  isCloudSynced,
  canSaveToCloud,
  isSavingToCloud,
  onSaveToCloud,
  onSelectChoice,
  onAdvanceBook,
  onRetryLast,
  onExportMarkdown,
  onExportJson,
  onImportFile,
  onResetSession,
}) => {
  const [customAction, setCustomAction] = useState('');
  const [showArchive, setShowArchive] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onImportFile(file);
    }
    e.target.value = '';
  };

  const currentTurn = turns[turns.length - 1];
  const pastTurns = turns.slice(0, -1);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [turns.length, isLoading]);

  const handleCustomSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = customAction.trim();
    if (!trimmed || isLoading) return;
    setCustomAction('');
    onSelectChoice(trimmed);
  };

  if (!currentTurn) {
    return null;
  }

  const nextBookNumber =
    gameState.meta.book_number < 7
      ? ((gameState.meta.book_number + 1) as BookNumber)
      : null;
  const nextBook = nextBookNumber
    ? BOOKS.find((b) => b.number === nextBookNumber)
    : null;

  return (
    <section className="flex-1 flex flex-col min-w-0 bg-[#07090E]">
      {/* Top Telemetry Ribbon */}
      <div className="border-b border-slate-800/90 bg-[#0B0E17] px-5 py-3 flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-slate-300">
          <span className="font-mono font-semibold text-cyan-400">
            Book {currentTurn.scene_header.book_number} · {currentTurn.scene_header.book_title}
          </span>
          <span className="text-slate-600" aria-hidden="true">·</span>
          <span className="text-slate-200">{currentTurn.scene_header.chapter_beat}</span>
          <span className="text-slate-600" aria-hidden="true">·</span>
          <span className="text-slate-400">{currentTurn.scene_header.location}</span>
          <span className="text-slate-600" aria-hidden="true">·</span>
          <span className="font-mono text-[11px] text-slate-400">
            {currentTurn.scene_header.skyquake_tier ||
              gameState.meta.skyquake_tier ||
              BOOK_DEFAULT_TELEMETRY[currentTurn.scene_header.book_number].skyquake_tier}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-4 text-xs">
          <div className="flex items-center gap-2 text-slate-300">
            <span className="text-slate-400">POV:</span>
            <span className="font-medium text-slate-100">
              {currentTurn.scene_header.active_pov_hero}
            </span>
            <span className="text-slate-600" aria-hidden="true">·</span>
            <span className="font-mono text-cyan-300">
              {currentTurn.scene_header.active_enneagram_state}
            </span>
            <span className="text-slate-600" aria-hidden="true">·</span>
            <span className={`font-mono ${isCloudSynced ? 'text-emerald-400' : 'text-slate-400'}`}>
              {isCloudSynced ? 'Cloud Synced' : 'Local Session'}
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {canSaveToCloud && (
              <button
                type="button"
                onClick={onSaveToCloud}
                disabled={isLoading || isHydratingChoices || isSavingToCloud}
                className="inline-flex items-center gap-1.5 text-xs text-cyan-200 hover:text-cyan-100 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500 rounded px-2.5 py-1 border border-cyan-500/50 bg-[#0E1522] disabled:opacity-50"
              >
                <Cloud className="w-3.5 h-3.5" />
                <span>{isSavingToCloud ? 'Saving...' : 'Save to Cloud'}</span>
              </button>
            )}
            <input
              ref={fileInputRef}
              type="file"
              accept=".json,.md,.markdown,application/json,text/markdown"
              onChange={handleFileChange}
              className="hidden"
              aria-label="Import Checkpoint File"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={isLoading || isHydratingChoices}
              className="inline-flex items-center gap-1.5 text-xs text-slate-300 hover:text-cyan-200 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500 rounded px-2 py-1 border border-slate-800 bg-[#07090E] disabled:opacity-50"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>Import</span>
            </button>
            <button
              type="button"
              onClick={onExportMarkdown}
              className="inline-flex items-center gap-1.5 text-xs text-slate-300 hover:text-slate-100 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500 rounded px-2 py-1 border border-slate-800 bg-[#07090E]"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export .md</span>
            </button>
            <button
              type="button"
              onClick={onExportJson}
              className="inline-flex items-center gap-1.5 text-xs text-slate-300 hover:text-cyan-200 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500 rounded px-2 py-1 border border-slate-800 bg-[#07090E]"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export .json</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Scrollable Narrative Viewport */}
      <div className="flex-1 overflow-y-auto px-5 py-6 sm:px-8 lg:px-12 space-y-8">
        {/* Previous Turns Archive Toggle */}
        {pastTurns.length > 0 && (
          <div className="max-w-2xl border-b border-slate-800/80 pb-4">
            <button
              type="button"
              onClick={() => setShowArchive((prev) => !prev)}
              className="text-xs font-mono text-slate-400 hover:text-cyan-300 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500 rounded"
            >
              {showArchive
                ? `Hide earlier turns (${pastTurns.length})`
                : `Show earlier turns (${pastTurns.length})`}
            </button>

            {showArchive && (
              <div className="mt-5 space-y-8">
                {pastTurns.map((turn) => (
                  <article
                    key={turn.id}
                    className="space-y-3 border-b border-slate-800/60 pb-6 last:border-b-0"
                  >
                    <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-slate-500">
                      <span>Turn {turn.turn_number}</span>
                      <span aria-hidden="true">·</span>
                      <span>
                        Book {turn.scene_header.book_number}: {turn.scene_header.book_title}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{turn.scene_header.location}</span>
                    </div>

                    {turn.player_action && (
                      <p className="text-xs font-mono text-cyan-400/90">
                        Action taken: {turn.player_action}
                      </p>
                    )}

                    <div className="space-y-3.5 text-sm text-slate-400 leading-relaxed">
                      {turn.narrative_paragraphs.map((p, idx) => (
                        <p key={idx}>{p}</p>
                      ))}
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Active Narrative Scene */}
        <article className="max-w-2xl space-y-5">
          <div className="space-y-1">
            <div className="flex items-center gap-2 font-mono text-xs text-slate-400">
              <span>Turn {currentTurn.turn_number}</span>
              <span aria-hidden="true">·</span>
              <span>{currentTurn.scene_header.chapter_beat}</span>
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-semibold text-slate-50 leading-tight">
              {currentTurn.scene_header.location}
            </h1>
          </div>

          {currentTurn.player_action && (
            <div className="border-y border-slate-800/80 py-2.5 text-xs font-mono text-cyan-300">
              Your decision: {currentTurn.player_action}
            </div>
          )}

          {currentTurn.curator_telemetry_bleed && (
            <div className="border border-amber-500/35 bg-amber-950/20 p-4 space-y-1">
              <div className="font-mono text-[11px] uppercase tracking-wider text-amber-400">
                Boundary Curator Telemetry Bleed
              </div>
              <p className="font-mono text-xs text-amber-200/90 leading-relaxed">
                {currentTurn.curator_telemetry_bleed}
              </p>
            </div>
          )}

          <div className="space-y-5 text-[15.5px] sm:text-base text-slate-200 leading-[1.78]">
            {currentTurn.narrative_paragraphs.map((paragraph, idx) => (
              <p
                key={idx}
                className={
                  idx === 0
                    ? 'first-letter:font-display first-letter:text-4xl first-letter:font-semibold first-letter:text-cyan-300 first-letter:float-left first-letter:mr-2.5 first-letter:mt-1 first-letter:leading-none'
                    : ''
                }
              >
                {paragraph}
              </p>
            ))}
          </div>
        </article>

        {/* Book Transition Banner */}
        {currentTurn.book_transition_hint && nextBook && !currentTurn.ending_reached && (
          <div className="max-w-2xl border border-cyan-500/40 bg-[#0C1420] p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="space-y-1">
              <div className="font-mono text-xs text-cyan-400">
                Chapter Climax Reached
              </div>
              <p className="text-sm text-slate-200 leading-relaxed">
                {currentTurn.book_transition_hint}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onAdvanceBook(nextBook.number)}
              disabled={isLoading || isHydratingChoices}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-slate-950 bg-cyan-400 hover:bg-cyan-300 rounded-md transition-colors whitespace-nowrap shrink-0 disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
            >
              <span>Advance to Book {nextBook.number}: {nextBook.title}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Ending Reached Banner */}
        {currentTurn.ending_reached && (
          <div className="max-w-2xl border border-slate-700 bg-[#0D1119] p-6 space-y-4">
            <div className="space-y-1">
              <div className="font-mono text-xs uppercase tracking-wider text-cyan-400">
                Heptalogy Resolution
              </div>
              <h2 className="font-display text-2xl font-semibold text-slate-50">
                {currentTurn.ending_reached}
              </h2>
            </div>
            <p className="text-sm text-slate-300 leading-relaxed">
              This timeline’s ledger has settled. You can continue exploring the epilogue,
              export your full chronicle, or begin a new perspective across the heptalogy.
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={onExportMarkdown}
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-slate-100 bg-slate-900 border border-slate-700 hover:border-cyan-500 rounded-md transition-colors whitespace-nowrap"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export Markdown</span>
              </button>
              <button
                type="button"
                onClick={onExportJson}
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-slate-100 bg-slate-900 border border-slate-700 hover:border-cyan-500 rounded-md transition-colors whitespace-nowrap"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export Checkpoint (.json)</span>
              </button>
              <button
                type="button"
                onClick={onResetSession}
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-slate-950 bg-cyan-400 hover:bg-cyan-300 rounded-md transition-colors whitespace-nowrap"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Start New Perspective</span>
              </button>
            </div>
          </div>
        )}

        {/* Error Display */}
        {error && (
          <div className="max-w-2xl border border-rose-500/50 bg-rose-950/30 p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <p className="text-sm text-rose-200">{error}</p>
            <button
              type="button"
              onClick={onRetryLast}
              disabled={isLoading || isHydratingChoices}
              className="px-3.5 py-1.5 text-xs font-medium text-rose-100 bg-rose-900/60 border border-rose-500/50 hover:bg-rose-900 rounded-md transition-colors whitespace-nowrap shrink-0"
            >
              Retry Turn
            </button>
          </div>
        )}

        {/* Decision Matrix */}
        <section className="max-w-2xl border-t border-slate-800/80 pt-6 space-y-4">
          <div className="flex items-baseline justify-between">
            <h2 className="font-sans text-xs font-semibold uppercase tracking-wider text-slate-400">
              Decision Matrix
            </h2>
            {isHydratingChoices ? (
              <span className="font-mono text-xs text-cyan-400">
                Regenerating choices for restored turn...
              </span>
            ) : (
              isLoading && (
                <span className="font-mono text-xs text-cyan-400">
                  Calculating causal outcome...
                </span>
              )
            )}
          </div>

          <div className="space-y-2.5">
            {currentTurn.choices.map((choice, idx) => (
                <button
                key={choice.id || idx}
                type="button"
                disabled={isLoading || isHydratingChoices}
                onClick={() => onSelectChoice(`${choice.label}: ${choice.description}`)}
                className="w-full text-left border border-slate-800 bg-[#0B0E17] hover:border-cyan-500/70 hover:bg-[#0E1522] p-4 transition-colors disabled:opacity-50 disabled:cursor-wait focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500"
              >
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <span className="text-sm font-semibold text-slate-100">
                    {idx + 1}. {choice.label}
                  </span>
                  {choice.tags && choice.tags.length > 0 && (
                    <span className="font-mono text-[11px] text-cyan-400">
                      {choice.tags.join(' · ')}
                    </span>
                  )}
                </div>
                <p className="text-xs sm:text-sm text-slate-400 mt-1 leading-relaxed">
                  {choice.description}
                </p>
              </button>
            ))}
          </div>

          {/* Custom Action / Dialogue Input */}
          <form onSubmit={handleCustomSubmit} className="pt-2">
            <label htmlFor="custom-action-input" className="sr-only">
              Custom Action or Dialogue
            </label>
            <div className="flex gap-2">
              <input
                id="custom-action-input"
                type="text"
                value={customAction}
                onChange={(e) => setCustomAction(e.target.value)}
                disabled={isLoading || isHydratingChoices}
                placeholder="Write a custom action, equation check, or spoken dialogue..."
                className="flex-1 min-w-0 border border-slate-800 bg-[#0B0E17] px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:border-cyan-500 focus:outline-none disabled:opacity-50"
              />
              <button
                type="submit"
                disabled={isLoading || isHydratingChoices || !customAction.trim()}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-slate-950 bg-cyan-400 hover:bg-cyan-300 rounded-md transition-colors disabled:opacity-40 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
              >
                <span>Submit Action</span>
                <Send className="w-3.5 h-3.5" />
              </button>
            </div>
          </form>
        </section>

        <div ref={bottomRef} className="h-4" />
      </div>
    </section>
  );
};
