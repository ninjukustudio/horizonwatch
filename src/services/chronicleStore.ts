import {
  collection,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
  type Unsubscribe,
} from 'firebase/firestore';
import type { User } from 'firebase/auth';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { BOOK_DEFAULT_TELEMETRY, BOOKS, HERO_PROFILES } from '../data/horizonLore';
import type {
  BookNumber,
  ChoiceOption,
  GameState,
  HeroId,
  TurnEntry,
} from '../types/horizon';

// Blueprint constraints synchronized verbatim with firebase-blueprint.json & firestore.rules
export const BLUEPRINT_LIMITS = {
  ID_MAX: 128,
  ID_PATTERN: /^[a-zA-Z0-9_-]+$/,
  DISPLAY_NAME_MAX: 120,
  EMAIL_MAX: 254,
  PHOTO_URL_MAX: 500,
  TITLE_MAX: 160,
  HERO_ID_MAX: 20,
  ENDING_MAX: 160,
  BOOK_TITLE_MAX: 80,
  CHAPTER_BEAT_MAX: 160,
  LOCATION_MAX: 160,
  POV_HERO_MAX: 80,
  SKYZ_MAX: 120,
  THREAT_MAX: 160,
  ENNEAGRAM_MAX: 120,
  PLAYER_ACTION_MAX: 2000,
  PARAGRAPHS_MAX: 20,
  PARAGRAPH_TEXT_MAX: 8000,
  TELEMETRY_BLEED_MAX: 4000,
  CHOICES_MAX: 8,
  CHOICE_ID_MAX: 64,
  CHOICE_LABEL_MAX: 200,
  CHOICE_DESC_MAX: 600,
  CHOICE_TAGS_MAX: 6,
  CHOICE_TAG_MAX: 60,
  TRANSITION_HINT_MAX: 1000,
} as const;

export interface UserProfileDoc {
  uid: string;
  displayName: string;
  email: string | null;
  photoURL: string | null;
  activeChronicleId: string | null;
  createdAt?: Timestamp | unknown;
  updatedAt?: Timestamp | unknown;
}

export interface ChronicleSummaryDoc {
  id: string;
  ownerId: string;
  title: string;
  povHeroId: HeroId;
  bookNumber: BookNumber;
  turnCount: number;
  endingReached: string | null;
  gameState: GameState;
  createdAt?: Timestamp | unknown;
  updatedAt?: Timestamp | unknown;
}

function clampString(val: unknown, maxLen: number, fallback = ''): string {
  const s = typeof val === 'string' ? val : fallback;
  return s.length > maxLen ? s.slice(0, maxLen) : s;
}

function clampNullableString(val: unknown, maxLen: number): string | null {
  if (val === null || val === undefined || val === '') return null;
  const s = String(val);
  return s.length > maxLen ? s.slice(0, maxLen) : s;
}

function clampPercent(val: unknown, fallback = 50): number {
  const n = typeof val === 'number' && Number.isFinite(val) ? val : fallback;
  return Math.max(0, Math.min(100, Math.round(n)));
}

function clampInt(val: unknown, min: number, max: number, fallback: number): number {
  const n = typeof val === 'number' && Number.isFinite(val) ? Math.round(val) : fallback;
  return Math.max(min, Math.min(max, n));
}

function sanitizeId(raw: string, fallbackPrefix = 'id'): string {
  const cleaned = raw.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, BLUEPRINT_LIMITS.ID_MAX);
  if (cleaned.length >= 1 && BLUEPRINT_LIMITS.ID_PATTERN.test(cleaned)) {
    return cleaned;
  }
  return `${fallbackPrefix}_${Date.now()}`;
}

export function formatChronicleTitle(state: GameState): string {
  const book = BOOKS.find((b) => b.number === state.meta.book_number);
  const hero = HERO_PROFILES.find((h) => h.id === state.meta.pov_hero_id);
  const bookLabel = book ? `Book ${book.number}: ${book.title}` : `Book ${state.meta.book_number}`;
  const heroLabel = state.knowledge_flags.quentin_erased && state.meta.pov_hero_id === 'Quentin'
    ? 'Null Origin'
    : hero?.name ?? state.meta.pov_hero;
  return clampString(`${bookLabel} · ${heroLabel}`, BLUEPRINT_LIMITS.TITLE_MAX, 'Horizon Watch Chronicle');
}

