import React, { useState } from 'react';
import { ChevronDown, ChevronRight } from 'lucide-react';
import type { GameState, HeroId } from '../types/horizon';
import { BOOK_DEFAULT_TELEMETRY, HERO_PROFILES } from '../data/horizonLore';
import { HadronicCircuitSvg } from './HadronicCircuitSvg';

interface TelemetrySidebarProps {
  gameState: GameState;
}

function getMeterStatus(
  value: number,
  invertDanger = false
): { label: string; glyph: string; textClass: string; barClass: string } {
  const effective = invertDanger ? 100 - value : value;
  if (effective >= 70) {
    return {
      label: 'Nominal',
      glyph: '●',
      textClass: 'text-emerald-400',
      barClass: 'bg-cyan-500',
    };
  }
  if (effective >= 40) {
    return {
      label: 'Strained',
      glyph: '▲',
      textClass: 'text-amber-400',
      barClass: 'bg-amber-500',
    };
  }
  return {
    label: 'Critical',
    glyph: '✖',
    textClass: 'text-rose-400',
    barClass: 'bg-rose-500',
  };
}

function getClaraConditionNote(stability: number, erased: boolean): string {
  if (erased) return 'Whole · Forward causality restored';
  if (stability >= 75) return 'Whole · Faint golden static';
  if (stability >= 40) return 'Translucent forearm · Cold vertigo';
  if (stability >= 15) return 'Flickering silhouette · Echo desync';
  return 'Imminent retro-temporal QKD loss';
}

