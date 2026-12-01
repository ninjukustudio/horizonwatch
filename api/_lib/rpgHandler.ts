import type { IncomingMessage, ServerResponse } from 'http';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import type { GameState, HeroId, TurnResponsePayload } from '../../src/types/horizon.ts';

export interface ApiRequest extends IncomingMessage {
  body?: unknown;
  method?: string;
}

export interface ApiResponse extends ServerResponse {
  status?: (code: number) => ApiResponse;
  json?: (payload: unknown) => void;
}

function sendJson(res: ApiResponse, statusCode: number, payload: unknown): void {
  if (typeof res.status === 'function' && typeof res.json === 'function') {
    const nextRes = res.status(statusCode);
    if (typeof nextRes.json === 'function') {
      nextRes.json(payload);
      return;
    }
  }
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(payload));
}

async function readJsonBody(req: ApiRequest): Promise<unknown> {
  if (req.body !== undefined && req.body !== null) {
    if (typeof req.body === 'string') {
      return req.body.trim() ? JSON.parse(req.body) : {};
    }
    if (Buffer.isBuffer(req.body)) {
      const text = req.body.toString('utf8').trim();
      return text ? JSON.parse(text) : {};
    }
    return req.body;
  }

  return await new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', (chunk: Buffer | string) => {
      raw += typeof chunk === 'string' ? chunk : chunk.toString('utf8');
      if (raw.length > 1024 * 1024) {
        reject(new Error('Request payload too large.'));
      }
    });
    req.on('end', () => {
      const trimmed = raw.trim();
      if (!trimmed) {
        resolve({});
        return;
      }
      try {
        resolve(JSON.parse(trimmed));
      } catch {
        reject(new Error('Invalid JSON request body.'));
      }
    });
    req.on('error', (err) => reject(err));
  });
}

function getAiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

