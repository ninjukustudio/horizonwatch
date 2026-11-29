import React from 'react';
import type { GameState, HeroId } from '../types/horizon';
import { HERO_PROFILES } from '../data/horizonLore';

interface HadronicCircuitSvgProps {
  gameState: GameState;
  selectedNode: HeroId;
  onSelectNode: (id: HeroId) => void;
}

const ORBITAL_IDS: HeroId[] = ['Clara', 'Floyd', 'Grant', 'Elias', 'Nova', 'Elaine'];

export const HadronicCircuitSvg: React.FC<HadronicCircuitSvgProps> = ({
  gameState,
  selectedNode,
  onSelectNode,
}) => {
  const { core_meters, knowledge_flags, meta } = gameState;
  const quentinErased = knowledge_flags.quentin_erased;
  const cx = 150;
  const cy = 140;
  const radius = 92;

  const containmentRatio = core_meters.subprotonic_containment / 100;
  const entropyRatio = core_meters.entropy_debt / 100;
  const claraRatio = core_meters.clara_chronodynamic_stability / 100;

  const ringStroke =
    entropyRatio >= 0.75
      ? '#f43f5e'
      : entropyRatio >= 0.5
        ? '#f59e0b'
        : '#06b6d4';

  const nodes = ORBITAL_IDS.map((id, idx) => {
    const angle = (idx * Math.PI * 2) / ORBITAL_IDS.length - Math.PI / 2;
    const x = cx + radius * Math.cos(angle);
    const y = cy + radius * Math.sin(angle);
    const profile = HERO_PROFILES.find((h) => h.id === id)!;
    const enneagram = gameState.enneagram_states[id] || '';
    const isStress = enneagram.includes('Stress');
    const isGrowth = enneagram.includes('Growth');
    return {
      id,
      x,
      y,
      label: quentinErased ? profile.name.split(' ').pop() || id : profile.codename,
      isStress,
      isGrowth,
      isSelected: selectedNode === id,
      isPov: meta.pov_hero_id === id,
    };
  });

  return (
    <div className="w-full">
      <svg
        viewBox="0 0 300 280"
        className="w-full h-auto select-none"
        role="img"
        aria-label="Hadronic Circuit Seven-Node Topology"
      >
        <defs>
          <radialGradient id="circuitCoreGlow" cx="50%" cy="50%" r="50%">
            <stop
              offset="0%"
              stopColor={quentinErased ? '#94a3b8' : ringStroke}
              stopOpacity={quentinErased ? 0.08 : 0.22}
            />
            <stop offset="100%" stopColor="#07090E" stopOpacity="0" />
          </radialGradient>
        </defs>

        <circle cx={cx} cy={cy} r={120} fill="url(#circuitCoreGlow)" />

        {/* Coordinate crosshairs */}
        <line x1={cx} y1={16} x2={cx} y2={264} stroke="#1e293b" strokeWidth="1" strokeDasharray="2 4" />
        <line x1={26} y1={cy} x2={274} y2={cy} stroke="#1e293b" strokeWidth="1" strokeDasharray="2 4" />

        {/* Outer Bulk Quarantine Ring */}
        <circle
          cx={cx}
          cy={cy}
          r={radius}
          fill="none"
          stroke={quentinErased ? '#334155' : '#1e293b'}
          strokeWidth="1"
        />

        {/* Containment Lattice Ring */}
        {!quentinErased && (
          <circle
            cx={cx}
            cy={cy}
            r={Math.max(24, 46 * containmentRatio + 16)}
            fill="none"
            stroke={ringStroke}
            strokeWidth="1"
            strokeOpacity={0.55}
            strokeDasharray={core_meters.subprotonic_containment < 45 ? '4 3' : undefined}
          />
        )}

        {/* Spoke couplings between nodes and core */}
        {!quentinErased &&
          nodes.map((node) => (
            <line
              key={`spoke-${node.id}`}
              x1={cx}
              y1={cy}
              x2={node.x}
              y2={node.y}
              stroke={node.isSelected ? '#22d3ee' : '#1e293b'}
              strokeWidth={node.isSelected ? '1.5' : '1'}
              strokeOpacity={core_meters.circuit_cohesion < 50 ? 0.45 : 0.85}
            />
          ))}

        {/* Perimeter links */}
        {nodes.map((node, i) => {
          const next = nodes[(i + 1) % nodes.length];
          return (
            <line
              key={`rim-${node.id}`}
              x1={node.x}
              y1={node.y}
              x2={next.x}
              y2={next.y}
              stroke={quentinErased ? '#1e293b' : '#263244'}
              strokeWidth="1"
              strokeDasharray={quentinErased ? '3 4' : undefined}
            />
          );
        })}

        {/* Central Quark Anchor (Quentin) or Empty Horizon in Book VII */}
        {!quentinErased ? (
          <g
            onClick={() => onSelectNode('Quentin')}
            className="cursor-pointer"
          >
            <circle
              cx={cx}
              cy={cy}
              r={18}
              fill="#0d1119"
              stroke={selectedNode === 'Quentin' ? '#22d3ee' : ringStroke}
              strokeWidth={selectedNode === 'Quentin' ? '2' : '1.5'}
            />
            <circle
              cx={cx}
              cy={cy}
              r={6}
              fill={ringStroke}
              fillOpacity={0.85}
            />
            <text
              x={cx}
              y={cy + 31}
              textAnchor="middle"
              className="fill-slate-300 font-mono text-[9px] tracking-wider"
            >
              {meta.pov_hero_id === 'Quentin' ? 'Quirk Quark (POV)' : 'Quirk Quark'}
            </text>
          </g>
        ) : (
          <g>
            <circle
              cx={cx}
              cy={cy}
              r={14}
              fill="none"
              stroke="#334155"
              strokeWidth="1"
              strokeDasharray="2 3"
            />
            <text
              x={cx}
              y={cy + 28}
              textAnchor="middle"
              className="fill-slate-500 font-mono text-[9px]"
            >
              Null Origin
            </text>
          </g>
        )}

        {/* Six Orbital Nodes */}
        {nodes.map((node) => {
          const nodeStroke = node.isSelected
            ? '#22d3ee'
            : node.isStress
              ? '#f59e0b'
              : node.isGrowth
                ? '#34d399'
                : '#475569';

          const isClara = node.id === 'Clara';
          const fillOpacity = isClara && !quentinErased ? Math.max(0.25, claraRatio) : 1;

          return (
            <g
              key={node.id}
              onClick={() => onSelectNode(node.id)}
              className="cursor-pointer"
            >
              <circle
                cx={node.x}
                cy={node.y}
                r={15}
                fill="#0d1119"
                fillOpacity={fillOpacity}
                stroke={nodeStroke}
                strokeWidth={node.isSelected || node.isPov ? '2' : '1.25'}
              />
              {node.isPov && (
                <circle
                  cx={node.x}
                  cy={node.y}
                  r={19}
                  fill="none"
                  stroke="#06b6d4"
                  strokeWidth="1"
                  strokeDasharray="2 2"
                />
              )}
              <circle
                cx={node.x}
                cy={node.y}
                r={4}
                fill={nodeStroke}
                fillOpacity={fillOpacity}
              />
              <text
                x={node.x}
                y={node.y < cy ? node.y - 21 : node.y + 27}
                textAnchor="middle"
                className={`font-mono text-[9px] ${
                  node.isSelected ? 'fill-cyan-300 font-semibold' : 'fill-slate-400'
                }`}
              >
                {node.label}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
};