export const TelemetrySidebar: React.FC<TelemetrySidebarProps> = ({ gameState }) => {
  const [selectedNode, setSelectedNode] = useState<HeroId>(gameState.meta.pov_hero_id);
  const [showJson, setShowJson] = useState(false);

  const { core_meters, knowledge_flags } = gameState;
  const quentinErased = knowledge_flags.quentin_erased;

  const effectiveNode =
    quentinErased && selectedNode === 'Quentin' ? gameState.meta.pov_hero_id : selectedNode;
  const selectedProfile = HERO_PROFILES.find((h) => h.id === effectiveNode);
  const selectedEnneagram = gameState.enneagram_states[effectiveNode];

  const meters = [
    {
      id: 'containment',
      label: quentinErased ? 'Standard Physics Baseline' : 'Subprotonic Containment',
      value: core_meters.subprotonic_containment,
      invertDanger: false,
      note: quentinErased ? 'No asymptotic freedom anomalies' : 'Quark confinement field integrity',
    },
    {
      id: 'clara',
      label: knowledge_flags.pov_knows_clara_qchd_cost
        ? 'Clara QKD Stability'
        : 'Cure-ion Biometric Anchor',
      value: core_meters.clara_chronodynamic_stability,
      invertDanger: false,
      note: getClaraConditionNote(core_meters.clara_chronodynamic_stability, quentinErased),
    },
    {
      id: 'entropy',
      label: knowledge_flags.pov_knows_entropy_ledger
        ? 'Interuniversal Entropy Debt'
        : 'Bulk Resonance Drift',
      value: core_meters.entropy_debt,
      invertDanger: true,
      note: knowledge_flags.pov_knows_entropy_ledger
        ? core_meters.entropy_debt >= 75
          ? 'Earth-Prime membrane fraying'
          : core_meters.entropy_debt >= 50
            ? 'Populated branes collapsing'
            : core_meters.entropy_debt >= 25
              ? 'Uninhabited branes exhausted'
              : 'Curator audit within margin'
        : 'Unattributed residual lattice static',
    },
    {
      id: 'cohesion',
      label: quentinErased ? 'Quiet Ledger Resonance' : 'Circuit Cohesion',
      value: core_meters.circuit_cohesion,
      invertDanger: false,
      note: quentinErased
        ? `Phantom Echo · ${gameState.relationship_and_echo_matrix.phantom_echo_score}%`
        : 'Seven-node phase alignment',
    },
  ];

  return (
    <aside className="w-full lg:w-[340px] shrink-0 border-b lg:border-b-0 lg:border-r border-slate-800/90 bg-[#0B0E17] p-5 space-y-6">
      <div>
        <div className="flex items-baseline justify-between mb-3">
          <h2 className="font-sans text-xs font-semibold uppercase tracking-wider text-slate-400">
            Core Telemetry
          </h2>
          <span className="font-mono text-xs text-slate-500 tabular-nums">
            Turn {gameState.meta.turn_count}
          </span>
        </div>

        <div className="space-y-4">
          {meters.map((m) => {
            const status = getMeterStatus(m.value, m.invertDanger);
            return (
              <div key={m.id} className="space-y-1.5">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="text-xs font-medium text-slate-200 truncate">
                    {m.label}
                  </span>
                  <div className="flex items-baseline gap-2 shrink-0">
                    <span className={`font-mono text-[11px] ${status.textClass}`}>
                      {status.glyph} {status.label}
                    </span>
                    <span className="font-mono text-sm font-semibold text-slate-100 tabular-nums">
                      {m.value}%
                    </span>
                  </div>
                </div>
                <div className="h-1.5 w-full bg-slate-800/90 overflow-hidden">
                  <div
                    className={`h-full ${status.barClass} transition-all duration-300`}
                    style={{ width: `${m.value}%` }}
                  />
                </div>
                <p className="text-[11px] text-slate-400 leading-snug">{m.note}</p>
              </div>
            );
          })}
        </div>

        <div className="mt-4 border-t border-slate-800/80 pt-3 space-y-1.5 text-[11px]">
          <div className="flex items-baseline justify-between gap-2">
            <span className="text-slate-500">Skyquake</span>
            <span className="font-mono text-cyan-300 text-right">
              {quentinErased
                ? 'Type-Zero Silence'
                : gameState.meta.skyquake_tier ||
                  BOOK_DEFAULT_TELEMETRY[gameState.meta.book_number].skyquake_tier}
            </span>
          </div>
          <div className="flex items-baseline justify-between gap-2">
            <span className="text-slate-500">Threat</span>
            <span className="text-slate-300 text-right">
              {quentinErased
                ? 'None — Causal Ledger Balanced'
                : gameState.meta.active_faction_threat ||
                  BOOK_DEFAULT_TELEMETRY[gameState.meta.book_number].active_faction_threat}
            </span>
          </div>
        </div>
      </div>

      <div className="border-t border-slate-800/80 pt-5">
        <div className="flex items-baseline justify-between mb-2">
          <h2 className="font-sans text-xs font-semibold uppercase tracking-wider text-slate-400">
            Circuit Topology
          </h2>
          <span className="text-[11px] text-slate-500">Click node to inspect</span>
        </div>

        <HadronicCircuitSvg
          gameState={gameState}
          selectedNode={effectiveNode}
          onSelectNode={setSelectedNode}
        />

        {selectedProfile && (
          <div className="mt-2 border border-slate-800 bg-[#0D1119] p-3 space-y-1.5">
            <div className="flex items-baseline justify-between gap-2">
              <span className="text-xs font-semibold text-slate-100">
                {selectedProfile.name}
              </span>
              {!quentinErased && (
                <span className="font-mono text-[11px] text-cyan-400">
                  {selectedProfile.codename}
                </span>
              )}
            </div>
            <p className="font-mono text-[11px] text-slate-300">
              Enneagram: {selectedEnneagram}
            </p>
            <p className="text-[11px] text-slate-400 leading-relaxed">
              {selectedProfile.civilianRole}
            </p>
            {!quentinErased && (
              <div className="border-t border-slate-800/80 pt-1.5 space-y-0.5 text-[11px]">
                <p className="text-slate-300">{selectedProfile.suitName}</p>
                <p className="font-mono text-[10px] text-slate-400">
                  {selectedProfile.signatureMoves.map((m) => m.name).join(' · ')}
                </p>
              </div>
            )}
          </div>
        )}
      </div>

      <div className="border-t border-slate-800/80 pt-4">
        <button
          type="button"
          onClick={() => setShowJson((prev) => !prev)}
          className="flex w-full items-center justify-between text-xs font-medium text-slate-400 hover:text-slate-200 transition-colors py-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500 rounded"
        >
          <span>Inspect State JSON</span>
          {showJson ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
        </button>

        {showJson && (
          <pre className="mt-3 max-h-64 overflow-auto border border-slate-800 bg-[#07090E] p-3 font-mono text-[11px] leading-relaxed text-slate-300">
            {JSON.stringify(gameState, null, 2)}
          </pre>
        )}
      </div>
    </aside>
  );
};