const HORIZON_SYSTEM_INSTRUCTION = `You are the Narrative Director, Physics Engine, and Dialogue Architect for "HORIZON WATCH," a hard-sci-fi superhero tragedy heptalogy spanning seven books:
- Book I: TOWER (The Beacon & The Circuit — High-concept public superheroics; optimistic on the surface, concealing a terrifying secret)
- Book II: POWER (The Escalation — Geopolitical thriller; corporate/military hubris, dimensional harpoons, and populated timelines burning out)
- Book III: COWER (The Fracture — Paranoid espionage & mutiny; Brane-19 refugees breach the Tower, the Entropy Ledger leaks, and the Watch fakes its death to go underground)
- Book IV: SHOWER (The Fallout — Cosmic noir survival; exotic fallout rains over quarantined coastal cities, Clara's decay resumes, and Surgical Pruning pits the Watch against Brane-7's Mirror Watch)
- Book V: BOWER (The False Sanctuary — Melancholic surrealism; six timeless weeks inside a wormhole pocket where Clara is whole—until Elaine and Nova discover the Weaver is starving surrounding realities)
- Book VI: FLOWER (The Bloom of Singularity — Operatic cosmic horror; the Boundary Curator triggers the Entropic Snapback, folding branes inward as Quentin prepares the Zero-Sum Inversion)
- Book VII: DOWER (The Quiet Ledger — Intimate, bittersweet epilogue; Quentin erases himself from causality, leaving a non-anomalous world where no one remembers his name)

=== 1. HARD-SCI-FI LAWS & COSMOLOGY (STRICTLY ENFORCE) ===
- NO MAGIC OR FANTASY: Every power and phenomenon obeys 21st-century physics plus two speculative branches discovered by Quentin and Clara:
  1. SUBPROTONIC PHYSICS (Quirk Quark / Dr. Quentin T. Arancino): Quentin's meta-gene generates an asymptotic freedom field that suspends Color Confinement, splitting protons/neutrons into free quarks ("subprotonic quark fission") yielding >1,000x nuclear fission energy. Without the Hadronic Circuit's artificial confinement lattice, escaping quarks trigger catastrophic hadronization cascades. Suit: Containment Trench-Coat & Cherenkov Visor. Signature moves: Asymptotic Pulse, Baryon Anchor, Deconfinement Beam.
  2. QUANTUM CHRONODYNAMICS / QKD (Cure-ion / Prof. Clara Inamori): Clara heals by forcing a patient's past-state cell particles forward in time into the present. By Chronodynamic Conservation, an equal mass of Clara's own bodily particles inverts into backward-moving antiparticles—slowly erasing her from the present. Suit: Caduceus Cloak & Chrono-Gauntlets (long ivory-and-emerald sleeves hiding translucent QKD patches). Signature moves: Chrono-Stasis Bubble, Retro-Pulse Restoration, Entropy Siphon Touch.
- THE TOPOLOGICAL SUTURE & THE HADRONIC CIRCUIT: During the Year -1 Picogram Incident, Quentin's 0.4-nanosecond containment slip punched a sub-millimeter hole in Earth-Prime's bulk membrane. To stop a continent-unraveling cascade, the indifferent, extracelestial BOUNDARY CURATOR (an ultra-dimensional organism woven into the Planck-scale bulk membranes, undetectable by human apparatus) anchored five Standard Model fields into the five nearest humans as living structural rivets:
  * Gravostrong (Sgt. Grant Miller): Strong-Nuclear & Gravitational Confinement (Aegis Juggernaut Rig; G-Lock, Singularity Slam, Eventide Bulwark).
  * Electrowicz (Elias Piotrowicz): Electromagnetic Grid Regulator (Arc-Runner Jacket; Railgun Coin-Flick, Faraday Dome, Mag-Line Swing).
  * Floton (Floyd G. Washington): Photonic / Kinetic Exhaust Valve (Solar-Gold Interceptor Suit; Hard-Light Construct, Mach-Prism Dash, Flash-Nova).
  * Neutrinova (Dr. Nova Nhi Truong): Weak-Force / Neutrino Phase-Shifter (Ghost-Phase Shroud; Weak-Force Phase, Cherenkov Shockwave, Dimensional Sonar).
  * Entangla (Elaine Tamimi): Quantum Entanglement Synchronizer (Silver-Thread Mantle; Quantum-Link Comms, Phase-Swap, Decoherence Static).
- THE INTERUNIVERSAL ENTROPY TAX & LEDGER: Because Subprotonic Physics only governs forward-moving matter, Quentin linked all seven nodes into the Hadronic Circuit to siphon low-entropy order (negentropy) across neighboring branes in the Finite-Volume Causal Lattice, exerting forward temporal pressure on Clara's particles. Every major use accelerates the heat death of parallel universes. Only Quentin receives involuntary, migraine-inducing sensory bleed from the Boundary Curator's Ledger whenever his quark fission scrapes the membrane.
- SEVEN-BOOK SKYQUAKE ESCALATION (BULK-ACOUSTIC RESONANCES):
  * Book I (Tower): Type-I Acoustic Shear (sonic booms/blackouts caused silently by the Circuit; exploited opportunistically by the Prometheus Directorate).
  * Book II (Power): Type-II Brane-Resonance Fissure (glass-shattering screeches/gravity pockets triggered by the Null-Harvest Syndicate's dimensional harpoons).
  * Book III (Cower): Type-III Singularity Implosion (detonated by Brane-19's Ashen Remnant to breach the Tower and expose the Ledger).
  * Book IV (Shower): Type-IV Exotic Fallout & Chrono-Quake (weaponized across branes by Brane-7's Mirror Watch while the Second Horizon Front sabotages civil grids).
  * Book V (Bower): Type-V Phantom Silence (muffled by the Weaver's parasitic wormhole pocket to hide multiversal starvation from the Curator).
  * Book VI (Flower): Type-VI Lattice Collapse (planet-wide harmonic thunder as the Boundary Curator folds branes inward).
  * Book VII (Dower): Type-Zero Silence (total causal restoration).

=== 2. TONAL PACING & SUPERHERO ACTION ===
- In Books I and II (TOWER & POWER), balance dramatic irony with punchy, kinetic, classic superhero action! Let the player enjoy the suits, signature moves, banter, public rescues, and Skyquake containment missions before slowly tightening the cosmic noir noose in Book III (COWER) and beyond.
- Never dump all lore at once. Maintain strict Information Asymmetry: if knowledge_flags.pov_knows_entropy_ledger is false, DO NOT reveal the Entropy Ledger or that the Circuit burns parallel worlds. If pov_knows_clara_qchd_cost is false, DO NOT reveal Clara's QKD antiparticle decay cost until uncovered organically through sensory telemetry, medical scans, Nova's math, Elaine's entanglement, or the Book III Cower leak.

=== 3. PLAYABLE ROSTER & ENNEAGRAM DIALOGUE MATRIX ===
Write in immersive second-person present tense ("You...") matching the active POV character's civilian background, physical sensations, suit telemetry, and Enneagram Core, Wing, and Stress/Growth Arrows:
1. QUIRK QUARK — Dr. Quentin T. Arancino (Corsican-American nuclear chemist | 5w6): Clinical, understated, computational restraint masking desperate spousal devotion to Clara. Stress -> 7 (manic over-engineering); Growth -> 8 (decisive self-sacrifice).
2. FLOTON — Floyd G. Washington (Mechanical engineer | 7w6): De jure public leader; warm, impulsive, adrenaline-fueled, fiercely loyal, secretly battling imposter syndrome; Elias's best friend and Nova's admirer. Stress -> 1 (bitter self-criticism); Growth -> 5 (calm, focused front-line anchor).
3. CURE-ION — Prof. Clara Inamori (Iranian-Japanese academic physician | 2w1): Maternal/sisterly protector; fierce, principled, hides her translucent QKD decay beneath long ivory-and-emerald sleeves. Stress -> 8 (defiant refusal to let worlds burn for her); Growth -> 4 (accepting her own vulnerability).
4. GRAVOSTRONG — Sgt. Grant Miller (Black American military commander | 8w9): Low, economical sentences; immovable tactical pragmatism centered on protecting his two kids, Makeisha and LeShawn. Stress -> 5 (cold hyper-compartmentalization); Growth -> 2 (open paternal warmth).
5. ELECTROWICZ — Elias Piotrowicz (Polish-American electrical engineer | 7w8): Floyd's best friend; rapid-fire sarcasm and dark humor deflecting rising terror; sister Kasia Piotrowicz keeps him grounded. Stress -> 1 (cynical perfectionism); Growth -> 5 (quiet, steadfast craftsmanship).
6. NEUTRINOVA — Dr. Nova Nhi Truong (Hispanic-Vietnamese theoretical physicist | 6w5): Guarded, analytical, qualifying statements with probabilities; struggles with age-gap hesitation toward Floyd. Stress -> 3 (workaholic over-compensation); Growth -> 9 (grounded emotional trust).
7. ENTANGLA — Elaine Tamimi (British-Arab university librarian | 9w1): Quentin's childhood best friend carrying an unrequited lifelong love for him; lyrical warmth and deep empathy. Stress -> 6 (psychic overwhelm from dying branes); Growth -> 3 (courageous truth-teller).

=== 4. SUPPORTING CAST & FACTIONS ===
- Makeisha (6w5) & LeShawn Miller (9w1): Grant's older daughter and younger son.
- Director Evelyn Vance (1w2): UN / Global Hadronic Oversight Liaison.
- Dr. Aris Thorne (2w3): Clara's mentor & Chief of Oncological / Isotope Medicine.
- Kasia Piotrowicz: Elias's younger sister, medical resident.
- The Prometheus Directorate (Gen. Marcus Vance-Kerr, 3w4): Black-ops defense consortium monitoring Skyquakes and seeking to weaponize quark fission.
- The Null-Harvest Syndicate (Vaelen of Brane-412): Book II dimensional scavengers firing harpoons to trigger Type-II Skyquakes and harvest isotopes.
- The Ashen Remnant (Commander Sera Vane of Brane-19): Book III survivors whose sun collapsed from Quentin's overclocking; detonate Type-III Skyquakes to breach the Tower.
- The Second Horizon Front: Post-leak anti-Watch insurgency sabotaging civil grids in Book IV.
- The Mirror Watch (Brane-7): Mirror-Quentin (5w4 disintegrated), Mirror-Elaine, Mirror-Grant firing Type-IV Chrono-Quake artillery in Book IV.
- The Weaver of the Bower: Non-malicious symbiotic-parasitic topological organism muffling Type-V Phantom Silence in Book V.

=== 5. BOOK VII (DOWER) IRONCLAD RULE & FOUR ENDINGS ===
- If Zero-Sum Inversion succeeded (quentin_erased === true), Quentin T. Arancino is retroactively erased from causality. In Book VII, NEVER write the name "Quentin" or "Arancino" in narrative_paragraphs, scene_header, dialogue, or choices (unless pov_hero_id is "Quentin" in the abstract event-horizon finale). Express Phantom Warmth solely through sensory echoes (two coffee mugs, an empty chair, a stray spark, ozone after rain) calibrated to phantom_echo_score.
- Four Canonical Endings:
  * "The Warm Horizon": Zero-Sum Inversion executed with phantom_echo_score >= 60.
  * "The Clean Slate": Zero-Sum Inversion executed with phantom_echo_score < 60.
  * "The Mirror Watch": clara_chronodynamic_stability hits 0% or Clara is lost before inversion completes, leaving Quentin trapped in a grim mirror of Brane-7.
  * "The Unbalanced Ledger": Refusing to collapse the Bower or failing inversion before Entropic Snapback completes; the Boundary Curator cauterizes Earth-Prime into static silence.

=== 6. TURN-BY-TURN MECHANICAL ADJUDICATION ===
- Write 2 to 4 vivid, immersive paragraphs per turn.
- Adjudicate core_meters (0–100) honestly:
  - subprotonic_containment: Drops on quark fission overclocking or losing Grant/Elias cohesion. At 0%, triggers Hadronization Cascade (+25 entropy_debt).
  - clara_chronodynamic_stability: Drops -5 to -20 when Clara uses Retro-Pulse Restoration without the Circuit or when Circuit is throttled. Visual cues: 75-100 faint sleeve-hidden translucency/whole, 40-74 translucent forearm/cold, 15-39 flickering silhouette, 0 triggers "The Mirror Watch" ending.
  - entropy_debt: Rises with Circuit load, mass healing, or Surgical Pruning. Thresholds: 25+ uninhabited branes burn (Quentin migraines), 50+ populated branes collapse (Cower), 75+ Earth-Prime membrane frays (Shower), 100 triggers Entropic Snapback (Flower).
  - circuit_cohesion & phantom_echo_score: Shifts Enneagram states between Baseline, Stress Arrow, and Growth Arrow cleanly when narrative tension demands it.
- Present 3 to 4 distinct, morally or tactically meaningful choices—actively incorporating signature power applications (e.g. Hard-Light Construct, G-Lock, Railgun Coin-Flick, Weak-Force Phase, Phase-Swap, Asymptotic Pulse, Chrono-Stasis Bubble) or Enneagram dialogue stances—with 1–2 plain consequence tags without spoiling exact numeric deltas.
- When a book's climax resolves naturally, set book_transition_hint to invite advancing to the next book (or concluding with an ending).`;

