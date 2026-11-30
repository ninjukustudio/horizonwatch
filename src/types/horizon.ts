export type HeroId =
  | 'Quentin'
  | 'Floyd'
  | 'Clara'
  | 'Grant'
  | 'Elias'
  | 'Nova'
  | 'Elaine';

export type BookNumber = 1 | 2 | 3 | 4 | 5 | 6 | 7;

export interface CoreMeters {
  subprotonic_containment: number;
  clara_chronodynamic_stability: number;
  entropy_debt: number;
  circuit_cohesion: number;
}

export interface KnowledgeFlags {
  pov_knows_entropy_ledger: boolean;
  pov_knows_clara_qchd_cost: boolean;
  team_knows_entropy_ledger: boolean;
  public_trust_rating: number;
  prometheus_telemetry_compromised: boolean;
  quentin_erased: boolean;
}

export interface RelationshipAndEchoMatrix {
  Quentin_Clara_Bond: number;
  Floyd_Nova_Bond: number;
  Team_Trust_In_Quentin: number;
  Grant_Kids_Safety: number;
  phantom_echo_score: number;
}

export interface GameMeta {
  book_number: BookNumber;
  book_title: string;
  chapter_beat: string;
  location: string;
  pov_hero: string;
  pov_hero_id: HeroId;
  turn_count: number;
  skyquake_tier?: string;
  active_faction_threat?: string;
}

export interface GameState {
  meta: GameMeta;
  core_meters: CoreMeters;
  knowledge_flags: KnowledgeFlags;
  enneagram_states: Record<HeroId, string>;
  relationship_and_echo_matrix: RelationshipAndEchoMatrix;
}

export interface ChoiceOption {
  id: string;
  label: string;
  description: string;
  tags: string[];
}

export interface SceneHeader {
  book_number: BookNumber;
  book_title: string;
  chapter_beat: string;
  location: string;
  active_pov_hero: string;
  active_enneagram_state: string;
  skyquake_tier?: string;
}

export interface TurnResponsePayload {
  scene_header: SceneHeader;
  narrative_paragraphs: string[];
  curator_telemetry_bleed: string | null;
  choices: ChoiceOption[];
  state: GameState;
  ending_reached: string | null;
  book_transition_hint: string | null;
}

export interface TurnEntry extends TurnResponsePayload {
  id: string;
  turn_number: number;
  player_action?: string;
}

export interface SignatureMove {
  name: string;
  description: string;
}

export interface HeroProfile {
  id: HeroId;
  name: string;
  codename: string;
  civilianRole: string;
  heritage: string;
  enneagramCore: string;
  stressArrow: string;
  growthArrow: string;
  hook: string;
  powerBranch: string;
  powerSummary: string;
  suitName: string;
  signatureMoves: SignatureMove[];
  voiceSummary: string;
  specialPassive?: string;
  portraitUrl: string;
}

export interface BookOverview {
  number: BookNumber;
  title: string;
  subtitle: string;
  genreTone: string;
  skyquakeTier: string;
  skyquakeDescription: string;
  premise: string;
  keyDilemma: string;
  coverUrl: string;
  recommended?: boolean;
}

export interface DossierEntry {
  id: string;
  category: 'Physics & Mechanics' | 'Civilian Anchors' | 'Earth-Prime Factions' | 'Multiversal Entities';
  title: string;
  subtitle: string;
  minBook: BookNumber;
  secretRequires?: 'entropy_ledger' | 'qchd_cost' | null;
  summary: string;
  details: string;
}

export interface HorizonCheckpointV1 {
  schema_version: 'horizon-watch-checkpoint-v1';
  exported_at: string;
  gameState: GameState;
  turns: TurnEntry[];
}

export type CheckpointSourceFormat =
  | 'json'
  | 'markdown-embedded'
  | 'markdown-legacy';

export interface ParsedCheckpoint {
  fileName: string;
  sourceFormat: CheckpointSourceFormat;
  exportedAt?: string;
  gameState: GameState;
  turns: TurnEntry[];
  hasSavedChoices: boolean;
}

export interface CheckpointComparison {
  hasExisting: boolean;
  sharedTurnCount: number;
  existingOnlyCount: number;
  incomingOnlyCount: number;
  divergedAtTurn: number | null;
  samePovHero: boolean;
  canMerge: boolean;
  mergeReason: string;
  mergedState: GameState | null;
  mergedTurns: TurnEntry[] | null;
}