export function sanitizeGameStateForFirestore(state: GameState): GameState {
  const bookNumber = clampInt(state.meta.book_number, 1, 7, 1) as BookNumber;
  const defaults = BOOK_DEFAULT_TELEMETRY[bookNumber];
  const validHeroes: HeroId[] = ['Quentin', 'Floyd', 'Clara', 'Grant', 'Elias', 'Nova', 'Elaine'];
  const povHeroId: HeroId = validHeroes.includes(state.meta.pov_hero_id)
    ? state.meta.pov_hero_id
    : 'Quentin';

  return {
    meta: {
      book_number: bookNumber,
      book_title: clampString(state.meta.book_title, BLUEPRINT_LIMITS.BOOK_TITLE_MAX, 'Tower'),
      chapter_beat: clampString(state.meta.chapter_beat, BLUEPRINT_LIMITS.CHAPTER_BEAT_MAX, 'Active Beat'),
      location: clampString(state.meta.location, BLUEPRINT_LIMITS.LOCATION_MAX, 'Watch Tower'),
      pov_hero: clampString(state.meta.pov_hero, BLUEPRINT_LIMITS.POV_HERO_MAX, povHeroId),
      pov_hero_id: povHeroId,
      turn_count: clampInt(state.meta.turn_count, 0, 10000, 0),
      skyquake_tier: clampString(
        state.meta.skyquake_tier ?? defaults.skyquake_tier,
        BLUEPRINT_LIMITS.SKYZ_MAX,
        defaults.skyquake_tier
      ),
      active_faction_threat: clampString(
        state.meta.active_faction_threat ?? defaults.active_faction_threat,
        BLUEPRINT_LIMITS.THREAT_MAX,
        defaults.active_faction_threat
      ),
    },
    core_meters: {
      subprotonic_containment: clampPercent(state.core_meters.subprotonic_containment, 85),
      clara_chronodynamic_stability: clampPercent(state.core_meters.clara_chronodynamic_stability, 90),
      entropy_debt: clampPercent(state.core_meters.entropy_debt, 10),
      circuit_cohesion: clampPercent(state.core_meters.circuit_cohesion, 85),
    },
    knowledge_flags: {
      pov_knows_entropy_ledger: Boolean(state.knowledge_flags.pov_knows_entropy_ledger),
      pov_knows_clara_qchd_cost: Boolean(state.knowledge_flags.pov_knows_clara_qchd_cost),
      team_knows_entropy_ledger: Boolean(state.knowledge_flags.team_knows_entropy_ledger),
      public_trust_rating: clampPercent(state.knowledge_flags.public_trust_rating, 80),
      prometheus_telemetry_compromised: Boolean(state.knowledge_flags.prometheus_telemetry_compromised),
      quentin_erased: Boolean(state.knowledge_flags.quentin_erased),
    },
    enneagram_states: {
      Quentin: clampString(state.enneagram_states.Quentin, BLUEPRINT_LIMITS.ENNEAGRAM_MAX, '5w6 Core'),
      Floyd: clampString(state.enneagram_states.Floyd, BLUEPRINT_LIMITS.ENNEAGRAM_MAX, '7w6 Core'),
      Clara: clampString(state.enneagram_states.Clara, BLUEPRINT_LIMITS.ENNEAGRAM_MAX, '2w1 Core'),
      Grant: clampString(state.enneagram_states.Grant, BLUEPRINT_LIMITS.ENNEAGRAM_MAX, '6w5 Core'),
      Elias: clampString(state.enneagram_states.Elias, BLUEPRINT_LIMITS.ENNEAGRAM_MAX, '9w1 Core'),
      Nova: clampString(state.enneagram_states.Nova, BLUEPRINT_LIMITS.ENNEAGRAM_MAX, '3w4 Core'),
      Elaine: clampString(state.enneagram_states.Elaine, BLUEPRINT_LIMITS.ENNEAGRAM_MAX, '8w7 Core'),
    },
    relationship_and_echo_matrix: {
      Quentin_Clara_Bond: clampPercent(state.relationship_and_echo_matrix.Quentin_Clara_Bond, 85),
      Floyd_Nova_Bond: clampPercent(state.relationship_and_echo_matrix.Floyd_Nova_Bond, 75),
      Team_Trust_In_Quentin: clampPercent(state.relationship_and_echo_matrix.Team_Trust_In_Quentin, 75),
      Grant_Kids_Safety: clampPercent(state.relationship_and_echo_matrix.Grant_Kids_Safety, 90),
      phantom_echo_score: clampPercent(state.relationship_and_echo_matrix.phantom_echo_score, 0),
    },
  };
}