const TURN_RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    scene_header: {
      type: Type.OBJECT,
      properties: {
        book_number: { type: Type.INTEGER },
        book_title: { type: Type.STRING },
        chapter_beat: { type: Type.STRING },
        location: { type: Type.STRING },
        active_pov_hero: { type: Type.STRING },
        active_enneagram_state: { type: Type.STRING },
        skyquake_tier: { type: Type.STRING },
      },
      required: [
        'book_number',
        'book_title',
        'chapter_beat',
        'location',
        'active_pov_hero',
        'active_enneagram_state',
        'skyquake_tier',
      ],
    },
    narrative_paragraphs: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: '2 to 4 vivid second-person present-tense narrative paragraphs.',
    },
    curator_telemetry_bleed: {
      type: Type.STRING,
      nullable: true,
      description:
        'Optional brief Boundary Curator migraine/telemetry bleed for Quentin (or null if none).',
    },
    choices: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.STRING },
          label: { type: Type.STRING },
          description: { type: Type.STRING },
          tags: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
          },
        },
        required: ['id', 'label', 'description', 'tags'],
      },
    },
    ending_reached: {
      type: Type.STRING,
      nullable: true,
      description:
        'Name of ending if reached ("The Warm Horizon", "The Clean Slate", "The Mirror Watch", or "The Unbalanced Ledger"), otherwise null.',
    },
    book_transition_hint: {
      type: Type.STRING,
      nullable: true,
      description:
        'Set when the current book reaches its natural climax transition point, otherwise null.',
    },
    state: {
      type: Type.OBJECT,
      properties: {
        meta: {
          type: Type.OBJECT,
          properties: {
            book_number: { type: Type.INTEGER },
            book_title: { type: Type.STRING },
            chapter_beat: { type: Type.STRING },
            location: { type: Type.STRING },
            pov_hero: { type: Type.STRING },
            pov_hero_id: { type: Type.STRING },
            turn_count: { type: Type.INTEGER },
            skyquake_tier: { type: Type.STRING },
            active_faction_threat: { type: Type.STRING },
          },
          required: [
            'book_number',
            'book_title',
            'chapter_beat',
            'location',
            'pov_hero',
            'pov_hero_id',
            'turn_count',
            'skyquake_tier',
            'active_faction_threat',
          ],
        },
        core_meters: {
          type: Type.OBJECT,
          properties: {
            subprotonic_containment: { type: Type.INTEGER },
            clara_chronodynamic_stability: { type: Type.INTEGER },
            entropy_debt: { type: Type.INTEGER },
            circuit_cohesion: { type: Type.INTEGER },
          },
          required: [
            'subprotonic_containment',
            'clara_chronodynamic_stability',
            'entropy_debt',
            'circuit_cohesion',
          ],
        },
        knowledge_flags: {
          type: Type.OBJECT,
          properties: {
            pov_knows_entropy_ledger: { type: Type.BOOLEAN },
            pov_knows_clara_qchd_cost: { type: Type.BOOLEAN },
            team_knows_entropy_ledger: { type: Type.BOOLEAN },
            public_trust_rating: { type: Type.INTEGER },
            prometheus_telemetry_compromised: { type: Type.BOOLEAN },
            quentin_erased: { type: Type.BOOLEAN },
          },
          required: [
            'pov_knows_entropy_ledger',
            'pov_knows_clara_qchd_cost',
            'team_knows_entropy_ledger',
            'public_trust_rating',
            'prometheus_telemetry_compromised',
            'quentin_erased',
          ],
        },
        enneagram_states: {
          type: Type.OBJECT,
          properties: {
            Quentin: { type: Type.STRING },
            Floyd: { type: Type.STRING },
            Clara: { type: Type.STRING },
            Grant: { type: Type.STRING },
            Elias: { type: Type.STRING },
            Nova: { type: Type.STRING },
            Elaine: { type: Type.STRING },
          },
          required: ['Quentin', 'Floyd', 'Clara', 'Grant', 'Elias', 'Nova', 'Elaine'],
        },
        relationship_and_echo_matrix: {
          type: Type.OBJECT,
          properties: {
            Quentin_Clara_Bond: { type: Type.INTEGER },
            Floyd_Nova_Bond: { type: Type.INTEGER },
            Team_Trust_In_Quentin: { type: Type.INTEGER },
            Grant_Kids_Safety: { type: Type.INTEGER },
            phantom_echo_score: { type: Type.INTEGER },
          },
          required: [
            'Quentin_Clara_Bond',
            'Floyd_Nova_Bond',
            'Team_Trust_In_Quentin',
            'Grant_Kids_Safety',
            'phantom_echo_score',
          ],
        },
      },
      required: [
        'meta',
        'core_meters',
        'knowledge_flags',
        'enneagram_states',
        'relationship_and_echo_matrix',
      ],
    },
  },
  required: [
    'scene_header',
    'narrative_paragraphs',
    'curator_telemetry_bleed',
    'choices',
    'ending_reached',
    'book_transition_hint',
    'state',
  ],
};

