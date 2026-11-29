import React, { useEffect } from 'react';
import { GitMerge, RefreshCw, X } from 'lucide-react';
import type {
  CheckpointComparison,
  GameState,
  ParsedCheckpoint,
  TurnEntry,
} from '../types/horizon';

interface CompareCheckpointModalProps {
  incoming: ParsedCheckpoint;
  existing: { gameState: GameState; turns: TurnEntry[] } | null;
  comparison: CheckpointComparison;
  onConfirmReplace: () => void;
  onConfirmMerge: () => void;
  onCancel: () => void;
}

function formatSourceLabel(format: ParsedCheckpoint['sourceFormat']): string {
  if (format === 'json') return 'JSON Checkpoint Bundle';
  if (format === 'markdown-embedded') return 'Markdown Chronicle (Embedded State)';
  return 'Legacy Markdown Log (Choices will regenerate)';
}

function formatTurnRange(turns: TurnEntry[]): string {
  if (turns.length === 0) return 'None';
  const first = turns[0].turn_number;
  const last = turns[turns.length - 1].turn_number;
  if (first === last) return `Turn ${first} (1 total)`;
  return `Turns ${first}–${last} (${turns.length} total)`;
}

function formatDelta(
  currentVal: number,
  incomingVal: number,
  invertGood = false
): { text: string; className: string } {
  const diff = incomingVal - currentVal;
  if (diff === 0) return { text: '0%', className: 'text-slate-500' };
  const sign = diff > 0 ? `+${diff}%` : `${diff}%`;
  const isPositiveOutcome = invertGood ? diff < 0 : diff > 0;
  return {
    text: sign,
    className: isPositiveOutcome ? 'text-emerald-400' : 'text-amber-400',
  };
}