export function sanitizeChoicesForFirestore(choices: ChoiceOption[]): ChoiceOption[] {
  return (Array.isArray(choices) ? choices : [])
    .slice(0, BLUEPRINT_LIMITS.CHOICES_MAX)
    .map((c, idx) => ({
      id: sanitizeId(clampString(c.id, BLUEPRINT_LIMITS.CHOICE_ID_MAX, `choice_${idx + 1}`), 'choice'),
      label: clampString(c.label, BLUEPRINT_LIMITS.CHOICE_LABEL_MAX, `Option ${idx + 1}`),
      description: clampString(c.description, BLUEPRINT_LIMITS.CHOICE_DESC_MAX, ''),
      tags: (Array.isArray(c.tags) ? c.tags : [])
        .slice(0, BLUEPRINT_LIMITS.CHOICE_TAGS_MAX)
        .map((t) => clampString(t, BLUEPRINT_LIMITS.CHOICE_TAG_MAX, '')),
    }));
}

export function makeTurnDocId(turnNumber: number): string {
  return `turn-${Math.max(1, Math.round(turnNumber))}`;
}

function buildTurnFirestorePayload(
  uid: string,
  chronicleId: string,
  turn: TurnEntry,
  isNew: boolean
) {
  const turnNumber = clampInt(turn.turn_number, 1, 10000, 1);
  const turnId = makeTurnDocId(turnNumber);
  const sanitizedState = sanitizeGameStateForFirestore(turn.state);
  const bookNumber = clampInt(turn.scene_header.book_number, 1, 7, sanitizedState.meta.book_number) as BookNumber;
  const paragraphs = (Array.isArray(turn.narrative_paragraphs) ? turn.narrative_paragraphs : [])
    .map((p) => clampString(p, BLUEPRINT_LIMITS.PARAGRAPH_TEXT_MAX))
    .filter((p) => p.length > 0)
    .slice(0, BLUEPRINT_LIMITS.PARAGRAPHS_MAX);

  if (paragraphs.length === 0) {
    paragraphs.push('Signal restored.');
  }

  return {
    id: turnId,
    ownerId: uid,
    chronicleId,
    turn_number: turnNumber,
    player_action: clampNullableString(turn.player_action, BLUEPRINT_LIMITS.PLAYER_ACTION_MAX),
    scene_header: {
      book_number: bookNumber,
      book_title: clampString(turn.scene_header.book_title, BLUEPRINT_LIMITS.BOOK_TITLE_MAX, sanitizedState.meta.book_title),
      chapter_beat: clampString(turn.scene_header.chapter_beat, BLUEPRINT_LIMITS.CHAPTER_BEAT_MAX, sanitizedState.meta.chapter_beat),
      location: clampString(turn.scene_header.location, BLUEPRINT_LIMITS.LOCATION_MAX, sanitizedState.meta.location),
      active_pov_hero: clampString(turn.scene_header.active_pov_hero, BLUEPRINT_LIMITS.POV_HERO_MAX, sanitizedState.meta.pov_hero),
      active_enneagram_state: clampString(turn.scene_header.active_enneagram_state, BLUEPRINT_LIMITS.ENNEAGRAM_MAX, ''),
      skyquake_tier: clampString(
        turn.scene_header.skyquake_tier ?? BOOK_DEFAULT_TELEMETRY[bookNumber].skyquake_tier,
        BLUEPRINT_LIMITS.SKYZ_MAX
      ),
    },
    narrative_paragraphs: paragraphs,
    curator_telemetry_bleed: clampNullableString(
      turn.curator_telemetry_bleed,
      BLUEPRINT_LIMITS.TELEMETRY_BLEED_MAX
    ),
    choices: sanitizeChoicesForFirestore(turn.choices),
    state: sanitizedState,
    ending_reached: clampNullableString(turn.ending_reached, BLUEPRINT_LIMITS.ENDING_MAX),
    book_transition_hint: clampNullableString(
      turn.book_transition_hint,
      BLUEPRINT_LIMITS.TRANSITION_HINT_MAX
    ),
    ...(isNew ? { createdAt: serverTimestamp() } : {}),
    updatedAt: serverTimestamp(),
  };
}