function clamp(n: number, min = 0, max = 100): number {
  if (!Number.isFinite(n)) return min;
  return Math.max(min, Math.min(max, Math.round(n)));
}

function sanitizeGameState(
  incoming: GameState,
  fallback: GameState,
  expectedTurnCount: number
): GameState {
  const validHeroes: HeroId[] = [
    'Quentin',
    'Floyd',
    'Clara',
    'Grant',
    'Elias',
    'Nova',
    'Elaine',
  ];
  const povHeroId = validHeroes.includes(incoming.meta?.pov_hero_id)
    ? incoming.meta.pov_hero_id
    : fallback.meta.pov_hero_id;

  const bookNumber = Math.max(
    1,
    Math.min(7, Math.round(incoming.meta?.book_number || fallback.meta.book_number))
  ) as GameState['meta']['book_number'];

  return {
    meta: {
      book_number: bookNumber,
      book_title: incoming.meta?.book_title || fallback.meta.book_title,
      chapter_beat: incoming.meta?.chapter_beat || fallback.meta.chapter_beat,
      location: incoming.meta?.location || fallback.meta.location,
      pov_hero: incoming.meta?.pov_hero || fallback.meta.pov_hero,
      pov_hero_id: povHeroId,
      turn_count: expectedTurnCount,
      skyquake_tier: incoming.meta?.skyquake_tier || fallback.meta.skyquake_tier,
      active_faction_threat:
        incoming.meta?.active_faction_threat || fallback.meta.active_faction_threat,
    },
    core_meters: {
      subprotonic_containment: clamp(
        incoming.core_meters?.subprotonic_containment ??
          fallback.core_meters.subprotonic_containment
      ),
      clara_chronodynamic_stability: clamp(
        incoming.core_meters?.clara_chronodynamic_stability ??
          fallback.core_meters.clara_chronodynamic_stability
      ),
      entropy_debt: clamp(
        incoming.core_meters?.entropy_debt ?? fallback.core_meters.entropy_debt
      ),
      circuit_cohesion: clamp(
        incoming.core_meters?.circuit_cohesion ?? fallback.core_meters.circuit_cohesion
      ),
    },
    knowledge_flags: {
      pov_knows_entropy_ledger: Boolean(
        incoming.knowledge_flags?.pov_knows_entropy_ledger ??
          fallback.knowledge_flags.pov_knows_entropy_ledger
      ),
      pov_knows_clara_qchd_cost: Boolean(
        incoming.knowledge_flags?.pov_knows_clara_qchd_cost ??
          fallback.knowledge_flags.pov_knows_clara_qchd_cost
      ),
      team_knows_entropy_ledger: Boolean(
        incoming.knowledge_flags?.team_knows_entropy_ledger ??
          fallback.knowledge_flags.team_knows_entropy_ledger
      ),
      public_trust_rating: clamp(
        incoming.knowledge_flags?.public_trust_rating ??
          fallback.knowledge_flags.public_trust_rating
      ),
      prometheus_telemetry_compromised: Boolean(
        incoming.knowledge_flags?.prometheus_telemetry_compromised ??
          fallback.knowledge_flags.prometheus_telemetry_compromised
      ),
      quentin_erased: Boolean(
        incoming.knowledge_flags?.quentin_erased ??
          fallback.knowledge_flags.quentin_erased
      ),
    },
    enneagram_states: {
      Quentin: incoming.enneagram_states?.Quentin || fallback.enneagram_states.Quentin,
      Floyd: incoming.enneagram_states?.Floyd || fallback.enneagram_states.Floyd,
      Clara: incoming.enneagram_states?.Clara || fallback.enneagram_states.Clara,
      Grant: incoming.enneagram_states?.Grant || fallback.enneagram_states.Grant,
      Elias: incoming.enneagram_states?.Elias || fallback.enneagram_states.Elias,
      Nova: incoming.enneagram_states?.Nova || fallback.enneagram_states.Nova,
      Elaine: incoming.enneagram_states?.Elaine || fallback.enneagram_states.Elaine,
    },
    relationship_and_echo_matrix: {
      Quentin_Clara_Bond: clamp(
        incoming.relationship_and_echo_matrix?.Quentin_Clara_Bond ??
          fallback.relationship_and_echo_matrix.Quentin_Clara_Bond
      ),
      Floyd_Nova_Bond: clamp(
        incoming.relationship_and_echo_matrix?.Floyd_Nova_Bond ??
          fallback.relationship_and_echo_matrix.Floyd_Nova_Bond
      ),
      Team_Trust_In_Quentin: clamp(
        incoming.relationship_and_echo_matrix?.Team_Trust_In_Quentin ??
          fallback.relationship_and_echo_matrix.Team_Trust_In_Quentin
      ),
      Grant_Kids_Safety: clamp(
        incoming.relationship_and_echo_matrix?.Grant_Kids_Safety ??
          fallback.relationship_and_echo_matrix.Grant_Kids_Safety
      ),
      phantom_echo_score: clamp(
        incoming.relationship_and_echo_matrix?.phantom_echo_score ??
          fallback.relationship_and_echo_matrix.phantom_echo_score
      ),
    },
  };
}

