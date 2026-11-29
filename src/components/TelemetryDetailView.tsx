import React, { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import type { GameState, HeroId } from '../types/horizon';
import { BOOK_DEFAULT_TELEMETRY, HERO_PROFILES } from '../data/horizonLore';

interface TelemetryDetailViewProps {
  gameState: GameState | null;
}

export const TelemetryDetailView: React.FC<TelemetryDetailViewProps> = ({
  gameState,
}) => {
  const [copied, setCopied] = useState(false);

  if (!gameState) {
    return (
      <main className="mx-auto max-w-[1120px] px-4 py-12 sm:px-6">
        <div className="border border-slate-800 bg-[#0B0E17] p-8 space-y-2">
          <h1 className="font-display text-2xl font-semibold text-slate-100">
            Circuit Telemetry Unavailable
          </h1>
          <p className="text-sm text-slate-400">
            Select a playable perspective and begin a chronicle in the Chronicle tab to inspect live core meters, Enneagram alignment states, and relationship telemetry.
          </p>
        </div>
      </main>
    );
  }

  const quentinErased = gameState.knowledge_flags.quentin_erased;
  const rel = gameState.relationship_and_echo_matrix;

  const relationships = [
    {
      label: quentinErased ? 'Unremembered Domestic Bond' : 'Quentin & Clara Bond',
      value: rel.Quentin_Clara_Bond,
    },
    {
      label: 'Floyd & Nova Bond',
      value: rel.Floyd_Nova_Bond,
    },
    {
      label: quentinErased ? 'Mutual Civilian Trust' : 'Team Trust in Architect',
      value: rel.Team_Trust_In_Quentin,
    },
    {
      label: 'Grant’s Children Safety (Makeisha & LeShawn)',
      value: rel.Grant_Kids_Safety,
    },
    {
      label: 'Phantom Echo Resonance',
      value: rel.phantom_echo_score,
    },
  ];

  const handleCopyJson = async () => {
    try {
      await navigator.clipboard.writeText(JSON.stringify(gameState, null, 2));
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard blocked in some iframe contexts
    }
  };

  return (
    <main className="mx-auto max-w-[1200px] px-4 py-8 sm:px-6 space-y-8">
      <div className="border-b border-slate-800 pb-5 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="font-mono text-xs text-cyan-400">
            Book {gameState.meta.book_number}: {gameState.meta.book_title} · Turn{' '}
            {gameState.meta.turn_count}
          </p>
          <h1 className="font-display text-3xl font-semibold text-slate-100 mt-1">
            Circuit &amp; Enneagram Telemetry
          </h1>
        </div>
        <button
          type="button"
          onClick={handleCopyJson}
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-slate-200 bg-slate-900 border border-slate-700 hover:border-cyan-500 rounded-md transition-colors whitespace-nowrap shrink-0"
        >
          {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
          <span>{copied ? 'Copied JSON' : 'Copy State JSON'}</span>
        </button>
      </div>

      {/* Enneagram Matrix */}
      <section className="space-y-4">
        <h2 className="font-sans text-xs font-semibold uppercase tracking-wider text-slate-400">
          Seven-Node Enneagram Alignment
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {HERO_PROFILES.filter((h) => !(quentinErased && h.id === 'Quentin')).map(
            (hero) => {
              const stateText = gameState.enneagram_states[hero.id as HeroId];
              const isStress = stateText.includes('Stress');
              const isGrowth = stateText.includes('Growth');
              const toneClass = isStress
                ? 'text-amber-400'
                : isGrowth
                  ? 'text-emerald-400'
                  : 'text-cyan-400';

              return (
                <div
                  key={hero.id}
                  className="border border-slate-800 bg-[#0B0E17] p-4 space-y-2"
                >
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="text-sm font-semibold text-slate-100">
                      {hero.name}
                    </span>
                    {!quentinErased && (
                      <span className="font-mono text-xs text-slate-400">
                        {hero.codename}
                      </span>
                    )}
                  </div>
                  <div className={`font-mono text-xs font-medium ${toneClass}`}>
                    {stateText}
                  </div>
                  {!quentinErased && (
                    <p className="font-mono text-[11px] text-slate-300">
                      {hero.suitName}
                    </p>
                  )}
                  <p className="text-xs text-slate-400 leading-relaxed">
                    {hero.voiceSummary}
                  </p>
                </div>
              );
            }
          )}
        </div>
      </section>

      {/* Relationship Matrix & Knowledge Flags */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="border border-slate-800 bg-[#0B0E17] p-5 space-y-4">
          <h2 className="font-sans text-xs font-semibold uppercase tracking-wider text-slate-400">
            Relationship &amp; Echo Matrix
          </h2>
          <div className="space-y-4">
            {relationships.map((item) => (
              <div key={item.label} className="space-y-1.5">
                <div className="flex items-baseline justify-between text-xs">
                  <span className="text-slate-200">{item.label}</span>
                  <span className="font-mono text-slate-100 tabular-nums">
                    {item.value}%
                  </span>
                </div>
                <div className="h-1.5 w-full bg-slate-800">
                  <div
                    className="h-full bg-cyan-500 transition-all"
                    style={{ width: `${item.value}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="border border-slate-800 bg-[#0B0E17] p-5 space-y-4">
          <h2 className="font-sans text-xs font-semibold uppercase tracking-wider text-slate-400">
            Information Asymmetry &amp; World Flags
          </h2>
          <dl className="divide-y divide-slate-800/80 text-xs">
            <div className="py-2.5 flex items-center justify-between gap-4">
              <dt className="text-slate-400">POV Knows Entropy Ledger</dt>
              <dd className="font-mono text-slate-200">
                {gameState.knowledge_flags.pov_knows_entropy_ledger ? 'Yes' : 'Concealed'}
              </dd>
            </div>
            <div className="py-2.5 flex items-center justify-between gap-4">
              <dt className="text-slate-400">POV Knows QKD Antiparticle Cost</dt>
              <dd className="font-mono text-slate-200">
                {gameState.knowledge_flags.pov_knows_clara_qchd_cost ? 'Yes' : 'Concealed'}
              </dd>
            </div>
            <div className="py-2.5 flex items-center justify-between gap-4">
              <dt className="text-slate-400">Full Team Knows Entropy Ledger</dt>
              <dd className="font-mono text-slate-200">
                {gameState.knowledge_flags.team_knows_entropy_ledger ? 'Leaked' : 'Hidden'}
              </dd>
            </div>
            <div className="py-2.5 flex items-center justify-between gap-4">
              <dt className="text-slate-400">Public Trust Rating</dt>
              <dd className="font-mono text-slate-200 tabular-nums">
                {gameState.knowledge_flags.public_trust_rating}%
              </dd>
            </div>
            <div className="py-2.5 flex items-center justify-between gap-4">
              <dt className="text-slate-400">Prometheus Telemetry Trackers</dt>
              <dd className="font-mono text-slate-200">
                {gameState.knowledge_flags.prometheus_telemetry_compromised
                  ? 'Compromised'
                  : 'Clean'}
              </dd>
            </div>
            <div className="py-2.5 flex items-center justify-between gap-4">
              <dt className="text-slate-400">Skyquake Tier</dt>
              <dd className="font-mono text-cyan-300 text-right">
                {quentinErased
                  ? 'Type-Zero Silence'
                  : gameState.meta.skyquake_tier ||
                    BOOK_DEFAULT_TELEMETRY[gameState.meta.book_number].skyquake_tier}
              </dd>
            </div>
            <div className="py-2.5 flex items-center justify-between gap-4">
              <dt className="text-slate-400">Active Faction Threat</dt>
              <dd className="text-slate-200 text-right">
                {quentinErased
                  ? 'None — Causal Ledger Balanced'
                  : gameState.meta.active_faction_threat ||
                    BOOK_DEFAULT_TELEMETRY[gameState.meta.book_number].active_faction_threat}
              </dd>
            </div>
          </dl>
        </div>
      </section>

      {/* Raw JSON Ledger */}
      <section className="space-y-3">
        <h2 className="font-sans text-xs font-semibold uppercase tracking-wider text-slate-400">
          Persistent State JSON
        </h2>
        <pre className="overflow-auto border border-slate-800 bg-[#0B0E17] p-4 font-mono text-xs leading-relaxed text-slate-300">
          {JSON.stringify(gameState, null, 2)}
        </pre>
      </section>
    </main>
  );
};
