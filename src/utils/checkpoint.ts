import type {
  BookNumber,
  CheckpointComparison,
  GameState,
  HeroId,
  HorizonCheckpointV1,
  ParsedCheckpoint,
  TurnEntry,
} from '../types/horizon';
import { BOOK_DEFAULT_TELEMETRY } from '../data/horizonLore';

const MD_EMBED_REGEX = /<!--\s*HORIZON_WATCH_CHECKPOINT_V1:([A-Za-z0-9+/=]+)\s*-->/;
const VALID_HEROES: HeroId[] = [
  'Quentin',
  'Floyd',
  'Clara',
  'Grant',
  'Elias',
  'Nova',
  'Elaine',
];

function toBase64Utf8(str: string): string {
  const bytes = new TextEncoder().encode(str);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

function fromBase64Utf8(base64: string): string {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new TextDecoder().decode(bytes);
}

function clamp(n: unknown, fallback: number): number {
  const num = typeof n === 'number' ? n : Number(n);
  if (!Number.isFinite(num)) return fallback;
  return Math.max(0, Math.min(100, Math.round(num)));
}

function validateAndNormalizeGameState(raw: unknown): GameState {
  if (!raw || typeof raw !== 'object') {
    throw new Error('Checkpoint does not contain a valid gameState object.');
  }
  const obj = raw as Record<string, unknown>;
  const meta = (obj.meta ?? {}) as Record<string, unknown>;
  const meters = (obj.core_meters ?? {}) as Record<string, unknown>;
  const flags = (obj.knowledge_flags ?? {}) as Record<string, unknown>;
  const enneagram = (obj.enneagram_states ?? {}) as Record<string, unknown>;
  const matrix = (obj.relationship_and_echo_matrix ?? {}) as Record<string, unknown>;

  if (typeof meta.book_number !== 'number' || typeof meta.pov_hero_id !== 'string') {
    throw new Error('Checkpoint gameState is missing required meta fields.');
  }

  const povHeroId = VALID_HEROES.includes(meta.pov_hero_id as HeroId)
    ? (meta.pov_hero_id as HeroId)
    : 'Quentin';

  const bookNumber = Math.max(1, Math.min(7, Math.round(meta.book_number))) as BookNumber;
  const bookDefaults = BOOK_DEFAULT_TELEMETRY[bookNumber];

  return {
    meta: {
      book_number: bookNumber,
      book_title: String(meta.book_title || 'TOWER'),
      chapter_beat: String(meta.chapter_beat || 'Restored Chapter'),
      location: String(meta.location || 'Watch Tower'),
      pov_hero: String(meta.pov_hero || povHeroId),
      pov_hero_id: povHeroId,
      turn_count: Math.max(1, Math.round(Number(meta.turn_count) || 1)),
      skyquake_tier: String(meta.skyquake_tier || bookDefaults.skyquake_tier),
      active_faction_threat: String(
        meta.active_faction_threat || bookDefaults.active_faction_threat
      ),
    },
    core_meters: {
      subprotonic_containment: clamp(meters.subprotonic_containment, 80),
      clara_chronodynamic_stability: clamp(meters.clara_chronodynamic_stability, 80),
      entropy_debt: clamp(meters.entropy_debt, 15),
      circuit_cohesion: clamp(meters.circuit_cohesion, 80),
    },
    knowledge_flags: {
      pov_knows_entropy_ledger: Boolean(flags.pov_knows_entropy_ledger),
      pov_knows_clara_qchd_cost: Boolean(flags.pov_knows_clara_qchd_cost),
      team_knows_entropy_ledger: Boolean(flags.team_knows_entropy_ledger),
      public_trust_rating: clamp(flags.public_trust_rating, 75),
      prometheus_telemetry_compromised: Boolean(flags.prometheus_telemetry_compromised),
      quentin_erased: Boolean(flags.quentin_erased),
    },
    enneagram_states: {
      Quentin: String(enneagram.Quentin || '5w6 (Baseline)'),
      Floyd: String(enneagram.Floyd || '7w6 (Baseline)'),
      Clara: String(enneagram.Clara || '2w1 (Baseline)'),
      Grant: String(enneagram.Grant || '8w9 (Baseline)'),
      Elias: String(enneagram.Elias || '7w8 (Baseline)'),
      Nova: String(enneagram.Nova || '6w5 (Baseline)'),
      Elaine: String(enneagram.Elaine || '9w1 (Baseline)'),
    },
    relationship_and_echo_matrix: {
      Quentin_Clara_Bond: clamp(matrix.Quentin_Clara_Bond, 85),
      Floyd_Nova_Bond: clamp(matrix.Floyd_Nova_Bond, 60),
      Team_Trust_In_Quentin: clamp(matrix.Team_Trust_In_Quentin, 75),
      Grant_Kids_Safety: clamp(matrix.Grant_Kids_Safety, 90),
      phantom_echo_score: clamp(matrix.phantom_echo_score, 50),
    },
  };
}

function normalizeTurns(rawTurns: unknown, fallbackState: GameState): TurnEntry[] {
  if (!Array.isArray(rawTurns) || rawTurns.length === 0) {
    return [];
  }

  return rawTurns
    .filter((t): t is Record<string, unknown> => Boolean(t && typeof t === 'object'))
    .map((t, idx) => {
      const turnNumber = Math.max(1, Math.round(Number(t.turn_number) || idx + 1));
      const header = (t.scene_header ?? {}) as Record<string, unknown>;
      const paragraphs = Array.isArray(t.narrative_paragraphs)
        ? t.narrative_paragraphs.map((p) => String(p)).filter(Boolean)
        : [];
      const choices = Array.isArray(t.choices)
        ? t.choices
            .filter((c): c is Record<string, unknown> => Boolean(c && typeof c === 'object'))
            .map((c, cIdx) => ({
              id: String(c.id || `choice-${cIdx + 1}`),
              label: String(c.label || 'Proceed'),
              description: String(c.description || ''),
              tags: Array.isArray(c.tags) ? c.tags.map((tag) => String(tag)) : [],
            }))
        : [];

      const turnState = t.state
        ? validateAndNormalizeGameState(t.state)
        : fallbackState;

      return {
        id: String(t.id || `imported-turn-${turnNumber}-${idx}`),
        turn_number: turnNumber,
        player_action: typeof t.player_action === 'string' ? t.player_action : undefined,
        scene_header: {
          book_number: (Number(header.book_number) || fallbackState.meta.book_number) as BookNumber,
          book_title: String(header.book_title || fallbackState.meta.book_title),
          chapter_beat: String(header.chapter_beat || fallbackState.meta.chapter_beat),
          location: String(header.location || fallbackState.meta.location),
          active_pov_hero: String(header.active_pov_hero || fallbackState.meta.pov_hero),
          active_enneagram_state: String(
            header.active_enneagram_state ||
              fallbackState.enneagram_states[fallbackState.meta.pov_hero_id]
          ),
        },
        narrative_paragraphs:
          paragraphs.length > 0
            ? paragraphs
            : ['Restored scene telemetry from checkpoint archive.'],
        curator_telemetry_bleed:
          typeof t.curator_telemetry_bleed === 'string' ? t.curator_telemetry_bleed : null,
        choices,
        ending_reached: typeof t.ending_reached === 'string' ? t.ending_reached : null,
        book_transition_hint:
          typeof t.book_transition_hint === 'string' ? t.book_transition_hint : null,
        state: turnState,
      };
    })
    .sort((a, b) => a.turn_number - b.turn_number);
}

export function serializeJsonCheckpoint(gameState: GameState, turns: TurnEntry[]): string {
  const payload: HorizonCheckpointV1 = {
    schema_version: 'horizon-watch-checkpoint-v1',
    exported_at: new Date().toISOString(),
    gameState,
    turns,
  };
  return JSON.stringify(payload, null, 2);
}

export function serializeMarkdownCheckpoint(gameState: GameState, turns: TurnEntry[]): string {
  const lines: string[] = [
    '# HORIZON WATCH — CHRONICLE LOG',
    `Active POV: ${gameState.meta.pov_hero}`,
    `Current Volume: Book ${gameState.meta.book_number} — ${gameState.meta.book_title}`,
    '',
  ];

  for (const turn of turns) {
    lines.push(
      `## Turn ${turn.turn_number} · Book ${turn.scene_header.book_number}: ${turn.scene_header.book_title}`
    );
    lines.push(
      `Location: ${turn.scene_header.location} | Beat: ${turn.scene_header.chapter_beat} | Enneagram: ${turn.scene_header.active_enneagram_state}`
    );
    if (turn.player_action) {
      lines.push(`> Decision: ${turn.player_action}`);
    }
    lines.push('');
    for (const p of turn.narrative_paragraphs) {
      lines.push(p);
      lines.push('');
    }
    if (turn.curator_telemetry_bleed) {
      lines.push(`[Curator Bleed]: ${turn.curator_telemetry_bleed}`);
      lines.push('');
    }
  }

  lines.push('---');
  lines.push('## Final State JSON');
  lines.push('```json');
  lines.push(JSON.stringify(gameState, null, 2));
  lines.push('```');
  lines.push('');

  const payload: HorizonCheckpointV1 = {
    schema_version: 'horizon-watch-checkpoint-v1',
    exported_at: new Date().toISOString(),
    gameState,
    turns,
  };
  const encoded = toBase64Utf8(JSON.stringify(payload));
  lines.push(`<!-- HORIZON_WATCH_CHECKPOINT_V1:${encoded} -->`);

  return lines.join('\n');
}

function parseLegacyMarkdown(fileName: string, content: string): ParsedCheckpoint {
  const jsonBlocks = [...content.matchAll(/```json\s*([\s\S]*?)\s*```/gi)];
  if (jsonBlocks.length === 0) {
    throw new Error(
      'Could not find a Final State JSON block or embedded checkpoint inside this Markdown file.'
    );
  }

  const lastJsonText = jsonBlocks[jsonBlocks.length - 1][1];
  let parsedStateRaw: unknown;
  try {
    parsedStateRaw = JSON.parse(lastJsonText);
  } catch {
    throw new Error('The Final State JSON block in this Markdown log is malformed.');
  }

  const gameState = validateAndNormalizeGameState(parsedStateRaw);
  const bodyBeforeDivider = content.split(/\n---\s*\n## Final State JSON/i)[0] ?? content;

  const turnRegex =
    /## Turn (\d+)\s*·\s*Book (\d+):\s*([^\n]+)\n([\s\S]*?)(?=\n## Turn \d+|\s*$)/g;
  const parsedTurns: TurnEntry[] = [];

  for (const match of bodyBeforeDivider.matchAll(turnRegex)) {
    const turnNumber = Math.max(1, Number(match[1]) || parsedTurns.length + 1);
    const bookNumber = Math.max(1, Math.min(7, Number(match[2]) || gameState.meta.book_number)) as BookNumber;
    const bookTitle = match[3].trim();
    const block = match[4].trim();
    const rawLines = block.split('\n');

    let location = gameState.meta.location;
    let beat = gameState.meta.chapter_beat;
    let enneagram = gameState.enneagram_states[gameState.meta.pov_hero_id];
    let playerAction: string | undefined;
    let curatorBleed: string | null = null;
    const proseLines: string[] = [];

    for (const rawLine of rawLines) {
      const line = rawLine.trim();
      if (!line) {
        proseLines.push('');
        continue;
      }
      if (line.startsWith('Location:')) {
        const parts = line.split('|').map((s) => s.trim());
        for (const part of parts) {
          if (part.startsWith('Location:')) location = part.replace('Location:', '').trim();
          if (part.startsWith('Beat:')) beat = part.replace('Beat:', '').trim();
          if (part.startsWith('Enneagram:')) enneagram = part.replace('Enneagram:', '').trim();
        }
        continue;
      }
      if (line.startsWith('> Decision:')) {
        playerAction = line.replace('> Decision:', '').trim();
        continue;
      }
      if (line.startsWith('[Curator Bleed]:')) {
        curatorBleed = line.replace('[Curator Bleed]:', '').trim();
        continue;
      }
      proseLines.push(line);
    }

    const paragraphs = proseLines
      .join('\n')
      .split(/\n{2,}/)
      .map((p) => p.replace(/\n+/g, ' ').trim())
      .filter(Boolean);

    parsedTurns.push({
      id: `legacy-turn-${turnNumber}-${Date.now()}`,
      turn_number: turnNumber,
      player_action: playerAction,
      scene_header: {
        book_number: bookNumber,
        book_title: bookTitle,
        chapter_beat: beat,
        location,
        active_pov_hero: gameState.meta.pov_hero,
        active_enneagram_state: enneagram,
      },
      narrative_paragraphs:
        paragraphs.length > 0
          ? paragraphs
          : ['Restored narrative log entry.'],
      curator_telemetry_bleed: curatorBleed,
      choices: [],
      ending_reached: null,
      book_transition_hint: null,
      state: gameState,
    });
  }

  if (parsedTurns.length === 0) {
    parsedTurns.push({
      id: `legacy-state-only-${gameState.meta.turn_count}-${Date.now()}`,
      turn_number: gameState.meta.turn_count,
      scene_header: {
        book_number: gameState.meta.book_number,
        book_title: gameState.meta.book_title,
        chapter_beat: gameState.meta.chapter_beat,
        location: gameState.meta.location,
        active_pov_hero: gameState.meta.pov_hero,
        active_enneagram_state: gameState.enneagram_states[gameState.meta.pov_hero_id],
      },
      narrative_paragraphs: [
        `Resumed from Horizon Watch state snapshot at Book ${gameState.meta.book_number}: ${gameState.meta.book_title} (${gameState.meta.location}).`,
      ],
      curator_telemetry_bleed: null,
      choices: [],
      ending_reached: null,
      book_transition_hint: null,
      state: gameState,
    });
  } else {
    const lastTurn = parsedTurns[parsedTurns.length - 1];
    gameState.meta.turn_count = Math.max(gameState.meta.turn_count, lastTurn.turn_number);
  }

  return {
    fileName,
    sourceFormat: 'markdown-legacy',
    gameState,
    turns: parsedTurns,
    hasSavedChoices: false,
  };
}

export function parseCheckpointFile(fileName: string, content: string): ParsedCheckpoint {
  const trimmed = content.trim();
  if (!trimmed) {
    throw new Error('The uploaded file is empty.');
  }

  // 1. Check for embedded Horizon Watch checkpoint inside Markdown
  const embedMatch = trimmed.match(MD_EMBED_REGEX);
  if (embedMatch) {
    try {
      const decodedJson = fromBase64Utf8(embedMatch[1]);
      const parsed = JSON.parse(decodedJson) as Partial<HorizonCheckpointV1>;
      const gameState = validateAndNormalizeGameState(parsed.gameState);
      const turns = normalizeTurns(parsed.turns, gameState);
      if (turns.length === 0) {
        throw new Error('Embedded checkpoint contained zero turns.');
      }
      const lastTurn = turns[turns.length - 1];
      return {
        fileName,
        sourceFormat: 'markdown-embedded',
        exportedAt: typeof parsed.exported_at === 'string' ? parsed.exported_at : undefined,
        gameState,
        turns,
        hasSavedChoices: lastTurn.choices.length > 0,
      };
    } catch (err) {
      throw new Error(
        `Embedded checkpoint data is corrupted: ${err instanceof Error ? err.message : 'invalid format'}`
      );
    }
  }

  // 2. Check for pure JSON file
  if (fileName.toLowerCase().endsWith('.json') || trimmed.startsWith('{')) {
    let parsed: Record<string, unknown>;
    try {
      parsed = JSON.parse(trimmed) as Record<string, unknown>;
    } catch {
      throw new Error('The uploaded JSON file is not valid JSON.');
    }

    // Full checkpoint bundle { gameState, turns }
    if (parsed.gameState) {
      const gameState = validateAndNormalizeGameState(parsed.gameState);
      const turns = normalizeTurns(parsed.turns, gameState);
      if (turns.length === 0) {
        throw new Error('Checkpoint JSON contains no narrative turns.');
      }
      const lastTurn = turns[turns.length - 1];
      return {
        fileName,
        sourceFormat: 'json',
        exportedAt: typeof parsed.exported_at === 'string' ? parsed.exported_at : undefined,
        gameState,
        turns,
        hasSavedChoices: lastTurn.choices.length > 0,
      };
    }

    // Bare GameState JSON fallback
    if (parsed.meta && parsed.core_meters) {
      const gameState = validateAndNormalizeGameState(parsed);
      const fallbackTurn: TurnEntry = {
        id: `state-import-${gameState.meta.turn_count}-${Date.now()}`,
        turn_number: gameState.meta.turn_count,
        scene_header: {
          book_number: gameState.meta.book_number,
          book_title: gameState.meta.book_title,
          chapter_beat: gameState.meta.chapter_beat,
          location: gameState.meta.location,
          active_pov_hero: gameState.meta.pov_hero,
          active_enneagram_state: gameState.enneagram_states[gameState.meta.pov_hero_id],
        },
        narrative_paragraphs: [
          `Resumed from Horizon Watch state JSON at Book ${gameState.meta.book_number}: ${gameState.meta.book_title} (${gameState.meta.location}).`,
        ],
        curator_telemetry_bleed: null,
        choices: [],
        ending_reached: null,
        book_transition_hint: null,
        state: gameState,
      };
      return {
        fileName,
        sourceFormat: 'json',
        gameState,
        turns: [fallbackTurn],
        hasSavedChoices: false,
      };
    }

    throw new Error('JSON file does not match a Horizon Watch checkpoint or GameState schema.');
  }

  // 3. Fallback to legacy Markdown log parser
  return parseLegacyMarkdown(fileName, trimmed);
}

function turnFingerprint(turn: TurnEntry): string {
  const firstPara = (turn.narrative_paragraphs[0] || '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 96);
  return `${turn.turn_number}::${firstPara}`;
}

export function buildCheckpointComparison(
  existing: { gameState: GameState; turns: TurnEntry[] } | null,
  incoming: ParsedCheckpoint
): CheckpointComparison {
  if (!existing || existing.turns.length === 0) {
    return {
      hasExisting: false,
      sharedTurnCount: 0,
      existingOnlyCount: 0,
      incomingOnlyCount: incoming.turns.length,
      divergedAtTurn: null,
      samePovHero: true,
      canMerge: false,
      mergeReason: 'No existing session to merge with.',
      mergedState: null,
      mergedTurns: null,
    };
  }

  const samePovHero =
    existing.gameState.meta.pov_hero_id === incoming.gameState.meta.pov_hero_id;

  const existingByNum = new Map<number, TurnEntry>();
  for (const t of existing.turns) existingByNum.set(t.turn_number, t);

  const incomingByNum = new Map<number, TurnEntry>();
  for (const t of incoming.turns) incomingByNum.set(t.turn_number, t);

  let sharedTurnCount = 0;
  let divergedAtTurn: number | null = null;

  const allTurnNumbers = Array.from(
    new Set([...existingByNum.keys(), ...incomingByNum.keys()])
  ).sort((a, b) => a - b);

  for (const num of allTurnNumbers) {
    const a = existingByNum.get(num);
    const b = incomingByNum.get(num);
    if (a && b) {
      if (turnFingerprint(a) === turnFingerprint(b)) {
        sharedTurnCount++;
      } else if (divergedAtTurn === null) {
        divergedAtTurn = num;
      }
    }
  }

  const existingOnlyCount = existing.turns.length - sharedTurnCount;
  const incomingOnlyCount = incoming.turns.length - sharedTurnCount;

  if (!samePovHero) {
    return {
      hasExisting: true,
      sharedTurnCount,
      existingOnlyCount,
      incomingOnlyCount,
      divergedAtTurn,
      samePovHero: false,
      canMerge: false,
      mergeReason:
        'Runs follow different POV heroes. Use Replace Current Session to switch perspectives.',
      mergedState: null,
      mergedTurns: null,
    };
  }

  if (divergedAtTurn !== null) {
    return {
      hasExisting: true,
      sharedTurnCount,
      existingOnlyCount,
      incomingOnlyCount,
      divergedAtTurn,
      samePovHero: true,
      canMerge: false,
      mergeReason: `Timelines diverge at Turn ${divergedAtTurn}. Use Replace Current Session to avoid mixing contradictory branches.`,
      mergedState: null,
      mergedTurns: null,
    };
  }

  // Clean prefix-compatible merge with zero duplicates
  const mergedTurns: TurnEntry[] = [];
  for (const num of allTurnNumbers) {
    const a = existingByNum.get(num);
    const b = incomingByNum.get(num);
    if (a && b) {
      // Keep whichever turn has richer saved choices / telemetry
      mergedTurns.push(b.choices.length >= a.choices.length ? b : a);
    } else if (b) {
      mergedTurns.push(b);
    } else if (a) {
      mergedTurns.push(a);
    }
  }

  const existingMaxTurn = existing.turns[existing.turns.length - 1]?.turn_number ?? 0;
  const incomingMaxTurn = incoming.turns[incoming.turns.length - 1]?.turn_number ?? 0;

  const mergedState =
    incomingMaxTurn >= existingMaxTurn ? incoming.gameState : existing.gameState;

  const canMerge = incomingOnlyCount > 0 || existingOnlyCount > 0;
  const mergeReason = canMerge
    ? `Deduplicates ${sharedTurnCount} shared turn${sharedTurnCount === 1 ? '' : 's'} and combines ${mergedTurns.length} total turns.`
    : 'Both checkpoints contain the exact same turns.';

  return {
    hasExisting: true,
    sharedTurnCount,
    existingOnlyCount,
    incomingOnlyCount,
    divergedAtTurn: null,
    samePovHero: true,
    canMerge,
    mergeReason,
    mergedState,
    mergedTurns,
  };
}