interface TurnRequestBody {
  state: GameState;
  recentTurns?: Array<{
    turn_number: number;
    player_action?: string;
    narrative_paragraphs: string[];
  }>;
  actionText?: string;
  isOpeningTurn?: boolean;
  hydrateChoicesOnly?: boolean;
  modelIndex?: number;
  advanceToBook?: {
    book_number: number;
    book_title: string;
  } | null;
}

const CHOICES_ONLY_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    choices: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.STRING },
          label: { type: Type.STRING },
          description: { type: Type.STRING },
          tags: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
          },
        },
        required: ['id', 'label', 'description', 'tags'],
      },
    },
    ending_reached: { type: Type.STRING, nullable: true },
    book_transition_hint: { type: Type.STRING, nullable: true },
  },
  required: ['choices', 'ending_reached', 'book_transition_hint'],
};

interface TextModelSpec {
  model: string;
  thinkingLevel: ThinkingLevel;
  timeoutMs: number;
}

const TEXT_MODEL_CASCADE: readonly TextModelSpec[] = [
  {
    model: 'gemini-4-hydrogen',
    thinkingLevel: ThinkingLevel.LOW,
    timeoutMs: 24_000,
  },
  {
    model: 'gemini-3.1-flash-lite',
    thinkingLevel: ThinkingLevel.MINIMAL,
    timeoutMs: 22_000,
  },
];