export const CompareCheckpointModal: React.FC<CompareCheckpointModalProps> = ({
  incoming,
  existing,
  comparison,
  onConfirmReplace,
  onConfirmMerge,
  onCancel,
}) => {
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCancel();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onCancel]);

  const inState = incoming.gameState;
  const exState = existing?.gameState ?? null;

  const meterRows = [
    {
      label: 'Subprotonic Containment',
      ex: exState?.core_meters.subprotonic_containment,
      inc: inState.core_meters.subprotonic_containment,
      invertGood: false,
    },
    {
      label: 'Clara Stability',
      ex: exState?.core_meters.clara_chronodynamic_stability,
      inc: inState.core_meters.clara_chronodynamic_stability,
      invertGood: false,
    },
    {
      label: 'Entropy Debt',
      ex: exState?.core_meters.entropy_debt,
      inc: inState.core_meters.entropy_debt,
      invertGood: true,
    },
    {
      label: 'Circuit Cohesion',
      ex: exState?.core_meters.circuit_cohesion,
      inc: inState.core_meters.circuit_cohesion,
      invertGood: false,
    },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="compare-checkpoint-title"
      onClick={onCancel}
    >
      <div
        className="w-full max-w-3xl border border-slate-700 bg-[#0B0E17] text-slate-100 shadow-2xl max-h-[90vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-slate-800 px-6 py-4">
          <div className="space-y-1">
            <p className="font-mono text-xs text-cyan-400">
              Checkpoint Audit · {incoming.fileName}
            </p>
            <h2
              id="compare-checkpoint-title"
              className="font-display text-2xl font-semibold text-slate-50"
            >
              {comparison.hasExisting
                ? 'Compare & Confirm Checkpoint Import'
                : 'Confirm Checkpoint Load'}
            </h2>
          </div>

          <button
            type="button"
            onClick={onCancel}
            aria-label="Close modal"
            className="p-1.5 text-slate-400 hover:text-slate-100 transition-colors rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="overflow-y-auto px-6 py-5 space-y-6">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-300 border-b border-slate-800/80 pb-3">
            <span className="font-mono text-slate-400">Format:</span>
            <span className="text-slate-100 font-medium">
              {formatSourceLabel(incoming.sourceFormat)}
            </span>
            {!incoming.hasSavedChoices && (
              <>
                <span className="text-slate-600" aria-hidden="true">·</span>
                <span className="font-mono text-amber-300">
                  Decision Matrix will regenerate for the final restored turn
                </span>
              </>
            )}
          </div>

          {/* Side-by-Side Comparison */}
          <div
            className={`grid gap-4 ${
              comparison.hasExisting ? 'grid-cols-1 md:grid-cols-2' : 'grid-cols-1'
            }`}
          >
            {comparison.hasExisting && exState && existing && (
              <div className="border border-slate-800 bg-[#07090E] p-4 space-y-3">
                <div className="flex items-baseline justify-between border-b border-slate-800/80 pb-2">
                  <span className="font-mono text-xs uppercase tracking-wider text-slate-400">
                    Current / Saved Session
                  </span>
                  <span className="font-mono text-xs text-slate-300 tabular-nums">
                    {formatTurnRange(existing.turns)}
                  </span>
                </div>

                <dl className="space-y-1.5 text-xs">
                  <div className="flex justify-between gap-2">
                    <dt className="text-slate-400">Volume</dt>
                    <dd className="font-mono text-slate-100 text-right">
                      Book {exState.meta.book_number}: {exState.meta.book_title}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-slate-400">POV Hero</dt>
                    <dd className="text-slate-200 text-right">{exState.meta.pov_hero}</dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-slate-400">Enneagram</dt>
                    <dd className="font-mono text-slate-300 text-right">
                      {exState.enneagram_states[exState.meta.pov_hero_id]}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-slate-400">Location</dt>
                    <dd className="text-slate-300 text-right truncate max-w-[200px]">
                      {exState.meta.location}
                    </dd>
                  </div>
                </dl>
              </div>
            )}

            <div className="border border-cyan-500/40 bg-[#0C1320] p-4 space-y-3">
              <div className="flex items-baseline justify-between border-b border-slate-800/80 pb-2">
                <span className="font-mono text-xs uppercase tracking-wider text-cyan-400">
                  Uploaded Checkpoint
                </span>
                <span className="font-mono text-xs text-cyan-300 tabular-nums">
                  {formatTurnRange(incoming.turns)}
                </span>
              </div>

              <dl className="space-y-1.5 text-xs">
                <div className="flex justify-between gap-2">
                  <dt className="text-slate-400">Volume</dt>
                  <dd className="font-mono text-slate-100 text-right">
                    Book {inState.meta.book_number}: {inState.meta.book_title}
                  </dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-slate-400">POV Hero</dt>
                  <dd className="text-slate-100 text-right">{inState.meta.pov_hero}</dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-slate-400">Enneagram</dt>
                  <dd className="font-mono text-cyan-300 text-right">
                    {inState.enneagram_states[inState.meta.pov_hero_id]}
                  </dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-slate-400">Location</dt>
                  <dd className="text-slate-200 text-right truncate max-w-[200px]">
                    {inState.meta.location}
                  </dd>
                </div>
              </dl>
            </div>
          </div>

          {/* Core Meter Diff Table */}
          <div className="border border-slate-800 bg-[#07090E] p-4 space-y-2.5">
            <h3 className="font-mono text-xs uppercase tracking-wider text-slate-400">
              Core Telemetry Comparison
            </h3>
            <div className="divide-y divide-slate-800/80 text-xs">
              {meterRows.map((row) => {
                const delta =
                  row.ex !== undefined
                    ? formatDelta(row.ex, row.inc, row.invertGood)
                    : null;
                return (
                  <div
                    key={row.label}
                    className="py-2 flex items-center justify-between gap-4"
                  >
                    <span className="text-slate-300">{row.label}</span>
                    <div className="flex items-baseline gap-4 font-mono tabular-nums">
                      {row.ex !== undefined && (
                        <span className="text-slate-400">{row.ex}%</span>
                      )}
                      {row.ex !== undefined && (
                        <span className="text-slate-600" aria-hidden="true">
                          →
                        </span>
                      )}
                      <span className="text-slate-100 font-semibold">{row.inc}%</span>
                      {delta && (
                        <span className={`w-12 text-right ${delta.className}`}>
                          {delta.text}
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Deduplication & Overlap Audit */}
          {comparison.hasExisting && (
            <div className="border border-slate-800 bg-[#07090E] p-4 space-y-2 text-xs">
              <div className="font-mono uppercase tracking-wider text-slate-400">
                Deduplication Audit
              </div>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-slate-200 tabular-nums">
                <span>Shared turns: {comparison.sharedTurnCount}</span>
                <span className="text-slate-600" aria-hidden="true">·</span>
                <span>Current-only turns: {comparison.existingOnlyCount}</span>
                <span className="text-slate-600" aria-hidden="true">·</span>
                <span>Uploaded new turns: {comparison.incomingOnlyCount}</span>
              </div>
              <p
                className={
                  comparison.canMerge ? 'text-emerald-300' : 'text-amber-300'
                }
              >
                {comparison.mergeReason}
              </p>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="border-t border-slate-800 px-6 py-4 flex flex-wrap items-center justify-end gap-3 bg-[#07090E]">
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 text-xs font-medium text-slate-300 bg-slate-900 border border-slate-700 hover:border-slate-500 rounded-md transition-colors whitespace-nowrap"
          >
            Cancel
          </button>

          {comparison.hasExisting && (
            <button
              type="button"
              onClick={onConfirmMerge}
              disabled={!comparison.canMerge}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-cyan-200 bg-[#0E1826] border border-cyan-500/60 hover:border-cyan-400 rounded-md transition-colors disabled:opacity-40 disabled:cursor-not-allowed whitespace-nowrap"
            >
              <GitMerge className="w-3.5 h-3.5" />
              <span>Merge Without Duplicates</span>
            </button>
          )}

          <button
            type="button"
            onClick={onConfirmReplace}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-slate-950 bg-cyan-400 hover:bg-cyan-300 rounded-md transition-colors whitespace-nowrap"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>
              {comparison.hasExisting ? 'Replace Current Session' : 'Load Checkpoint'}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
};