export async function ensureUserProfile(user: User): Promise<UserProfileDoc> {
  const path = `users/${user.uid}`;
  const ref = doc(db, 'users', user.uid);
  const displayName = clampString(
    user.displayName || user.email?.split('@')[0] || 'Horizon Operative',
    BLUEPRINT_LIMITS.DISPLAY_NAME_MAX,
    'Horizon Operative'
  );
  const email = clampNullableString(user.email, BLUEPRINT_LIMITS.EMAIL_MAX);
  const photoURL = clampNullableString(user.photoURL, BLUEPRINT_LIMITS.PHOTO_URL_MAX);

  try {
    const snap = await getDoc(ref);
    if (!snap.exists()) {
      const created: UserProfileDoc = {
        uid: user.uid,
        displayName,
        email,
        photoURL,
        activeChronicleId: null,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      await setDoc(ref, created);
      return created;
    }

    const existing = snap.data() as UserProfileDoc;
    if (
      existing.displayName !== displayName ||
      existing.email !== email ||
      existing.photoURL !== photoURL
    ) {
      await updateDoc(ref, {
        displayName,
        email,
        photoURL,
        updatedAt: serverTimestamp(),
      });
    }
    return existing;
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export function subscribeUserProfile(
  uid: string,
  onData: (profile: UserProfileDoc | null) => void,
  onError: (err: Error) => void
): Unsubscribe {
  const path = `users/${uid}`;
  return onSnapshot(
    doc(db, 'users', uid),
    (snap) => {
      onData(snap.exists() ? (snap.data() as UserProfileDoc) : null);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.GET, path);
      } catch (wrapped) {
        onError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    }
  );
}

export function subscribeChronicles(
  uid: string,
  onData: (chronicles: ChronicleSummaryDoc[]) => void,
  onError: (err: Error) => void
): Unsubscribe {
  const path = `users/${uid}/chronicles`;
  const q = query(collection(db, 'users', uid, 'chronicles'), where('ownerId', '==', uid));
  return onSnapshot(
    q,
    (snapshot) => {
      const list = snapshot.docs.map((d) => d.data() as ChronicleSummaryDoc);
      list.sort((a, b) => {
        const ta = a.updatedAt instanceof Timestamp ? a.updatedAt.toMillis() : 0;
        const tb = b.updatedAt instanceof Timestamp ? b.updatedAt.toMillis() : 0;
        return tb - ta;
      });
      onData(list);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        onError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    }
  );
}

export function subscribeChronicleTurns(
  uid: string,
  chronicleId: string,
  onData: (turns: TurnEntry[]) => void,
  onError: (err: Error) => void
): Unsubscribe {
  const path = `users/${uid}/chronicles/${chronicleId}/turns`;
  const q = query(
    collection(db, 'users', uid, 'chronicles', chronicleId, 'turns'),
    where('ownerId', '==', uid)
  );

  return onSnapshot(
    q,
    (snapshot) => {
      const list: TurnEntry[] = snapshot.docs.map((d) => {
        const raw = d.data() as TurnEntry & { player_action?: string | null };
        return {
          id: raw.id || d.id,
          turn_number: raw.turn_number,
          player_action: raw.player_action ?? undefined,
          scene_header: raw.scene_header,
          narrative_paragraphs: raw.narrative_paragraphs || [],
          curator_telemetry_bleed: raw.curator_telemetry_bleed ?? null,
          choices: raw.choices || [],
          state: raw.state,
          ending_reached: raw.ending_reached ?? null,
          book_transition_hint: raw.book_transition_hint ?? null,
        };
      });
      list.sort((a, b) => a.turn_number - b.turn_number);
      onData(list);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        onError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    }
  );
}

export async function createCloudChronicle(
  uid: string,
  gameState: GameState,
  turns: TurnEntry[]
): Promise<string> {
  const chronicleId = sanitizeId(`chr_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`, 'chr');
  const chroniclePath = `users/${uid}/chronicles/${chronicleId}`;
  const sanitizedState = sanitizeGameStateForFirestore(gameState);
  const lastTurn = turns[turns.length - 1];
  const endingReached = clampNullableString(lastTurn?.ending_reached, BLUEPRINT_LIMITS.ENDING_MAX);

  try {
    const batch = writeBatch(db);
    const chronicleRef = doc(db, 'users', uid, 'chronicles', chronicleId);

    batch.set(chronicleRef, {
      id: chronicleId,
      ownerId: uid,
      title: formatChronicleTitle(sanitizedState),
      povHeroId: sanitizedState.meta.pov_hero_id,
      bookNumber: sanitizedState.meta.book_number,
      turnCount: clampInt(sanitizedState.meta.turn_count, 0, 10000, turns.length),
      endingReached,
      gameState: sanitizedState,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    // Atomic batch for initial turns (up to 450 in first batch; chunk remainder if huge)
    const firstBatchTurns = turns.slice(0, 400);
    for (const turn of firstBatchTurns) {
      const turnId = makeTurnDocId(turn.turn_number);
      const turnRef = doc(db, 'users', uid, 'chronicles', chronicleId, 'turns', turnId);
      batch.set(turnRef, buildTurnFirestorePayload(uid, chronicleId, turn, true));
    }

    batch.update(doc(db, 'users', uid), {
      activeChronicleId: chronicleId,
      updatedAt: serverTimestamp(),
    });

    await batch.commit();

    if (turns.length > 400) {
      for (let i = 400; i < turns.length; i += 400) {
        const extraBatch = writeBatch(db);
        const slice = turns.slice(i, i + 400);
        for (const turn of slice) {
          const turnId = makeTurnDocId(turn.turn_number);
          const turnRef = doc(db, 'users', uid, 'chronicles', chronicleId, 'turns', turnId);
          extraBatch.set(turnRef, buildTurnFirestorePayload(uid, chronicleId, turn, true));
        }
        await extraBatch.commit();
      }
    }

    return chronicleId;
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, chroniclePath);
  }
}

export async function appendCloudTurn(
  uid: string,
  chronicleId: string,
  nextState: GameState,
  newTurn: TurnEntry,
  existingEndingReached: string | null
): Promise<void> {
  const path = `users/${uid}/chronicles/${chronicleId}`;
  const sanitizedState = sanitizeGameStateForFirestore(nextState);
  const turnId = makeTurnDocId(newTurn.turn_number);

  try {
    const batch = writeBatch(db);
    const chronicleRef = doc(db, 'users', uid, 'chronicles', chronicleId);
    const turnRef = doc(db, 'users', uid, 'chronicles', chronicleId, 'turns', turnId);

    batch.set(turnRef, buildTurnFirestorePayload(uid, chronicleId, newTurn, true));

    if (existingEndingReached === null) {
      batch.update(chronicleRef, {
        title: formatChronicleTitle(sanitizedState),
        povHeroId: sanitizedState.meta.pov_hero_id,
        bookNumber: sanitizedState.meta.book_number,
        turnCount: clampInt(sanitizedState.meta.turn_count, 0, 10000, newTurn.turn_number),
        endingReached: clampNullableString(newTurn.ending_reached, BLUEPRINT_LIMITS.ENDING_MAX),
        gameState: sanitizedState,
        updatedAt: serverTimestamp(),
      });
    } else {
      // Terminal outcome already reached: only epilogue turnCount + gameState may advance
      batch.update(chronicleRef, {
        turnCount: clampInt(sanitizedState.meta.turn_count, 0, 10000, newTurn.turn_number),
        gameState: sanitizedState,
        updatedAt: serverTimestamp(),
      });
    }

    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function mergeCloudTurns(
  uid: string,
  chronicleId: string,
  nextState: GameState,
  appendedTurns: TurnEntry[],
  existingEndingReached: string | null
): Promise<void> {
  const path = `users/${uid}/chronicles/${chronicleId}`;
  const sanitizedState = sanitizeGameStateForFirestore(nextState);
  const lastTurn = appendedTurns[appendedTurns.length - 1];

  try {
    const batch = writeBatch(db);
    const chronicleRef = doc(db, 'users', uid, 'chronicles', chronicleId);

    for (const turn of appendedTurns.slice(0, 400)) {
      const turnId = makeTurnDocId(turn.turn_number);
      const turnRef = doc(db, 'users', uid, 'chronicles', chronicleId, 'turns', turnId);
      batch.set(turnRef, buildTurnFirestorePayload(uid, chronicleId, turn, true));
    }

    if (existingEndingReached === null) {
      batch.update(chronicleRef, {
        title: formatChronicleTitle(sanitizedState),
        povHeroId: sanitizedState.meta.pov_hero_id,
        bookNumber: sanitizedState.meta.book_number,
        turnCount: clampInt(sanitizedState.meta.turn_count, 0, 10000, lastTurn?.turn_number ?? 1),
        endingReached: clampNullableString(lastTurn?.ending_reached, BLUEPRINT_LIMITS.ENDING_MAX),
        gameState: sanitizedState,
        updatedAt: serverTimestamp(),
      });
    } else {
      batch.update(chronicleRef, {
        turnCount: clampInt(sanitizedState.meta.turn_count, 0, 10000, lastTurn?.turn_number ?? 1),
        gameState: sanitizedState,
        updatedAt: serverTimestamp(),
      });
    }

    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function hydrateCloudTurnChoices(
  uid: string,
  chronicleId: string,
  turnNumber: number,
  choices: ChoiceOption[],
  endingReached: string | null,
  bookTransitionHint: string | null
): Promise<void> {
  const turnId = makeTurnDocId(turnNumber);
  const path = `users/${uid}/chronicles/${chronicleId}/turns/${turnId}`;

  try {
    await updateDoc(doc(db, 'users', uid, 'chronicles', chronicleId, 'turns', turnId), {
      choices: sanitizeChoicesForFirestore(choices),
      ending_reached: clampNullableString(endingReached, BLUEPRINT_LIMITS.ENDING_MAX),
      book_transition_hint: clampNullableString(
        bookTransitionHint,
        BLUEPRINT_LIMITS.TRANSITION_HINT_MAX
      ),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function setActiveCloudChronicle(
  uid: string,
  chronicleId: string | null
): Promise<void> {
  const path = `users/${uid}`;
  try {
    await updateDoc(doc(db, 'users', uid), {
      activeChronicleId: chronicleId ? sanitizeId(chronicleId, 'chr') : null,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function deleteCloudChronicle(
  uid: string,
  chronicleId: string,
  currentActiveId: string | null
): Promise<void> {
  const path = `users/${uid}/chronicles/${chronicleId}`;
  try {
    const turnsQuery = query(
      collection(db, 'users', uid, 'chronicles', chronicleId, 'turns'),
      where('ownerId', '==', uid)
    );
    const turnsSnap = await getDocs(turnsQuery);

    const turnDocs = turnsSnap.docs;
    for (let i = 0; i < turnDocs.length; i += 400) {
      const batch = writeBatch(db);
      for (const td of turnDocs.slice(i, i + 400)) {
        batch.delete(td.ref);
      }
      await batch.commit();
    }

    const finalBatch = writeBatch(db);
    finalBatch.delete(doc(db, 'users', uid, 'chronicles', chronicleId));
    if (currentActiveId === chronicleId) {
      finalBatch.update(doc(db, 'users', uid), {
        activeChronicleId: null,
        updatedAt: serverTimestamp(),
      });
    }
    await finalBatch.commit();
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}