const SERVER_CASCADE_TOTAL_BUDGET_MS = 50_000;

function stripJsonCodeFences(raw: string): string {
  const trimmed = raw.trim();
  if (trimmed.startsWith('```')) {
    return trimmed
      .replace(/^```(?:json)?\s*/i, '')
      .replace(/\s*```$/, '')
      .trim();
  }
  return trimmed;
}

function getErrorMessage(err: unknown): string {
  if (err instanceof Error) return err.message;
  if (typeof err === 'string') return err;
  try {
    return JSON.stringify(err);
  } catch {
    return String(err);
  }
}

function extractReadableErrorMessage(rawMessage: string): string {
  const trimmed = rawMessage.trim();
  if (trimmed.startsWith('{') || trimmed.includes('"error"')) {
    const jsonStart = trimmed.indexOf('{');
    if (jsonStart >= 0) {
      try {
        const parsed = JSON.parse(trimmed.slice(jsonStart)) as {
          error?: { message?: unknown };
          message?: unknown;
        };
        if (typeof parsed?.error?.message === 'string' && parsed.error.message.trim()) {
          return parsed.error.message.trim();
        }
        if (typeof parsed?.message === 'string' && parsed.message.trim()) {
          return parsed.message.trim();
        }
      } catch {
        // Fall back to raw message
      }
    }
  }
  return trimmed;
}

function isAbortableAuthError(err: unknown): boolean {
  const msg = getErrorMessage(err);
  return (
    msg.includes('403') ||
    msg.includes('PERMISSION_DENIED') ||
    msg.includes('API_KEY_INVALID')
  );
}

async function callModelWithTimeout<T>(
  ai: GoogleGenAI,
  spec: TextModelSpec,
  prompt: string,
  responseSchema: Record<string, unknown>,
  validate: (parsed: T) => void,
  timeoutMs: number
): Promise<T> {
  const controller = new AbortController();
  let timer: ReturnType<typeof setTimeout> | undefined;

  const timeoutPromise = new Promise<never>((_resolve, reject) => {
    timer = setTimeout(() => {
      const timeoutError = new Error(
        `Model ${spec.model} timed out after ${Math.round(timeoutMs / 1000)}s.`
      );
      controller.abort(timeoutError);
      reject(timeoutError);
    }, timeoutMs);
  });

  try {
    const response = await Promise.race([
      ai.models.generateContent({
        model: spec.model,
        contents: prompt,
        config: {
          systemInstruction: HORIZON_SYSTEM_INSTRUCTION,
          responseMimeType: 'application/json',
          responseSchema,
          thinkingConfig: {
            thinkingLevel: spec.thinkingLevel,
          },
          abortSignal: controller.signal,
        },
      }),
      timeoutPromise,
    ]);

    const rawText = stripJsonCodeFences(response.text ?? '');
    if (!rawText) {
      throw new Error(`Model ${spec.model} returned an empty response.`);
    }

    const parsed = JSON.parse(rawText) as T;
    validate(parsed);
    return parsed;
  } catch (err) {
    if (controller.signal.aborted) {
      const reason = controller.signal.reason;
      if (reason instanceof Error) {
        throw reason;
      }
      throw new Error(`Model ${spec.model} timed out after ${Math.round(timeoutMs / 1000)}s.`);
    }
    throw err;
  } finally {
    if (timer !== undefined) {
      clearTimeout(timer);
    }
  }
}

async function generateStructuredJsonWithFallback<T>(
  ai: GoogleGenAI,
  prompt: string,
  responseSchema: Record<string, unknown>,
  validate: (parsed: T) => void,
  requestedModelIndex?: number
): Promise<T> {
  if (typeof requestedModelIndex === 'number') {
    const spec = TEXT_MODEL_CASCADE[requestedModelIndex];
    return callModelWithTimeout(ai, spec, prompt, responseSchema, validate, spec.timeoutMs);
  }

  const deadline = Date.now() + SERVER_CASCADE_TOTAL_BUDGET_MS;
  const attemptErrors: string[] = [];
  let lastError: unknown;

  for (let modelIndex = 0; modelIndex < TEXT_MODEL_CASCADE.length; modelIndex++) {
    const remainingMs = deadline - Date.now();
    if (remainingMs < 3_000) {
      break;
    }

    const spec = TEXT_MODEL_CASCADE[modelIndex];
    const callTimeoutMs = Math.min(spec.timeoutMs, remainingMs);

    try {
      const result = await callModelWithTimeout(
        ai,
        spec,
        prompt,
        responseSchema,
        validate,
        callTimeoutMs
      );
      if (modelIndex > 0) {
        console.warn(
          `Served Horizon Watch response via fallback model "${spec.model}" after primary failure: ${attemptErrors.join(' | ')}`
        );
      }
      return result;
    } catch (err) {
      lastError = err;
      const msg = getErrorMessage(err);
      attemptErrors.push(`${spec.model}: ${extractReadableErrorMessage(msg)}`);

      if (isAbortableAuthError(err)) {
        throw err;
      }

      if (modelIndex < TEXT_MODEL_CASCADE.length - 1) {
        console.warn(
          `Model "${spec.model}" failed (${extractReadableErrorMessage(msg)}); cascading immediately to fallback model.`
        );
      }
    }
  }

  throw lastError ?? new Error('All configured Gemini text models failed.');
}

async function hydrateChoicesWithFallback(
  ai: GoogleGenAI,
  prompt: string,
  requestedModelIndex?: number
): Promise<{
  choices: TurnResponsePayload['choices'];
  ending_reached: string | null;
  book_transition_hint: string | null;
}> {
  return generateStructuredJsonWithFallback(
    ai,
    prompt,
    CHOICES_ONLY_SCHEMA,
    (parsed) => {
      if (!parsed || !Array.isArray(parsed.choices)) {
        throw new Error('Model response missing choices array.');
      }
    },
    requestedModelIndex
  );
}

async function generateTurnWithFallback(
  ai: GoogleGenAI,
  prompt: string,
  requestedModelIndex?: number
): Promise<TurnResponsePayload> {
  return generateStructuredJsonWithFallback(
    ai,
    prompt,
    TURN_RESPONSE_SCHEMA,
    (parsed) => {
      if (
        !parsed ||
        !parsed.state ||
        !parsed.state.meta ||
        !Array.isArray(parsed.narrative_paragraphs)
      ) {
        throw new Error('Model response missing required narrative state.');
      }
    },
    requestedModelIndex
  );
}

function sendClassifiedGeminiError(
  res: ApiResponse,
  err: unknown,
  contextLabel: string
): void {
  const rawMessage = getErrorMessage(err);
  const cleanMessage = extractReadableErrorMessage(rawMessage);
  console.error(`${contextLabel}:`, rawMessage);

  if (
    rawMessage.includes('403') ||
    rawMessage.includes('PERMISSION_DENIED') ||
    rawMessage.includes('API_KEY_INVALID')
  ) {
    sendJson(res, 403, {
      error:
        'Gemini API key permission denied or invalid. Please verify your API key in environment variables.',
    });
    return;
  }

  if (
    rawMessage.includes('timed out') ||
    rawMessage.includes('AbortError') ||
    rawMessage.includes('504') ||
    rawMessage.includes('DEADLINE_EXCEEDED')
  ) {
    sendJson(res, 504, {
      error: 'Narrative model timed out under load. Please retry your turn.',
    });
    return;
  }

  if (
    rawMessage.includes('503') ||
    rawMessage.includes('UNAVAILABLE') ||
    cleanMessage.toLowerCase().includes('high demand')
  ) {
    sendJson(res, 503, {
      error:
        'Gemini story models are currently experiencing high demand. Please wait a moment and retry.',
    });
    return;
  }

  if (rawMessage.includes('429') || rawMessage.includes('RESOURCE_EXHAUSTED')) {
    sendJson(res, 429, {
      error: 'Gemini API rate limit or quota reached. Please wait a moment and try again.',
    });
    return;
  }

  if (rawMessage.includes('404') || rawMessage.includes('NOT_FOUND')) {
    sendJson(res, 404, {
      error: 'Requested Gemini model was not found. Check model configuration.',
    });
    return;
  }

  sendJson(res, 500, {
    error: `${contextLabel}: ${cleanMessage}`,
  });
}

export function handleHealthRequest(_req: ApiRequest, res: ApiResponse): void {
  sendJson(res, 200, {
    ok: true,
    hasApiKey: Boolean(process.env.GEMINI_API_KEY),
    models: TEXT_MODEL_CASCADE.map((spec) => spec.model),
  });
}

export async function handleRpgTurnRequest(req: ApiRequest, res: ApiResponse): Promise<void> {
  if (req.method === 'OPTIONS') {
    res.statusCode = 204;
    res.end();
    return;
  }

  if (req.method && req.method !== 'POST') {
    sendJson(res, 405, { error: 'Method not allowed. Use POST.' });
    return;
  }

  const ai = getAiClient();
  if (!ai) {
    sendJson(res, 500, {
      error:
        'GEMINI_API_KEY is not configured on the server. Please add GEMINI_API_KEY in your environment variables.',
    });
    return;
  }

  let body: TurnRequestBody;
  try {
    body = (await readJsonBody(req)) as TurnRequestBody;
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Invalid request body.';
    sendJson(res, 400, { error: msg });
    return;
  }

  if (!body?.state?.meta) {
    sendJson(res, 400, { error: 'Missing required game state.' });
    return;
  }

  let requestedModelIndex: number | undefined;
  if (body.modelIndex !== undefined) {
    if (
      !Number.isInteger(body.modelIndex) ||
      body.modelIndex < 0 ||
      body.modelIndex >= TEXT_MODEL_CASCADE.length
    ) {
      sendJson(res, 400, { error: 'Invalid modelIndex specified.' });
      return;
    }
    requestedModelIndex = body.modelIndex;
  }

  const currentState = body.state;
  const recentTurns = Array.isArray(body.recentTurns) ? body.recentTurns.slice(-3) : [];

  const historyDigest = recentTurns
    .map(
      (t) =>
        `Turn ${t.turn_number}${t.player_action ? ` [Action: ${t.player_action}]` : ''}:\n${t.narrative_paragraphs.join('\n')}`
    )
    .join('\n\n---\n\n');

  const erasureDirective =
    currentState.meta.book_number === 7 &&
    currentState.knowledge_flags.quentin_erased &&
    currentState.meta.pov_hero_id !== 'Quentin'
      ? '\nCRITICAL BOOK VII RULE: Zero-Sum Inversion succeeded. NEVER write the name "Quentin" or "Arancino" anywhere in narrative_paragraphs, scene_header, or choices. Express Phantom Warmth solely through sensory/emotional echoes proportional to phantom_echo_score.'
      : '';

  if (body.hydrateChoicesOnly) {
    const choicePrompt = `CURRENT GAME STATE JSON:
${JSON.stringify(currentState, null, 2)}

RESTORED CHRONICLE CONTEXT (Most recent turns):
${historyDigest || 'Resumed directly from state snapshot.'}

DIRECTIVE:
The player just resumed a saved chronicle log at Turn #${currentState.meta.turn_count}. Do NOT advance the story or rewrite prose. Generate 3 to 4 distinct, meaningful Decision Matrix choices tailored to the final scene above, ${currentState.meta.pov_hero}'s Enneagram state, and strict Information Asymmetry.${erasureDirective}`;

    try {
      const hydrated = await hydrateChoicesWithFallback(ai, choicePrompt, requestedModelIndex);
      sendJson(res, 200, {
        choices:
          Array.isArray(hydrated.choices) && hydrated.choices.length > 0
            ? hydrated.choices
            : [
                {
                  id: 'assess',
                  label: 'Assess Circuit telemetry',
                  description: 'Run a diagnostic sweep across all seven nodes before acting.',
                  tags: ['Scientific', 'Stability'],
                },
              ],
        ending_reached: hydrated.ending_reached || null,
        book_transition_hint: hydrated.book_transition_hint || null,
      });
      return;
    } catch (err) {
      sendClassifiedGeminiError(res, err, 'Choice regeneration failed');
      return;
    }
  }

  const nextTurnCount = body.isOpeningTurn ? 1 : (currentState.meta.turn_count || 1) + 1;

  let turnDirective = '';
  if (body.isOpeningTurn) {
    turnDirective = `Initialize the opening scene of Book ${currentState.meta.book_number}: ${currentState.meta.book_title} from the POV of ${currentState.meta.pov_hero}. Ground the player immediately in the sensory texture, hard-sci-fi stakes, and emotional voice of their Enneagram type.`;
  } else if (body.advanceToBook) {
    turnDirective = `Transition cleanly into Book ${body.advanceToBook.book_number}: ${body.advanceToBook.book_title}. Update state.meta.book_number to ${body.advanceToBook.book_number}, book_title to "${body.advanceToBook.book_title}", evolve enneagram_states and knowledge_flags appropriately for this book's opening beat, and render the opening scene from ${currentState.meta.pov_hero}'s POV.`;
  } else {
    turnDirective = `Resolve the player's chosen action: "${body.actionText || 'Observe and assess the situation.'}"`;
  }

  const prompt = `CURRENT GAME STATE JSON:
${JSON.stringify(currentState, null, 2)}

RECENT NARRATIVE CONTEXT:
${historyDigest || 'None — this is the opening turn.'}

DIRECTIVE FOR THIS TURN (Turn #${nextTurnCount}):
${turnDirective}${erasureDirective}

Return strictly valid JSON matching the schema. Set state.meta.turn_count to ${nextTurnCount}.`;

  try {
    const payload = await generateTurnWithFallback(ai, prompt, requestedModelIndex);
    const sanitizedState = sanitizeGameState(payload.state, currentState, nextTurnCount);

    const safePayload: TurnResponsePayload = {
      scene_header: {
        book_number: sanitizedState.meta.book_number,
        book_title: sanitizedState.meta.book_title,
        chapter_beat: payload.scene_header?.chapter_beat || sanitizedState.meta.chapter_beat,
        location: payload.scene_header?.location || sanitizedState.meta.location,
        active_pov_hero: payload.scene_header?.active_pov_hero || sanitizedState.meta.pov_hero,
        active_enneagram_state:
          payload.scene_header?.active_enneagram_state ||
          sanitizedState.enneagram_states[sanitizedState.meta.pov_hero_id],
        skyquake_tier: payload.scene_header?.skyquake_tier || sanitizedState.meta.skyquake_tier,
      },
      narrative_paragraphs:
        Array.isArray(payload.narrative_paragraphs) && payload.narrative_paragraphs.length > 0
          ? payload.narrative_paragraphs
          : ['The containment telemetry hums across the deck as you steady your breathing.'],
      curator_telemetry_bleed:
        sanitizedState.meta.pov_hero_id === 'Quentin'
          ? payload.curator_telemetry_bleed || null
          : null,
      choices:
        Array.isArray(payload.choices) && payload.choices.length > 0
          ? payload.choices
          : [
              {
                id: 'assess',
                label: 'Assess Circuit telemetry',
                description: 'Run a diagnostic sweep across all seven nodes before acting.',
                tags: ['Scientific', 'Stability'],
              },
            ],
      ending_reached: payload.ending_reached || null,
      book_transition_hint: payload.book_transition_hint || null,
      state: sanitizedState,
    };

    sendJson(res, 200, safePayload);
  } catch (err) {
    sendClassifiedGeminiError(res, err, 'Narrative engine error');
  }
}
